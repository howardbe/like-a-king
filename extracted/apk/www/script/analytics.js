let analyticsQueue = [];
let isActiveAnalytics = false;
function activateAnalytics() {
    function deviceReady() {
        debugLog("Init analytics");
        //Подключаем аналитику appmetrica https://appmetrica.yandex.com
        window.appMetrica.activate({
            // Mandatory
            apiKey: "9401ff46-5227-4493-92a2-c6de4b0188e4",
            // Optional
            appVersion : apkVersion,
            locationTracking: true,
            handleFirstActivationAsUpdate: false,
            sessionTimeout: 300
        });
        isActiveAnalytics = true;
        callAnalytics("technical", {"step_name" : "00_launch"});
        //Если скопились события, отправляем их пачкой
        if(analyticsQueue.length){
            for(let item of analyticsQueue){
                callAnalytics(item["name"], item["params"]);
            }
            analyticsQueue = [];
        }
    }
    document.addEventListener("deviceready", deviceReady, false);
}

/**
 * Трек пользовательских событий - обучение, игры и т.д.
 */
function callAnalytics(eventName, params){
    if(!isActiveAnalytics){
        analyticsQueue.push({
            "name" : eventName,
            "params" : params
        });
        return;
    }
    window.appMetrica.reportEvent(eventName, params);
}