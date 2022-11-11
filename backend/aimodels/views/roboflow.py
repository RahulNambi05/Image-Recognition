import requests
import io
import xml.etree.ElementTree as ET
from PIL import Image
from requests_toolbelt.multipart.encoder import MultipartEncoder
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from ..models.annotation  import Annotation
from .log import LogViewSet
from django.utils.translation import gettext_lazy as _
import logging

class RoboflowAPI():

    base_url = "https://api.roboflow.com/dataset/"
    image_upload_ep = "/upload"
    image_upload_url = ""
    annotation_upload_ep = "/annotate"
    annotation_upload_url = ""
    workspace = ""
    project = ""
    api_key = ""
    log_function_name = _('roboflow')
    logger = logging.getLogger('django')

    def __init__(self, request):
        self.request = request

    def uploadAnnotation(self, ids):
        # retrieve annotation data to upload
        annotations = Annotation.objects.filter(id__in=ids)
        if annotations.count() == 0:
            return Response(data=_('data does not exist'), status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        # set Roboflow information
        if not self.setUploadParam(annotations[0]):
            return Response(data=_('failed to get Roboflow access information'), status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # upload
        for annotation in annotations:
            # Load Image with PIL
            image = Image.open(annotation.image).convert("RGB")
            buffered = io.BytesIO()
            # qualityは90に設定
            image.save(buffered, quality=90, format="PNG")
            # image file name
            image_file_name = annotation.image.name.split("/")[-1]
            # create post data
            post_data = MultipartEncoder(fields={'file': (image_file_name, buffered.getvalue())})
            # join api key into URL
            upload_url = "".join([
                self.image_upload_url,
                "?api_key=", self.api_key,
            ])
            # send request to API
            res = requests.post(upload_url, data=post_data, headers={'Content-Type': post_data.content_type})
            res = res.json()
            self.logger.info(res)
            # if returned error response, can not upload annotation data
            if not "success" in res:
                if "duplicate" in res:
                    continue
                detail = self.createLogDetailString({"ai_model_name":annotation.ai_model.name, "file_name":annotation.file_name, "status":"failure"})
                LogViewSet.add_log(self.request, type=4, function=self.log_function_name, detail=detail)
                return Response(data=_('failed to upload images'), status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            # retrieve the uploaded image id
            uploaded_image_id = res["id"]
            annotation_filename = image_file_name.split(".")[0] + ".xml"
            # load annotation json from record
            annotation_xml = self.createAnnotationXML(annotation.annotation)
            # join image id and api key, file name into URL
            upload_url = "".join([
                self.annotation_upload_url,
                "/", uploaded_image_id,
                "?api_key=", self.api_key,
                "&name=", annotation_filename
            ])

            # send request to API
            res = requests.post(upload_url, data=annotation_xml, headers={"Content-Type": "text/plain"})
            res = res.json()
            self.logger.info(res)
            if not "success" in res:
                detail = self.createLogDetailString({"ai_model_name":annotation.ai_model.name, "file_name":annotation.file_name, "status":"failure"})
                LogViewSet.add_log(self.request, type=4, function=self.log_function_name, detail=detail)
                return Response(data=_('failed to upload annotations'), status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            # change upload state
            annotation.rf_uploaded = True
            annotation.save()

            detail = self.createLogDetailString({"ai_model_name":annotation.ai_model.name, "file_name":annotation.file_name, "status":"success"})
            LogViewSet.add_log(self.request, type=4, function=self.log_function_name, detail=detail)

        return Response(status=status.HTTP_200_OK)

    # Roboflow関連の情報の取得とアクセスるURLを作成する
    # retrieve the information related Roboflow and create URLs
    def setUploadParam(self, data):
        # half-width spaces are changed to hyphens and all uppercases are lowercases in Roboflow specifications
        self.workspace = data.ai_model.rf_workspace_name.lower().replace(" ", "-")
        self.project = data.ai_model.rf_project_name.lower().replace(" ", "-")
        self.api_key = data.ai_model.contract.rf_api_key
        # return false if could not get even one
        if self.workspace == "" or self.project == "" or self.api_key == "":
            return False
        # create URLs
        # ex. https://api.roboflow.com/dataset/[project_name]/upload
        self.image_upload_url = self.base_url + self.project + self.image_upload_ep
        self.annotation_upload_url = self.base_url + self.project + self.annotation_upload_ep
        return True

    # XML sample
    """
    <annotation>
        <object>
            <name>yolov5</name>
            <bndbox>
                <xmin>247.5803782939911</xmin>
                <xmax>422.03048872947693</xmax>
                <ymin>38.572982490062714</ymin>
                <ymax>175.7378261089325</ymax>
            </bndbox>
        </object>
        <object>
            <name>yolov5</name>
            <bndbox>
                <xmin>1.0360812842845917</xmin>
                <xmax>100.95860052108763</xmax>
                <ymin>46.0527058839798</ymin>
                <ymax>182.3456679582596</ymax>
            </bndbox>
        </object>
    </annotation>
    """
    def createAnnotationXML(self, json_data):
        root = ET.Element("annotation")
        for annotation in json_data:
            object = ET.SubElement(root, "object")
            name = ET.SubElement(object, "name")
            name.text = annotation["label"]
            bndboxme = ET.SubElement(object, "bndbox")
            xmin = ET.SubElement(bndboxme, "xmin")
            xmin.text = str(annotation["x"])
            xmax = ET.SubElement(bndboxme, "xmax")
            xmax.text = str(float(annotation["x"]) + float(annotation["width"]))
            ymin = ET.SubElement(bndboxme, "ymin")
            ymin.text = str(annotation["y"])
            ymax = ET.SubElement(bndboxme, "ymax")
            ymax.text = str(float(annotation["y"]) + float(annotation["height"]))
        xml_text = str(ET.tostring(root, encoding="utf8"))
        return xml_text

    def createLogDetailString(self, data):
        return data['ai_model_name'] + ":"  + data['file_name'] + " " + data["status"]

# Roboflow view
class RoboflowAnnotationView(APIView):

    permission_classes = [permissions.IsAuthenticated]

    # upload annotation
    def post(self, request):
        if request.query_params["id"] == "":
            return Response(data=_('incorrect query requested'), status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        annotation_ids = request.query_params["id"].split(",")
        rfAPI = RoboflowAPI(request)
        return rfAPI.uploadAnnotation(annotation_ids)