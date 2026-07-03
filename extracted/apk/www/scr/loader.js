// const LINKS = {
//     "ver" : "https://app2.eviteam.ru/static/conf/ver.json",
//     "ldrURL" : "resources/",
//     "srcURL" : "resources/",
//     "sndURL" : "resources/sounds/",
//     "cnfURL" : "https://app2.eviteam.ru/static/conf/",
//     "scrURL" : "https://app2.eviteam.ru/static/app/scr",
//     "server" : "app2.eviteam.ru/serv",
//     "service" : "https://app2.eviteam.ru/service",
//     "port" : "443"
// };

// const LINKS = {
//     "ver" : "https://app2.eviteam.ru/heroes/static/conf/ver.json",
//     "server" : "//app2.eviteam.ru/heroes/server",
//     "service" : "https://app2.eviteam.ru/heroes/service",
//     "ldrURL" : "resources/",
//     "srcURL" : "https://app2.eviteam.ru/heroes/static/app/resources/",
//     "sndURL" : "resources/sounds/",
//     "cnfURL" : "https://app2.eviteam.ru/heroes/static/conf/",
//     "scrURL" : "https://app2.eviteam.ru/heroes/static/app/scr/"
// };

const LINKS = {
    "ver" : "https://lak.eviteam.ru/conf/ver.json",
    "ldrURL" : "resources/",
    "srcURL" : "resources/",
    "sndURL" : "resources/sounds/",
    "cnfURL" : "https://lak.eviteam.ru/conf/",
    "scrURL" : "https://lak.eviteam.ru/app/scr/",
    "server" : "//api1.eviteam.ru",
    "service" : "https://api1.eviteam.ru/service",
    "port" : "443"
};

function loadLibs(){
    try {
        requirejs([
            "services",
            "googlePlayServices",
            "deviceConnector",
            "fbConnector",
            "vkConnector",
            "gpConnector",
            "Frame",
            "analytics",
            "ads",
            "pixi-sound",
            "pixi-spine",
            "sprintf",
            "pixi",
            "tween_max",
            "provider"]);
    }catch (error){
        console.log("Require load libs error: " + error);
        setTimeout(loadLibs, 333);
    }
}

function initRes(){
    requirejs.config({
        waitSeconds: 100,
        urlArgs: "v=" + getAppVersions("scr"),
        paths: {
            //Сервисы платформ
            "services" : "services",
            "googlePlayServices" : "services/googlePlayServices",
            //Коннекторы
            "deviceConnector" : "connectors/deviceConnector",
            "fbConnector" : "connectors/fbConnector",
            "vkConnector" : "connectors/vkConnector",
            "gpConnector" : "connectors/gpConnector",
            "provider": "provider",
            "ads": "ads/adsOperator",
            "analytics": "analytics/analyticsOperator",
            "Frame": "frame",
            "pixi-sound": "lib/pixi/pixi-sound",
            "pixi-spine": "lib/pixi/pixi-spine",
            "sprintf": "lib/sprintf",
            "tween_max": "lib/TweenMax",
            "pixi": "lib/pixi/pixi.min"
        },
        shim: {
            'pixi-spine': {
                deps: ['pixi'],
                exports: 'pixi-spine'
            },
            'pixi-sound': {
                deps: ['pixi'],
                exports: 'pixi-sound'
            },
            "provider" : {
                deps: [
                    "services",
                    "deviceConnector",
                    "fbConnector",
                    "vkConnector",
                    "gpConnector"
                ]
            },
            "services" : {
                deps: [
                    "googlePlayServices",
                ]
            },
            "Frame": {
                deps: [
                    "analytics",
                    "ads",
                    "provider",
                    "pixi",
                    "pixi-spine",
                    "pixi-sound",
                    "sprintf",
                    "tween_max"],
                exports: 'Frame'
            }
        }
    });
    loadLibs();
}

/**
 * Загружаем файл версии
 */
let loadVerAttempt = 3;
function loadVer() {
    try {
        let xobj = new XMLHttpRequest();
        xobj.overrideMimeType("application/json");
        xobj.open('GET', LINKS["ver"] + "?h=" + Date.now(), true);
        xobj.onreadystatechange = function () {
            if (xobj.readyState === 4) {
                if(xobj.status === 200) {
                    appVersions = JSON.parse(xobj.responseText);
                }
                //В случае отсутствия версий, игра покажет пользователю рефреш
                initRes();
            }
        };
        xobj.onerror = function () {
            initRes();
        };
        xobj.send(null);
    }catch (error) {
        console.log("Load VERSIONS error: " + error);
        loadVerAttempt--;
        /**
         * В случае ошибки, данные в lak-v и lak-s заданы не будут
         * В рамках приложения, это обработается как ошибка
         * Пытаемся загрузить три раза
         */
        loadVerAttempt !== 0 ? loadVer() : initRes();
    }
}

let appVersions = {};
function getAppVersions(key){
    return appVersions[key];
}
loadVer();