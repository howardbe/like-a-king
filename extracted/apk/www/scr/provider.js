//ID приложения
const GAME_KEY = "valsap.games.likeaking";
//Айди для нотификатора
const NOTIFY_APP_ID = "3b0062cf-68db-47ae-ade0-717b5c9b241f";
//Ссылка-редирект на приложение в нужном сторе (используется в шаринге)
const SWITCH_URL = "https://lak.eviteam.ru/switch.html";
//Убираем засыпание
window.plugins.insomnia.keepAwake();
//Запрашиваем версию билда
let apkVersion;
cordova.getAppVersion.getVersionNumber((result) => {
    apkVersion = result;
});
//Список доступных платформ и платформа по умолчанию для девайса
const DEFAULT_CONNECTOR_KEY = device.platform === "Android" ? "android" : (device.platform === "iPhone" ? "ios" : "");
CONNECTORS = {};
CONNECTORS[FbConnector.platform] = new FbConnector();
CONNECTORS[VkConnector.platform] = new VkConnector();
CONNECTORS[GpConnector.platform] = new GpConnector();
CONNECTORS[DEFAULT_CONNECTOR_KEY] = new DeviceConnector();
//Платформа по умолчанию и сохраненная. Сразу сохраняем коннектор
let activeConnectorKey = localStorage.getItem("soc_platform");
!activeConnectorKey || !CONNECTORS[activeConnectorKey] ? activeConnectorKey = DEFAULT_CONNECTOR_KEY : 0;
let connector = CONNECTORS[activeConnectorKey];

function getConfig(callback){
    function deviceReady() {
        //Коннектим аналитику
        activateAnalytics();
        callback({
            "server": LINKS["server"],
            "service": LINKS["service"],
            "port" : LINKS["port"],
            "ldrURL" : LINKS["ldrURL"],
            "srcURL" : LINKS["srcURL"],
            "sndURL" : LINKS["sndURL"],
            "cnfURL" : LINKS["cnfURL"],
            "scrURL" : LINKS["scrURL"],
            "androidVersion" : apkVersion,
            "platforms" : {
                "list": [FbConnector.platform, VkConnector.platform, GpConnector.platform],
                "default" : DEFAULT_CONNECTOR_KEY
            }
        });
    }
    document.addEventListener("deviceready", deviceReady, false);
}

function login(platform, callback) {
    let platformConnector = !platform ? connector : CONNECTORS[platform];
    platformConnector.login(callback);
}

function logout(platform, callback) {
    let platformConnector = !platform ? connector : CONNECTORS[platform];
    platformConnector.logout(result => {
        if(result) {
            activeConnectorKey = localStorage.setItem("soc_platform", DEFAULT_CONNECTOR_KEY);
        }
        callback(result);
    });
}

function save(platform, callback) {
    let platformConnector = !platform ? connector : CONNECTORS[platform];
    localStorage.setItem("soc_platform", platform);
    activeConnectorKey = platform;
    connector = platformConnector;
    callback(true);
}

function getAuthData(platform, callback) {
    let platformConnector = !platform ? connector : CONNECTORS[platform];
    platformConnector.getAuthData(callback);
}

function getFriends(callback){
    connector.getFriends(callback);
}

function getFriendsInApp(callback){
    connector.getFriendsInApp(callback);
}

function getUsersInfo(ids, callback) {
    connector.getUsersInfo(ids, callback);
}

function getOwnerGroups(callback) {
    connector.getOwnerGroups(callback);
}

function getUid() {
    return connector.getUid();
}

function getActivePlatform() {
    return activeConnectorKey;
}

/**
 * Подключение OneSignal для нотификаций
 */
function initNotifications(callback) {
    debugLog("Provider: init notifications...");
    function change(status){
        if(!status || !status["permissionStatus"] || !status["subscriptionStatus"]){
            debugLog("Provider: notifications disabled");
            callback({
                available : false
            });
        }else {
            debugLog("Provider: notifications able: " + status["permissionStatus"]["state"]);
            callback({
                available : status["permissionStatus"]["state"] === 1,
                clientId : status["subscriptionStatus"]["userId"], // String: OneSignal Player ID
                notifyToken : status["subscriptionStatus"]["pushToken"]
            });
        }
    }
    let notificationOpenedCallback = function(jsonData) {
        debugLog("Provider: notification opened callback: " + JSON.stringify(jsonData));
    };
    window.plugins.OneSignal
        .startInit(NOTIFY_APP_ID)
        .handleNotificationOpened(notificationOpenedCallback)
        .inFocusDisplaying(window.plugins.OneSignal.OSInFocusDisplayOption.None)
        .endInit();
    window.plugins.OneSignal.getPermissionSubscriptionState(function(status) {
        change(status);
    });
    window.plugins.OneSignal.addPermissionObserver(function(state) {
        change(state.status);
    });
    window.plugins.OneSignal.addSubscriptionObserver(function (state) {
        if (!state.from["subscribed"] && state.to["subscribed"]) {
            change(state.to);
        }
    });
}

