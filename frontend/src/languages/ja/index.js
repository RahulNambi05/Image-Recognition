export default {
    common: {
        create: "新規作成",
        delete: "削除",
        bulk_delete: "一括削除",
        edit: "編集",
        email: "メールアドレス",
        login: "ログイン",
        logout: "ログアウト",
        password: "パスワード",
        password_confirm: "確認用パスワード",
        search: "検索",
        ok: "了解",
        close: "閉じる",
        save: "保存",
        basic_info: "基本情報",
        others: "その他",
        valid: "有効",
        overview: "概要",
        only_favorite: "お気に入りのみ",
        recent_activities: "最近のアクティビティ",
        datetime: "日時",
        updated_at: "更新日時",
        created_at: "登録日時",
        updated_by: "更新者",
        created_by: "登録者",
        thumbnail: "サムネイル",
        please_wait_now_loading: "読み込み中です。少々お待ちください。",
        file_name: "ファイル名",
        required: "必須",
        success_create: "登録が完了しました",
        success_update: "更新が完了しました",
        success_delete: "正常に削除されました",
        success_upload: "アップロードが完了しました",
        success_import: "インポートが完了しました",
        failed_import: "インポートに失敗しました",
        failed_export: "エクスポートに失敗しました",
        failed_delete: "データの削除に失敗しました",
        file_dd_select: "ファイルをドラッグ&ドロップまたは選択してください。",
        file_select: "ファイル選択",
        all_on: "全ON",
        all_off: "全OFF",
        upload: "アップロード",
        uploaded: "アップロード済み",
        download: "ダウンロード",
        import: "インポート",
        export: "エクスポート",
        save_image: "画像保存",
        save_image_all: "一括画像保存",
        color: "色",
        execute_prediction: "推論実行",
        finish_prediction: "済み",
        file_preview: "ファイルプレビュー",
        page: "ページ",
        selected: "選択済み",
        not_selected: "未選択",
        from_to: "〜",
        failed_to_create_img: "画像の生成に失敗しました。再度お試しください。",
        thresh: "しきい値",
        thresh_score_min: "min",
        thresh_score_max: "max",
        export_columns: "クラス,タイトル,備考1,備考2,備考（ペア）,数量",
        undo: "元に戻す",
        redo: "やり直し",
        all_select: "全選択",
        all_release: "全解除",
        enter_file_name: "ファイル名を入力してください",
        forbidden_characters: "[\\\\/:*?\"<>|]",
        forbidden_characters_error: "\\ / : * ? \" < > | はファイル名に使用できません",
        duplication: "複製",
        times_symbol: "×",
    },
    inference: {
        bulk_delete: "推論結果の一括削除",
        area_delete: "推論結果の範囲内削除",
        delete_dialog: {
            bulk_message: "現在の推論結果を一括削除してもよろしいですか？",
            area_message: "選択範囲内の推論結果を削除してもよろしいですか？"
        },
        show_label: "ラベル",
        display_setting: "設定",
        predict_menu: {
            single_page_all: "現在の図面【全体】",
            single_page_rect: "現在の図面【範囲選択】",
            multi_page: "全ての図面",
            cancel: "中止",
        },
        export_menu: {
            single_page_all: "現在の図面【全体】",
            single_page_rect: "現在の図面【範囲選択】",
            multi_page: "全ての図面",
        },
    },
    file: {
        invalid_format: "未対応なPDFフォーマットです。",
        please_select_images_or_pdf: "画像ファイルとPDFファイルを同時に選択できません。",
        please_select_one_pdf: "複数のPDFファイルを同時に選択できません。",
        please_check_load_page: "読み込むページにチェックを入れてください。",
        scale: "スケール",
    },
    datetime: {
        justnow: "たった今",
        before_minus: "分前",
        before_hours: "時間前"
    },
    aimodel: {
        aimodel: "AIモデル",
        settings: "AIモデル設定",
        ai_model_list: "AIモデル一覧",
        ai_model_name: "AIモデル名",
        tab_baseinfo: "基本情報",
        tab_modelfile: "モデルファイル",
        tab_other: "その他",
        tiling: "画像分割",
        tiling_width: "幅",
        tiling_height: "高さ",
        tiling_overlap_ration: "オーバーラップ率",
        delete_dialog: {
            title: "AIモデル削除",
            message: "選択されたAIモデルを削除してもよろしいですか？"
        },
        predict: '推論',
        history: "履歴",
        annotation: "アノテーション",
        create_annotation: "アノテーションデータ生成",
        finish_create_annotation: "アノテーションデータを生成しました。",
        no_annotation_data: "アノテーションデータの対象となるデータがありません。",
        class: "クラス",
        error: {
            enter_ai_model_name: "AIモデル名を入力してください",
            enter_rf_workspace_name: "ワークスペース名を入力してください",
            enter_rf_project_name: "プロジェクト名を入力してください",
            enter_tiling_width: "幅を入力してください",
            enter_tiling_height: "高さを入力してください",
            enter_tiling_overlap: "オーバーラップ率を入力してください",
            tiling_min_value: "以上の値を入力してください"
        },
        please_select_export_area: "エクスポートする範囲を選択してください。[右ボタンでキャンセル]",
        please_select_predict_area: "推論する範囲を選択してください。[右ボタンでキャンセル]",
        no_export_data: "エクスポートするデータがありません。",
        please_select_delete_area: "推論結果を削除する範囲を選択してください。[右ボタンでキャンセル]",
        no_selected_data: "削除するデータがありません。"
    },
    ocr: {
        show: 'OCR結果',
        jpn: "日本語",
        eng: "英語",
        jpn_eng: "日本語と英語",
        run: "OCR実行",
        pre_rotate: "OCR実行前回転角度",
        language: "OCR言語設定",
    },
    class: {
        type: "種類",
        settings: "クラス設定",
        pair_settings: "クラスペア設定",
        tab_baseinfo: "基本情報",
        tab_classpair: "クラスペア",
        tab_ocr: "OCR",
        name: "クラス名",
        pair: "クラスペア",
        pair_name: "ペアクラス名",
        common_name: "タイトル",
        remarks: "備考",
        remarks1: "備考1",
        remarks2: "備考2",
        distance: "距離",
        min_distance: "最小距離",
        max_distance: "最大距離",
        learned_class: "学習済み",
        not_learned_class: "未学習",
        delete_dialog: {
            title: "クラス削除",
            message: "選択されたクラスを削除してもよろしいですか？"
        },
        pair_delete_dialog: {
            title: "クラスペア削除",
            message: "選択されたクラスペアを削除してもよろしいですか？"
        },
        error: {
            same_class_exist: "既に同じクラスに対する設定が登録されています",
            enter_name: "クラス名を入力してください",
            not_same_name: "同一のクラス名が存在します",
            no_exist_class_name: "登録されていないクラス名です",
            select_class_name: "クラス名を選択してください",
            select_pair_class_name: "ペアクラス名を選択してください",
            is_natural_number: "0以上を設定してください",
            enter_thresh_min: "最小距離を入力してください",
            enter_thresh_max: "最大距離を入力してください",
            check_thresh_min_value: "最大距離より小さい数値を設定してください",
            check_thresh_max_value: "最小距離より大きい数値を設定してください",
            same_class_cannnot_be_set: "同一クラスはペアにできません",
            enter_ocr_pre_rotate: "実行前回転角度を入力してください",
        }
    },
    model_file: {
        delete_dialog: {
            title: "モデルファイル削除",
            message: "選択されたモデルファイルを削除してもよろしいですか？"
        },
        delete_all_dialog: {
            title: "モデルファイル一括削除",
            message: "モデルファイルを一括削除してもよろしいですか？"
        }
    },
    prediction: {
        error: {
            import: "指定したファイルをデータベースに保存できませんでした",
        },
        delete_dialog: {
            title: "推論削除",
            message: "選択された推論を削除してもよろしいですか？"
        },
        default_box_width: "ボックス幅",
        default_box_height: "ボックス高さ",
    },
    activity: {
        delete_dialog: {
            title: "アクティビティー削除",
            message: "選択されたアクティビティーを削除してもよろしいですか？"
        }
    },
    annotation: {
        only_no_uploaded: "未アップロードのみ",
        delete_dialog: {
            title: "アノテーション削除",
            message: "選択されたアノテーションを削除してもよろしいですか？"
        },
        delete_checked_dialog: {
            title: "アノテーション一括削除",
            message: "選択チェックされたアノテーションを削除してもよろしいですか？"
        },
    },
    roboflow: {
        service_name: "Roboflow",
        workspace_name:"ワークスペース名",
        project_name: "プロジェクト名",
        api_key : "Roboflow APIキー",
    },
    appbar: {
        menus: {
            aimodels: "AIモデル",
            buildings: "物件",
            users:  "利用者",
            contracts: "契約",
            system_settings: "システム設定",
            profile: "プロフィール",
        }
    },
    building: {
        building: "物件",
        name: "物件名",
        design_company: "設計会社",
        status: "ステータス",
        list: "物件一覧",
        information: "物件情報",
        drawing_list: "図面一覧",
        tab_basic: "基本情報",
        error: {
            enter_name: "物件名を入力してください",
            not_same_name: "同一名の物件が存在します"
        },
        delete_dialog: {
            title: "物件削除",
            message: "選択された物件を削除してもよろしいですか？",
        },
        display_prediction_bulk: "一括推論表示",
        export_bulk: "一括エクスポート",
        select: "物件選択",

    },
    // login view
    login: {
        error: {
            enter_email: "メールアドレスを入力してください",
            enter_password: "パスワードを入力してください",
            no_email_or_password: "メールアドレスまたはパスワードが正しくありません",
            not_available: "ご利用可能なアカウント情報が見つかりませんでした",
        },
    },

    // user view
    user: {
        table_header: {
            name: "名前",
            email: "メールアドレス",
            is_admin: "権限",
            company_name: "会社名",
            created_at: '登録日',
        },
        info: "利用者情報",
        setting: "利用者設定",
        certification: "認証",
        admin: "管理者",
        general: "一般",
        delete_dialog: {
            title: "利用者削除",
            message: "選択された利用者を削除してもよろしいですか？",
        },
        last_name: "姓",
        first_name: "名",
        error: {
            required_last_name: "姓を入力してください",
            required_first_name: "名を入力してください",
            required_email: "メールアドレスを入力してください",
            password_does_not_match: "確認用パスワードと一致していません",
            confirm_password_does_not_match: "パスワードと一致していません",
        }
    },

    // system setting view
    setting: {
        contract: "契約",
        log: "ログ",
    },

    // contract view
    contract: {
        table_header: {
            is_active: "ステータス",
            contract_date: "契約日",
            company_name: "会社名",
            user_num: "利用者数",
            model_num: "モデル数",
            kana: "ふりがな",
        },
        delete_dialog: {
            title: "契約削除",
            message: "選択された契約情報を削除してもよろしいですか？",
        },
        active: "有効",
        not_active: "無効",
        company_name_kana: "会社名ふりがな",
        rf_api_key: "Roboflow APIキー",
        info: "契約情報",
        error: {
            enter_company_name: "会社名を入力してください",
            enter_company_name_kana: "会社名のふりがなを入力してください",
            enter_ai_model_max: "モデル数を入力してください",
            enter_user_max: "利用者数を入力してください",
            is_natural_number: "0以上を設定してください",
        },
    },

    // log view
    log: {
        table_header: {
            date: "日時",
            company_name: "会社名",
            user_name: "利用者名",
            display: "画面",
            type: "処理",
            detail: "概要",
        },
        delete_dialog: {
            title: "ログ削除",
            message: "選択されたログを削除してもよろしいですか？",
        },
        types: {
            0: "",
            1: "追加",
            2: "編集",
            3: "削除",
            4: "アップロード",
        },
    },
}