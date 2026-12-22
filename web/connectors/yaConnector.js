/**
 * YANDEX GAMES
 *
 * В метод init() передай параметры:
 * platform - ключ платформы
 *
 * Подключи
 * <script src="https://yandex.ru/games/sdk/v2"></script>
 */
let yandexSDK;
class Connector{

    // platform;
    // signature;
    // payments;

    constructor() {
        this.currency = "RUB";
        this.uid = "not_secure_user";//Не секьюрный, локальный пользователь
        this.userData = {};
    }

    /**
     * Инициализация специфики площадки
     * @param data
     */
    init(data){
        this.platform = data["platforms"]["default"];
    }

    prepare(data, callback){
        debugLog("Yandex preparing started");
        callback({
            "currency": this.currency
        });
    }

    /**
     * Логин с использованием платформы
     */
    login(callback) {
        debugLog("Yandex init started");
        if(!!yandexSDK){//Если это повторный логин в секьюр
            this.getUser(callback);
            return;
        }
        YaGames.init({
        })
            .then(ysdk => {
                debugLog("Init Ya SDK complete!");
                yandexSDK = ysdk;
                this.getUser(callback, false);
            });
    }

    getUserSaves(callback){
        if(!this.playerData){
            callback();
        }else{
            this.playerData.getData()
                .then(data => {
                    callback(data ? data["user"] : undefined);
                })
                .catch(reason => {
                    debugLog("Error get save YA user: " + reason);
                    callback();
                })
        }
    }

    addUserSaves(data, callback){
        if(!this.playerData){
            callback(false);
            return;
        }
        this.playerData.setData({"user" : data})
            .then(result => {
                debugLog("Complete save YA user: " + result);
                callback(result);
            });
    }

    getUser(callback, signed = true){
        debugLog("Init Ya user");
        yandexSDK.getPlayer({ signed: signed })
            .then(playerData => {
                debugLog("Get player complete!", playerData);
                this.playerData = playerData;
                //Если игра без авторизации
                if(!playerData.isAuthorized()){
                    if(force){
                        yandexSDK.auth.openAuthDialog().then(() => {
                            // Игрок успешно авторизован, теперь объект Player будет инициализирован.
                            debugLog("Auth completed");
                            this.getUser(callback);
                        }).catch(() => {
                            debugLog("Open auth cancelled");
                            //Передаём конфиг аппке
                            callback(this.emptyUser());
                        });
                    }else {
                        callback(this.emptyUser());
                    }
                    return;
                }
                this.uid = playerData.getUniqueID();
                this.signature = playerData.signature;
                //Запоминаем данные игрока
                this.userData[this.uid] = {
                    "uid" : this.uid
                };
                this.activatePayments(() => {
                    //Передаём конфиг аппке
                    callback({
                        "id" : this.uid,
                        "platform" : "yandex"
                    });
                });
            })
            .catch(err => {
                // Если игрок не авторизован, выбрасывает исключение USER_NOT_AUTHORIZED.
                debugLog("Init SDK error:", err);
                if(signed) {
                    yandexSDK.auth.openAuthDialog().then(() => {
                        // Игрок успешно авторизован, теперь объект Player будет инициализирован.
                        debugLog("Auth completed");
                        this.getUser(callback);
                    }).catch(() => {
                        debugLog("Open auth cancelled");
                        //Передаём конфиг аппке
                        callback(this.emptyUser());
                    });
                }else{
                    //Передаём конфиг аппке
                    callback(this.emptyUser());
                }
            });
    }

    emptyUser(){
        return {
            "id" : "not_secure_user",
            "platform" : "yandex"
        }
    }

    activatePayments(callback) {
        yandexSDK.getPayments({ signed: true })
            .then(payments => {
                // Покупки доступны.
                this.payments = payments;
                this.consumeOldPurchases();
                callback();
            })
            .catch(err => {
                // Покупки недоступны. Включите монетизацию в консоли разработчика.
                // Убедитесь, что на вкладке Покупки консоли разработчика присутствует таблица
                // хотя бы с одним внутриигровым товаром и надписью «Покупки разрешены».
                callback();
            })
    }

    /**
     * Выходим из платформы
     * @param callback
     */
    logout(callback) {
        callback(true);
    }

    initNotifications(callback){
        callback({available : false});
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
        callback(this.userData);
    }

    /**
     * Список групп пользователя
     * @param callback
     */
    getOwnerGroups(callback) {
        callback([]);
    }

    /**
     * Позвать друзей в приложение
     * @param data
     * @param callback
     */
    inviteFriends(data, callback) {
        callback(false);
    }

    /**
     * Шара в соц. сеть
     * @param object
     * @param callback
     */
    share(object, callback) {
        callback(false);
    }

    /**
     * Отправка запроса другу
     * @param data
     * @param callback
     */
    requestFriend(data, callback) {
        callback(false);
    }

    /**
     * Окно оплаты
     * @param data
     * @param callback
     */
    showPayment(data, callback) {
        debugLog("Provider: start payment", data);
        this.payments.purchase({ id : data["item"].toString() })
            .then(info => {
                this.consumePurchase(info, callback);
            })
            .catch(reason => {
                debugLog("Provider: error payment", reason);
                callback(false);
            })
    }

    /**
     * Окно подписки
     * @param data
     * @param callback
     */
    showSubscription(data, callback){
        this.showPayment(data, callback);
    }

    consumeOldPurchases(){
        debugLog("Provider: check old purchases");
        this.payments.getPurchases({ signed: true })
            .then(purchases => purchases.forEach(info => {
                info["signature"] = purchases["signature"];
                this.consumePurchase(info, null, true);
            }))
            .catch(reason => {
                debugLog("Provider: error consume purchase:", reason);
            });
    }

    consumePurchase(info, callback, offline = false){
        debugLog("Provider: validate payment [", info, "]and prod");
        fetch(appConfig["service"] + "/yandex.pay", {
            method: 'POST',
            cache : "no-cache",
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({
                "item" : info["productID"],
                "uid" : this.uid,
                "platform" : this.platform,
                "offline" : offline,
                "token" : info["purchaseToken"],
                "signature" : info["signature"]
            })
        })
            .then(data => data.json())
            .then(result => {
                debugLog("Provider: validating response:", result);
                if(result["error"]){
                    callback ? callback(false, result) : 0;
                }else{
                    this.payments.consumePurchase(info["purchaseToken"]);
                    callback ? callback(true, info["purchaseToken"]) : 0;
                }
            })
            .catch(reason => {
                debugLog("Provider: validating error:", reason);
                callback ? callback(false, result) : 0;
            });
    }

    setLeaderboard(id, score){
        //Работает только с авторизованными пользователями
        if(this.uid !== "not_secure_user"){
            yandexSDK.getLeaderboards()
                .then(lb => {
                    lb.setLeaderboardScore(id, score);
                })
                .catch(reason => console.log("Error set score to leaderboard. id:", id, "score:", score, "reason:", reason));
        }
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
        callback(this.signature);
    }

    /**
     * Возвращает локализацию пользователя
     * @returns {string}
     */
    getLanguage(){
        try{
            return yandexSDK.environment.i18n["lang"];
        }catch (e) {
            debugLog("Error getting user language", e);
        }
        return "en";
    }

    getUid(){
        return this.uid;
    }
}