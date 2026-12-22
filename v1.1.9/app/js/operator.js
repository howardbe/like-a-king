//Убираем засыпание
window.plugins.insomnia.keepAwake();
//Валюта игрока в мобильном сторе
let currency;
let usersData = {};
let uid;
let platform;
let version;
//Забираем версию сборки
cordova.getAppVersion.getVersionNumber((result) => {
    version = result;
});

function connect(callback) {
    function deviceReady() {
        checkNotifyPermissions(() => {
            connectPlatform(callback);
        });
        //Подключаем аналитику appmetrica https://appmetrica.yandex.com
        let configuration = {
            // Mandatory
            apiKey: "REMOVED",
            // Optional
            locationTracking: true,
            handleFirstActivationAsUpdate: true,
            sessionTimeout: 15
        };
        window.appMetrica.activate(configuration);
    }
    document.addEventListener("deviceready", deviceReady, false);
}

function getConfig(callback) {
    callback({
        "srv": LINKS["server"],
        "port": "443",
        "lang": getLanguage(),
        "resLink" : "resources/",
        "config" : LINKS["config"],
        "androidVersion" : version,
        "logins" : {
            "profiles": ["fb_mobile", "vk_mobile", "gp"],
            "platform" : "android"
        },
        "closedAnounces" : true
    });
}

function prepare(data, callback, error) {
    debugLog("Prepare platform");
    //Инициализируем цены
    store.ready(function() {
        debugLog("Prepare platform done");
        let product;
        for(let key in prices){
            product = store.get(GAME_KEY + "." + key);
            if(product && product.currency){
                currency = product.currency;
                break;
            }
        }
        callback();
    });
    let prices = data["prices"];
    let productId;
    for(let key in prices){
        productId = GAME_KEY + "." + key;
        store.register({id: productId, type: store.CONSUMABLE});
        listenPurchases(productId);
    }
    store.validator = paymentValidator;
    store.error(function(e){
        debugLog("Prepare platform error" + e.code + ": " + e.message);
        error();
    });
    store.refresh();
}

/**
 * Возвращает локализацию пользователя
 * @returns {string}
 */
function getLanguage(){
    try{
        return window.navigator.language.split("-")[0];
    }catch (e) {
    }
    return "en";
}

/**
 * Работа с локальными нотификациями на устройстве
 * @param key
 * @param title
 * @param message
 * @param time
 */
let notifyAvailable;
let notifyUID;
let notifyToken;
function checkNotifyPermissions(callback) {
    debugLog("Init notifications...");
    function change(status){
        if(!status || !status.permissionStatus || !status.subscriptionStatus){
            notifyAvailable = false;
            debugLog("Notifications disabled");
        }else {
            notifyAvailable = status.permissionStatus.state === 1;
            notifyUID = status.subscriptionStatus.userId; // String: OneSignal Player ID
            notifyToken = status.subscriptionStatus.pushToken; // String: Device Identifier from FCM/APNs
            debugLog("Notifications able: " + notifyAvailable + " for user: " + notifyUID + " and token: " + notifyToken);
        }
    }
    let notificationOpenedCallback = function(jsonData) {
        debugLog('Notification opened callback: ' + JSON.stringify(jsonData));
    };
    try {
        window.plugins.OneSignal
            .startInit("REMOVED")
            .handleNotificationOpened(notificationOpenedCallback)
            .inFocusDisplaying(window.plugins.OneSignal.OSInFocusDisplayOption.None)
            .endInit();
        window.plugins.OneSignal.getPermissionSubscriptionState(function(status) {
            change(status);
            callback();
        });
        window.plugins.OneSignal.addPermissionObserver(function(state) {
            change(state.status);
        });
        window.plugins.OneSignal.addSubscriptionObserver(function (state) {
            if (!state.from.subscribed && state.to.subscribed) {
                change(state.to);
            }
        });
    }catch (e) {
        callback();
    }
}

/**
 * Приглашение друзей
 * @param data
 * @param callback
 */
function inviteFriends(data, callback) {
}

function showPayment(data, callback) {
    debugLog('Show payment: ' + data.item);
    let itemKey = GAME_KEY + "." + data.item;
    callPaymentCallback = callback;
    store.order(itemKey);
}

function listenPurchases(itemKey) {
    store.when(itemKey)
        .approved((product) => {
            debugLog("Purchase " + itemKey + " approved. Order: " + product.transaction.id);
            product.verify();
        })
        .verified((product) => {
            debugLog("Product " + itemKey + " verified");
            product.finish();
            callPaymentCallback(true);
        })
        .error((err) => {
            debugLog("Purchase " + itemKey + " error." + err);
            callPaymentCallback(false);
        }).cancelled(() => {
        debugLog("Purchase " + itemKey + " cancelled.");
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
    debugLog("Validate payment...", product, "and prod");
    const xhr = new XMLHttpRequest();
    product.uid = uid;
    product.platform = platform;
    let data = JSON.stringify(product);
    xhr.open("POST", LINKS["service"] + "/gp.pay", true);
    xhr.onload = evt => {
        debugLog("response", xhr.responseText);
        let result = JSON.stringify(xhr.responseText);
        if(!result["error"]){
            callback(true, product.transaction);
        }else{
            callback(false, result);
        }
    };
    xhr.onerror = evt => {
        if(callback){
            callback(false, {"error" : "Request error"});
        }
    };
    xhr.ontimeout = evt => {
        if(callback){
            callback(false, {"error" : "Request took longer than expected"});
        }
    };
    xhr.send(data);
}

/**
 * Шара сообщение из игры
 * @param data
 * @param callback
 */
function share(data, callback) {
    let options = {
        message: data.message, // not supported on some apps (Facebook, Instagram)
        files: [data.img], // an array of filenames either locally or remotely
        url: 'https://lak.eviteam.ru/switch.html'
    };
    window.plugins.socialsharing.shareWithOptions(options,
        (result) => {
            debugLog("Share result " + result.completed + " to app " + result.app);
            callback(result.completed);
        },
        (message) => {
            debugLog("Share error: " + message);
            callback(false);
        }
    );
}

function sendRequest(data, callback) {
    share(data, callback);
}

/**
 * Работа с избранными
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

function onFullscreen(){
    try {
        window["StatusBar"].hide();
        NavigationBar.hide();
    }catch(e){
        debugLog("Error get fullscreen");
    }
}

/**
 * Логирование в дебаге
 * @param value
 */
function debugLog(value) {
    // console.log(value);
}