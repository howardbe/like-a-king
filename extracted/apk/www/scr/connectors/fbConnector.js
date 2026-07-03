/**
 * FACEBOOK.COM
 */
class FbConnector {
    static uid;
    static platform = "fb_mobile";
    static usersData = {};
    static permissions = [];

    /**
     * Логин с использованием платформы
     */
    login(callback) {
        debugLog("Facebook: login...");
        //В случае, если на любом этапе логина произошел сбой
        function cancel(){
            debugLog("Facebook: login cancelled");
            callback(false);
        }
        //Сохранение игрока
        function saveUser(data){
            let result = {};
            result["uid"] = data["id"];
            result["fName"] = data["first_name"];
            result["lName"] = data["last_name"];
            result["img"] = data["picture"]["data"]["url"];
            result["imgBig"] = data["picture"]["data"]["url"];
            result["imgSmall"] = data["picture"]["data"]["url"];
            result["link"] = "";
            FbConnector.usersData[result["uid"]] = result;
            return result;
        }
        //Запрос базовых данных по игроку
        function initOwner(data) {
            facebookConnectPlugin.api("me/?fields=id,first_name,last_name,gender,picture", FbConnector.permissions,
                result => {
                    debugLog("FB init platform done:", result);
                    saveUser(result);
                    FbConnector.uid = result["id"];
                    callback({
                        id : FbConnector.uid,
                        platform : FbConnector.platform,
                        appPage : "market://details?id=valsap.games.likeaking"
                    });
                },
                info => {
                    debugLog("Facebook: init owner error:", info);
                    cancel();
                });
        }
        //Запрашиваем разрешения и логинимся
        function login(){
            facebookConnectPlugin.login(FbConnector.permissions,
                data => {
                    if(data["status"] === "connected"){
                        initOwner(data["authResponse"]);
                    }else{
                        cancel();
                    }
                },
                info => {
                    debugLog("Facebook: login error:", info);
                    cancel();
                });
        }
        //Запрос статуса текущего логина
        facebookConnectPlugin.getLoginStatus(data => {
                debugLog("Facebook: get login status:", data["status"]);
                if(data["status"] === "connected"){
                    initOwner(data["authResponse"]);
                }else{
                    login();
                }
            },
            info => {
                debugLog("Facebook: get login status error:", info);
                cancel();
            });
    }

    /**
     * Выходим из платформы
     * @param callback
     */
    logout(callback) {
        debugLog("Facebook: logout...");
        facebookConnectPlugin.logout(callback, callback);
    }

    /**
     * Запрос ID всех друзей
     */
    getFriends(callback) {
        callback([]);
    }

    /**
     * Запрос ID друзей в игре
     * @param callback
     */
    getFriendsInApp(callback) {
        debugLog("get friends in app ids");
        callback([]);
    }

    /**
     * Запрос подробной инфы по пользователям
     * @param ids
     * @param callback
     */
    getUsersInfo(ids, callback) {
        let result = {};
        console.log("get user info", ids);
        for(let id of ids){
            if(FbConnector.usersData[id] != null){
                result[id] = FbConnector.usersData[id];
            }
        }
        console.log("get user info result", result);
        console.log(FbConnector.usersData);
        callback(result);
    }

    /**
     * Список групп пользователя
     * @param callback
     */
    getOwnerGroups(callback) {
        callback([]);
    }

    /**
     * Возвращает подпись для аутенфикации клиента на стороне сервера
     * @param callback
     */
    getAuthData(callback) {
        facebookConnectPlugin.getAccessToken(callback);
    }

    getUid(){
        return FbConnector.uid;
    }
}