/**
 * Шара сообщение из игры
 * @param data
 * @param callback
 */
function share(data, callback) {
    let options = {message: data.message, files: [data.img], url: SWITCH_URL};
    window.plugins.socialsharing.shareWithOptions(options,
        (result) => {
            debugLog("Provider: share result: " + result.completed + " to app " + result.app);
            callback(result.completed);
        },
        (message) => {
            debugLog("Provider: share error: " + message);
            callback(false);
        }
    );
}

function inviteFriends(data, callback) {
    share(data, callback);
}

function requestFriend(data, callback) {
    share(data, callback);
}

/**
 * Регистрируем товары в сторе
 */
function prepare(data, callback) {
    debugLog("prepare platform...");
    //Инициализируем цены
    store.ready(() => {
        debugLog("Prepare platform done");
        let product;
        let price;
        for(let key in prices){
            price = prices[key]["price"];
            //Только прайсы за реал
            if(!price || !price["currency"]){
                continue;
            }
            product = store.get(GAME_KEY + "." + key);
            if(product && product.currency){
                currency = product.currency;
                //Выставляем значение платформы
                price["currency"]["optional"] = product.price;
            }
        }
        callback({currency : currency});
    });
    let prices = data["prices"];
    let productId;
    for(let key in prices){
        productId = GAME_KEY + "." + key;
        if(prices[key]["type"] === 6){//Проверка подписок
            store.register({id: productId, type: store.PAID_SUBSCRIPTION});
        }else{
            store.register({id: productId, type: store.CONSUMABLE});
        }
        listenPurchases(productId);
    }
    store.validator = paymentValidator;
    store.error(function(e){
        debugLog("Prepare platform error" + e.code + ": " + e.message);
        callback({error : "Store error:" + e.code + " " + e.message});
    });
    store.refresh();
}

function showPayment(data, callback) {
    let itemKey = GAME_KEY + "." + data.item;
    debugLog('Provider: show payment: ' + itemKey);
    callPaymentCallback = callback;
    store.order(itemKey);
}

function showSubscription(data, callback){
    showPayment(data, callback);
}

function listenPurchases(itemKey) {
    store.when(itemKey)
        .approved((product) => {
            debugLog("Provider: purchase " + itemKey + " approved. Order: " + product.transaction.id);
            product.verify();
        })
        .verified((product) => {
            debugLog("Provider: product " + itemKey + " verified");
            product.finish();
            callPaymentCallback(true);
        })
        .error((err) => {
            debugLog("Provider: purchase " + itemKey + " error." + err);
            callPaymentCallback(false);
        })
        .cancelled((reason) => {
            debugLog("Provider: purchase " + itemKey + " cancelled.", reason);
            callPaymentCallback(false);
        });
}

let paymentCallback;
function callPaymentCallback(result) {
    if(paymentCallback){
        paymentCallback(result);
    }
    paymentCallback = null;
}

function paymentValidator(product, callback) {
    debugLog("Provider: validate payment [", product, "]and prod");
    const xhr = new XMLHttpRequest();
    product.uid = connector.getUid();
    product.platform = activeConnectorKey;
    product.v = Date.now();
    let data = JSON.stringify(product);
    xhr.open("POST", LINKS["service"] + "/android.pay", true);
    xhr.onload = () => {
        debugLog("Provider: validating response:", xhr.responseText);
        let result = JSON.stringify(xhr.responseText);
        if(result["error"]){
            callback(false, result);
        }else{
            callback(true, product.transaction);
        }
    };
    xhr.onerror = () => {
        if(callback){
            callback(false, {"error" : "Request error"});
        }
    };
    xhr.ontimeout = () => {
        if(callback){
            callback(false, {"error" : "Request took longer than expected"});
        }
    };
    xhr.send(data);
}

/**
 * Избранные
 * @param callback
 */
function isFavorite(callback) {
    //EMPTY FOR PLATFORM
}

function toFavorite(callback) {
    //EMPTY FOR PLATFORM
}

function isFavoriteAble(){
    return false;
}