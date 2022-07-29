export default {
    common: {
        create: "新規作成",
        delete: "削除",
        edit: "編集",
        email: "メールアドレス",
        login: "ログイン",
        logout: "ログアウト",
        password: "パスワード",
        search: "検索",
        close: "閉じる",
        save: "保存",
        basic_info: "基本情報",
        others: "その他",
        valid: "有効",
    },
    appbar: {
        menus: {
            aimodels: "AIモデル",
            users:  "利用者",
            contracts: "契約",
            system_settings: "システム設定",
            profile: "プロフィール",
        }
    },
    // login view
    login: {
        error: {
            enter_email: "メールアドレスを入力してください",
            enter_password: "パスワードを入力してください",
            no_email_or_password: "メールアドレスまたはパスワードが正しくありません"
        },
    },

    // user view
    user: {
        table_header: {
            name: "名前",
            email: "メールアドレス",
            is_admin: "権限",
        },
        info: "利用者情報",
    },

	// system setting view
	setting: {
		contract: "契約",
		log: "ログ",
	},

    // contract view
    contract: {
        table_header: {
            contract_date: "請求日",
            company_name: "会社名",
            user_num: "利用者数",
            model_num: "モデル数",
            kana: "ふりがな",
        },
        company_name_kana: "会社名ふりがな",
        rf_api_key: "Roboflow APIキー",
        info: "契約情報",
    },

    // log view
    log: {
        table_header: {
            date: "日時",
            company_name: "会社名",
            user_name: "利用者名",
            display: "画面",
            function: "処理",
            detail: "概要",
        },
        delete_dialog: {
            title: "ログ削除",
            message: "選択されたログを削除してよろしいですか？",
        }
    },
}