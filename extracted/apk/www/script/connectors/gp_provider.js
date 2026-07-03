/**
 * Инициализация
 */
function connectPlatform(callback) {
    platform = "gp";
    function cancel(){
        debugLog("GP login platform canceled!");
        localStorage.setItem("login", "{}");
        location.reload();
    }
    //Запрашиваем данные по пользователю
    function getUser(){
        cordova.plugins.playGamesServices.showPlayer(function (playerData) {
            userData = {
                "uid": playerData["playerId"],
                "name": playerData["displayName"]
            };
            uid = playerData["playerId"];
            callback({
                "uid": userData["uid"],
                "platform": platform,
                "limitMin": 0,
                "limitUsers": 0,
                "localNotify": true,
                "notifyAble": notifyAvailable,
                "notifyUID": notifyUID,
                "appPage": "market://details?id=valsap.games.likeaking"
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

function logout(data, callback){
    debugLog("GP logout...");
    cordova.plugins.playGamesServices.signOut(callback);
}

/**
 * Запрашиваем список друзей
 */
function getFriendsID(callback) {
    callback([]);
}

function getFriendsInAppID(callback) {
    callback([]);
}

/**
 * Запрашиваем подробную инфу по пользователям
 * @param ids
 * @param callback
 */
function getUsersInfo(ids, callback) {
    let result = {};
    result[userData["uid"]] = {
        "name" : userData["name"],
        "currency" : currency
    };
    callback(result);
}

function getOwnerGroups(callback) {
    callback([]);
}

/**
 * Возвращает подпись для аутенфикации клиента на стороне сервера
 * @param data
 * @param callback
 * @returns {*}
 */
function getAuthData(data, callback) {
    callback("");
}