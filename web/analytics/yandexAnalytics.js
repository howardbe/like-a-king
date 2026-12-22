function activateAnalytics() {
}
function callAnalytics(eventName, params){
    try {
        switch (eventName) {
            case "technical":
                if (params && params["step_name"] === "14_enter") {
                    yandexSDK.features.LoadingAPI?.ready()
                }
                break;
            case "start_game":
                yandexSDK.features.GameplayAPI?.start();
                break;
            case "end_game":
                yandexSDK.features.GameplayAPI?.stop();
                break;
            default:
                break;
        }
    }catch (e){
        console.log("Error track analytics");
    }
}