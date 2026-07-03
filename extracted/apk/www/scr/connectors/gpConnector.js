/**
 * LOCAL ANDROID
 *
 * В метод init() передай параметры:
 * platform - ключ платформы
 */
class GpConnector{
    static uid;
    static platform = "gp";
    static userData = {};

    /**
     * Логин с использованием платформы
     */
    login(callback) {
        if(GpConnector.uid){
            callback({
                "id" : GpConnector.uid,
                "platform" : GpConnector.platform
            });
            return;
        }
        function cancel(){
            debugLog("GP login platform canceled!");
            callback();
        }
        //Запрашиваем данные по пользователю
        function getUser(){
            cordova.plugins.playGamesServices.showPlayer(function (data) {
                GpConnector.uid = data["playerId"];
                GpConnector.userData[GpConnector.uid] = {
                    "uid": GpConnector.uid,
                    "name": data["displayName"]
                };
                callback({
                    "id" : GpConnector.uid,
                    "platform" : GpConnector.platform
                });
            });
        }
        function auth(){
            cordova.plugins.playGamesServices.auth(
                () => {
                    getUser();
                },
                () => {
                    //Тут отправляем в калбек пустые значения, чтобы показать на загрузке просьбу ребутнуть игру
                    cancel();
                });
        }
        function checkSign() {
            cordova.plugins.playGamesServices.isSignedIn(
                (response) => {
                    if (!response["isSignedIn"]) {
                        auth();
                    } else {
                        getUser();
                    }
                },
                () => {
                    cancel();
                });
        }
        checkSign();
    }

    /**
     * Выходим из платформы
     * @param callback
     */
    logout(callback) {
        debugLog("GP logout...");
        cordova.plugins.playGamesServices.signOut(callback);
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
        callback([]);
    }

    /**
     * Запрос подробной инфы по пользователям
     * @param ids
     * @param callback
     */
    getUsersInfo(ids, callback) {
        let result = {};
        result[GpConnector.uid] = {
            "uid" : GpConnector.uid,
            "name" : GpConnector.userData[GpConnector.uid]["name"]
        };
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
     * Избранные
     * @param callback
     */
    isFavorite(callback) {
    }

    toFavorite(callback) {
    }

    isFavoriteAble(){
        return false;
    }

    getAuthData(callback) {
        callback("Y3ePDQBzG1");
    }

    getUid(){
        return GpConnector.uid;
    }
}