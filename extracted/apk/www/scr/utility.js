/**
 * Прячет навигацию в режиме фулскрина
 */
function onFullscreen(){
    try {
        window["StatusBar"].hide();
        NavigationBar.hide();
    }catch(e){
        debugLog("Error get fullscreen");
    }
}

/**
 * Работа с буфером
 * @param text
 */
function clipboardCopy(text){
    cordova.plugins.clipboard.copy(text);
}

/**
 * Возвращает локализацию пользователя
 * @returns {string}
 */
function getLanguage(){
    try{
        return window.navigator.language.split("-")[0];
    }catch (e) {
        debugLog("Error getting user language", e);
    }
    return "en";
}

/**
 * Логирование в дебаге
 * @param value
 */
function debugLog(...value) {
    // console.log("Provider: ", value);
}

/**
 * Проверка версии вебвью клиента.
 * Если вообще используется вебвью, то нужно проверить, достаточной ли версии. Если
 * не используется, то просим пользователя обновить его вебвью.
 *
 * Дело в том, что многие китайцы не сертифицированы гуглом на совместимость андроид.
 * На них, большая вероятность, работает всё через одно место.
 * До 7 версии андроида, наши аппки запускаются в Android WebView, если андроид 7+, то запускается в хроме.
 * То есть, если какие-то проблемы на версиях 7+, нужно обновлять хром, если до 7, нужно устанавливать и обновлять
 * Android WebView (он предустанавливается на сертифицированных устройствах).
 * Я добавил проверку на то, установлен ли вебвью, чтобы не крашить аппку а предлагать пользователю
 * обновить его ПО. Но если это мейзу или другой не сертифицированный девайс,
 * то он вероятно не просрется и система просто проигнорирует установленный WebView
 * (мой мейзу например пытается всё запускать в Dev билде каком-то своём).
 * Поэтому, единственный вариант - делать проверку и обновлять WebView на девайсах
 * (хорошо отрабатывает cordova-plugin-webview-checker), но если всё же не работает на девайсе - добавлять его
 * в список исключенных устройств.
 */
var WEB_VIEW_LINK = "market://details?id=com.google.android.webview";
var WEB_VIEW_DESC_INSTALL = {
    "ru" : "Для работы данной программы требуется обновить Google WebView на вашем устройстве.",
    "en" : "This program requires Google WebView update on your device.",
    "fr" : "Ce programme nécessite la mise à jour Google WebView sur votre appareil.",
    "de" : "Für dieses Programm ist ein Google WebView-Update auf Ihrem Gerät erforderlich.",
    "es" : "Este programa requiere la actualización de Google WebView en su dispositivo.",
    "it" : "Questo programma richiede l'aggiornamento di Google WebView sul tuo dispositivo.",
    "jp" : "このプログラムでは、デバイスでGoogle WebViewを更新する必要があります。",
    "ko" : "이 프로그램을 사용하려면 기기에서 Google WebView를 업데이트해야합니다."
};
var WEB_VIEW_DESC_WARN = {
    "ru" : "Ваше устройство требует настройки WebView. Рекомендуем использовать Google WebView для стабильной работы приложений.",
    "en" : "Your device requires WebView setup. We recommend using Google WebView for stable applications work.",
    "fr" : "Votre appareil nécessite une configuration WebView. Nous vous recommandons d'utiliser Google WebView pour que les applications stables fonctionnent.",
    "de" : "Ihr Gerät erfordert das WebView-Setup. Wir empfehlen die Verwendung von Google WebView für stabile Anwendungen.",
    "es" : "Su dispositivo requiere la configuración de WebView. Recomendamos usar Google WebView para el trabajo estable de las aplicaciones.",
    "it" : "Il dispositivo richiede la configurazione di WebView. Ti consigliamo di utilizzare Google WebView per un funzionamento stabile delle applicazioni.",
    "jp" : "デバイスにはWebViewのセットアップが必要です。安定したアプリケーションの作業には、Google WebViewを使用することをお勧めします。",
    "ko" : "장치에는 WebView 설정이 필요합니다. 안정적인 애플리케이션 작업을 위해 Google WebView를 사용하는 것이 좋습니다."
};
var UTILITY_DEF_LANG = "en";
//Показываем сообщение пользователю
function getWebViewInstall(mes, link){
    var lang = UTILITY_DEF_LANG;
    try{
        lang = window.navigator.language.split("-")[0];
    }catch (e) {
    }
    var desc = mes[lang] ? mes[lang] : mes[UTILITY_DEF_LANG];
    alert(desc);
    if(link) {
        window.location.href = WEB_VIEW_LINK;
    }
}
var MIN_VERSION = 300000000;
var systemVer;
var currentVer;
//Проверяем, какая версия на устройстве установлена
function checkSystemWebView() {
    try {
        plugins.webViewChecker.getAndroidWebViewPackageInfo()
            .then(function (packageInfo) {
                systemVer = packageInfo ? packageInfo["versionCode"] : 0;
                checkCurrentWebView();
            })
            .catch(function () {
                checkCurrentWebView();
            });
    }catch(e){
    }
}
//Проверяем на какой версии запускается
function checkCurrentWebView() {
    try {
        plugins.webViewChecker.getCurrentWebViewPackageInfo()
            .then(function (packageInfo) {
                currentVer = packageInfo ? packageInfo["versionCode"] : 0;
                if(currentVer >= MIN_VERSION){
                    //Впускаем в игру
                }else if (currentVer < MIN_VERSION && systemVer < MIN_VERSION) {
                    getWebViewInstall(WEB_VIEW_DESC_INSTALL, WEB_VIEW_LINK);
                }else  if (currentVer < MIN_VERSION) {
                    getWebViewInstall(WEB_VIEW_DESC_WARN);
                }
            })
            .catch(function () {
                getWebViewInstall(WEB_VIEW_DESC_WARN);
            });
    }catch(e){
    }
}
//Проверяем, запущена ли игра через вебвью
function checkWebViewEnabled() {
    try {
        plugins.webViewChecker.isAndroidWebViewEnabled()
            .then(function (enabled) {
                //Для версий старше Android 7
                if (enabled) {
                    checkSystemWebView();
                }
            })
            .catch(function (error) {
            });
    }catch(reason){
    }
}
document.addEventListener("deviceready", checkWebViewEnabled, false);