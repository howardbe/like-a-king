const GAME_KEY = "valsap.games.likeaking";
// const LINKS = {
//     "ver" : "https://app2.eviteam.ru/static/conf/ver.json",
//     "server" : "//app2.eviteam.ru/serv",
//     "service" : "https://app2.eviteam.ru/service",
//     "ldrURL" : "resources/",
//     "srcURL" : "https://app2.eviteam.ru/static/app/resources/",
//     "sndURL" : "resources/sounds/",
//     "cnfURL" : "https://app2.eviteam.ru/static/conf/",
//     "scrURL" : "https://app2.eviteam.ru/static/app/scr/",
// };
const LINKS = {
    "ver" : "https://lak.eviteam.ru/conf/ver.json",
    "server" : "//api1.eviteam.ru",
    "service" : "https://api1.eviteam.ru/service",
    "ldrURL" : "resources/",
    "srcURL" : "https://lak.eviteam.ru/app/resources/",
    "sndURL" : "resources/sounds/",
    "cnfURL" : "https://lak.eviteam.ru/conf/",
    "scrURL" : "https://lak.eviteam.ru/app/scr/",
};

let plStore = localStorage.getItem("login");
const PLATFRORMS = ["vk_mobile", "fb_mobile", "gp", "android"];
let plData =  plStore ? JSON.parse(plStore) : undefined;
if(plData && plData["key"]){
    if(PLATFRORMS.indexOf(plData["key"]) === -1){
        delete plData["key"];
    }
}

let provider = plData && plData["key"] ? plData["key"] + "_provider" : "android_provider";
function loadLibs(){
    try {
        requirejs(["Frame", "analytics", "ads", "operator", "pixi-sound", "pixi-spine", "sprintf", "pixi", "tween_max", "provider"]);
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
            "ads": "ads/adsOperator",
            "analytics": "analytics",
            "operator": "operator",
            "provider": "connectors/" + provider,
            "Frame": "../scr/Frame",
            "pixi-sound": "../lib/pixi/pixi-sound",
            "pixi-spine": "../lib/pixi/pixi-spine",
            "sprintf": "../lib/sprintf",
            "tween_max": "../lib/TweenMax",
            "pixi": "../lib/pixi/pixi.min"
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
            "Frame": {
                deps: ["analytics", "ads", "operator", "provider", "pixi", "pixi-spine", "pixi-sound", "sprintf", "tween_max"],
                exports: 'Frame'
            }
        }
    });
    loadLibs();
}

/**
 * Загружаем файл версии
 * @type {string}
 */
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
        /**
         * В случае ошибки, данные в lak-v и lak-s заданы не будут
         * В рамках приложения, это обработается как ошибка
         */
        initRes();
    }
}

let appVersions = {};
function getAppVersions(key){
    return appVersions[key];
}
loadVer();