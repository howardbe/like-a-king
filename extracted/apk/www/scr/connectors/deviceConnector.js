/**
 * LOCAL ANDROID
 *
 * В метод init() передай параметры:
 * platform - ключ платформы
 */
class DeviceConnector{
    uid = device.uuid;
    platform = device.platform === "Android" ? "android" : (device.platform === "iPhone" ? "ios" : "");

    /**
     * Логин с использованием платформы
     */
    login(callback) {
        callback({
            "id" : this.uid,
            "platform" : this.platform
        });
    }

    /**
     * Выходим из платформы
     * @param callback
     */
    logout(callback) {
        callback(true);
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
        result[this.uid] = {
            uid : this.uid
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
        return this.uid;
    }
}