const GAME_KEY = "valsap.games.likeaking";
// const LINKS = {
//     "ver" : "https://app2.eviteam.ru/static/conf/ver.json",
//     "server" : "app2.eviteam.ru/serv",
//     "service" : "https://app2.eviteam.ru/service",
//     "config" : "https://app2.eviteam.ru/static/conf/"
// };
const LINKS = {
    "ver" : "https://lak.eviteam.ru/conf/ver.json",
    "server" : "//api1.eviteam.ru",
    "service" : "https://api1.eviteam.ru/service",
    "config" : "https://lak.eviteam.ru/conf/"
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
        require([
            "Main",
            "pixi-sound",
            "pixi-spine",
            "sprintf",
            "pixi",
            "tween_max",
            "operator",
            "provider"
        ]);
    }catch (error){
        console.log("Require load libs error: " + error);
        setTimeout(loadLibs, 333);
    }
}

function initRes(){
    requirejs.config({
        waitSeconds: 100,
        urlArgs: "v=" + window["lak-s"],
        paths: {
            "operator": "operator",
            "provider": "connectors/" + provider,
            "Main": "../scr/Main",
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
            "Main": {
                deps: ["operator", "provider", "pixi", "pixi-spine", "pixi-sound", "sprintf", "tween_max"],
                exports: 'Main'
            }
        }
    });
    loadLibs();
}

function loadVer() {
    try {
        let xobj = new XMLHttpRequest();
        xobj.overrideMimeType("application/json");
        xobj.open('GET', LINKS["ver"] + "?h=" + Date.now(), true);
        xobj.onreadystatechange = function () {
            if(xobj.readyState === 4){
                if (xobj.status === 200) {
                    let data = JSON.parse(xobj.responseText);
                    window["lak-v"] = data["v"];
                    window["lak-s"] = data["s"];
                    window["lak-android-version"] = data["android"];
                }
                initRes();
            }
        };
        xobj.onerror = function () {
            initRes();
        };
        xobj.send(null);
    }catch (error) {
        console.log("Load VERSIONS error: " + error);
        initRes();
    }
}
loadVer();