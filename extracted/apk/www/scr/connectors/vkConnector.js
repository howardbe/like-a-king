/**
 * VK.COM MOBILE
 */
class VkConnector {
    static uid;
    static platform = "vk_mobile";
    static loginKey = "vk_login_data";

    static appId = 6979590;
    static groupId = 51013580;
    static groupLink = "https://vk.com/lakcommunity";

    static usersData = {};
    static authData;

    /**
     * Логин с использованием платформы
     */
    login(callback) {
        //Код суммы пермишенов
        const PERMISSIONS = ["friends", "photos", "groups"];
        const PERMISSIONS_CODE = "327686";
        //Отмена загрузки с использованием этой сети
        function cancel(){
            debugLog("VK login platform canceled!");
            callback(false);
        }
        function loginComplete(data) {
            debugLog("Login complete!");
            VkConnector.authData = JSON.parse(data);
            VkConnector.uid = VkConnector.authData["user"][0]["id"];
            localStorage.setItem(VkConnector.loginKey, JSON.stringify(VkConnector.authData));
            callback({
                id : VkConnector.uid,
                platform : VkConnector.platform,
                communityID : VkConnector.groupId,
                communityURL : VkConnector.groupLink
            });
        }
        function login(){
            SocialVk.login(PERMISSIONS, loginComplete, cancel);
        }
        SocialVk.init(VkConnector.appId, () => {
            let savedAuth = localStorage.getItem(VkConnector.loginKey);
            if(savedAuth){
                debugLog("Login with saved data!");
                SocialVk.callApiMethod('account.getAppPermissions', {},
                    result => {
                        debugLog("Permissions result:" + result);
                        if(PERMISSIONS_CODE === result){
                            loginComplete(savedAuth);
                        }else{
                            login();
                        }
                    },
                    result => {
                        debugLog("Permissions get error:" + result);
                        login();
                    }
                );
            }else{
                login();
            }
        }, cancel);
    }

    /**
     * Выходим из платформы
     * @param callback
     */
    logout(callback) {
        localStorage.setItem(VkConnector.loginKey, undefined);
        SocialVk.logout(callback, callback);
    }

    /**
     * Запоминаем юзера
     * @param data
     */
    saveUser(data){
        let result = {};
        result["uid"] = data["id"];
        result["fName"] = data["first_name"];
        result["lName"] = data["last_name"];
        result["img"] = data["photo_100"];
        result["imgBig"] = data["photo_200"];
        result["imgSmall"] = data["photo_50"];
        VkConnector.usersData[result["uid"]] = result;
        return result;
    }

    /**
     * Запрос ID всех друзей
     */
    getFriends(callback) {
        SocialVk.callApiMethod("friends.get", {},
            (result) => {
                let users = JSON.parse(result);
                debugLog("Get friends ids done:", users["count"]);
                callback(users["items"]);
            },
            (result) => {
                debugLog("Get friends ids error:", result);
                callback([]);
            }
        );
    }

    /**
     * Запрос ID друзей в игре
     * @param callback
     */
    getFriendsInApp(callback) {
        SocialVk.callApiMethod("friends.getAppUsers", {},
            (result) => {
                let users = JSON.parse(result);
                debugLog("Get friends in app ids done:", users);
                callback(users);
            },
            (result) => {
                debugLog("Get friends in app ids error:", result);
                callback([]);
            }
        );
    }

    /**
     * Запрос подробной инфы по пользователям
     * @param ids
     * @param callback
     */
    getUsersInfo(ids, callback) {
        let requestIDs = ids.toString();
        SocialVk.callApiMethod("users.get", {
                user_ids: requestIDs,
                fields: "first_name,last_name,sex,photo_50,photo_100,photo_200",
                https : 1
            },
            response => {
                if (!response) {
                    setTimeout(getUsersInfo, 500, ids, callback);
                    return;
                }
                response = JSON.parse(response);
                //success
                let result = {};
                //Парсим данные в общую структуру
                for (let iterator = 0; iterator < response.length; iterator++) {
                    let user = response[iterator];
                    if(user === "deleted" || user === "banned"){
                        continue;
                    }
                    result[user["id"]] = this.saveUser(user);
                }
                callback(result);
            },
            result => {
                debugLog("Get user info error:", result);
                callback({});
            });
    }

    /**
     * Список групп пользователя
     * @param callback
     */
    getOwnerGroups(callback) {
        SocialVk.callApiMethod("groups.isMember", {
            group_id : GROUP_ID.toString(),
            user_id : VkConnector.uid
            },
            member => {
                callback(member === "1" || member === 1 ? [GROUP_ID] : []);
            },
            result => {
                debugLog("Get user groups error:", result);
                callback([]);
            });
    }

    /**
     * Возвращает подпись для аутенфикации клиента на стороне сервера
     * @param callback
     * @returns {*}
     */
    getAuthData(callback) {
        callback(VkConnector.authData["token"]);
    }

    getUid(){
        return VkConnector.uid;
    }
}