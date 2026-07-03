/**
 * Инициализация
 */
function connectPlatform(callback) {
    platform = "android";
    uid = device.uuid;
    callback({
        "uid" : uid,
        "platform" : platform,
        "limitMin" : 0,
        "limitUsers" : 0,
        "localNotify" : true,
        "notifyAble" : notifyAvailable,
        "notifyUID" : notifyUID,
        "appPage" : "market://details?id=valsap.games.likeaking"
    });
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
    result[uid] = {
        "name" : "",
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