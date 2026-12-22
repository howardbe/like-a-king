const APP_ID = 6979590;
const GROUP_ID = 51013580;
const PERMISSIONS = ["friends", "photos", "groups"];
const PERMISSIONS_CODE = "327686";
let authData;

/**
 * Запоминаем юзера
 * @param data
 */
function saveUser(data){
    let result = {};
    result["uid"] = data["id"];
    result["fName"] = data["first_name"];
    result["lName"] = data["last_name"];
    result["img"] = data["photo_100"];
    result["imgBig"] = data["photo_200"];
    result["imgSmall"] = data["photo_50"];
    result["link"] = "";
    result["age"] = 0;
    result["birth"] = 0;
    result["gender"] = data["sex"] !== 1 ? "M" : "F";
    result["currency"] = currency;
    usersData[result["uid"]] = result;
    return result;
}

/**
 * Инициализация
 */
function connectPlatform(callback) {
    debugLog("Init VK platform...");
    platform = "vk_mobile";
    //Отмена загрузки с использованием этой сети
    function cancel(){
        debugLog("VK login platform canceled!");
        localStorage.setItem("login", "{}");
        location.reload();
    }
    function loginComplete(data) {
        debugLog("Login complete!");
        authData = JSON.parse(data);
        saveLogin();
        uid = authData["user"][0]["id"];
        callback({
            "uid": uid,
            "platform": platform,
            "resLink" : "resources/",
            "communityID" : GROUP_ID,
            "communityURL" : "https://vk.com/lakcommunity",
            "localNotify" : true,
            "notifyAble" : notifyAvailable,
            "notifyUID" : notifyUID,
            "appPage" : "market://details?id=valsap.games.likeaking"
        });
    }
    function checkSaved(){
        let savedAuth = getLogin();
        if(savedAuth){
            debugLog("Login with saved data!");
            SocialVk.callApiMethod('account.getAppPermissions', {},
                (result) => {
                    debugLog("Permissions result:" + result);
                    if(PERMISSIONS_CODE === result){
                        loginComplete(savedAuth);
                    }else{
                        login();
                    }
                },
                (result) => {
                    debugLog("Permissions get error:" + result);
                    login();
                }
            );
        }else{
            login();
        }
    }
    function login(){
        SocialVk.login(PERMISSIONS, loginComplete, cancel);
    }
    SocialVk.init(APP_ID, checkSaved, () => {
        callback();
    });
}

function logout(data, callback){
    debugLog("VK logout...");
    clearLogin();
    SocialVk.logout(callback, callback);
}

/**
 * Логин запоминаем для исключения повторного нажатия кнопки логина
 */
const LOGIN_STORE_KEY = "vk_login_data";
function saveLogin() {
    debugLog("Save login data...");
    localStorage.setItem(LOGIN_STORE_KEY, JSON.stringify(authData));
}

function clearLogin() {
    debugLog("Clear login data...");
    localStorage.setItem(LOGIN_STORE_KEY, undefined);
}

function getLogin() {
    debugLog("Get login data...");
    return localStorage.getItem(LOGIN_STORE_KEY);
}

function getLanguage(){
    return document.documentElement.lang;
}

/**
 * Запрашиваем список друзей
 */
function getFriendsID(callback) {
    debugLog("Get friends ids...");
    SocialVk.callApiMethod("friends.get", {},
        (result) => {
            let users = JSON.parse(result);
            debugLog("Get friends ids done:", users["count"]);
            callback(users["items"]);
        },
        (result) => {
            debugLog("Get friends ids error:", result);
            callback([]);
        }
    );
}

function getFriendsInAppID(callback) {
    debugLog("Get friends in app ids...");
    SocialVk.callApiMethod("friends.getAppUsers", {},
        (result) => {
            let users = JSON.parse(result);
            debugLog("Get friends in app ids done:", users);
            callback(users);
        },
        (result) => {
            debugLog("Get friends in app ids error:", result);
            callback([]);
        }
    );
}

/**
 * Запрашиваем подробную инфу по пользователям
 * @param ids
 * @param callback
 */
function getUsersInfo(ids, callback) {
    debugLog("Get users info...");
    let requestIDs = ids.toString();
    SocialVk.callApiMethod("users.get", {
        user_ids: requestIDs,
        fields: "first_name,last_name,sex,photo_50,photo_100,photo_200",
        https : 1
    }, (response) => {
        if (!response) {
            setTimeout(getUsersInfo, 500, ids, callback);
            return;
        }
        response = JSON.parse(response);
        //success
        let result = {};
        //Парсим данные в общую структуру
        for (let iterator = 0; iterator < response.length; iterator++) {
            let user = response[iterator];
            if(user === "deleted" || user === "banned"){
                continue;
            }
            result[user["id"]] = saveUser(user);
        }
        callback(result);
    },
    (result) => {
        debugLog("Get user info error:", result);
        callback({});
    });
}

function getOwnerGroups(callback) {
    SocialVk.callApiMethod("groups.isMember", {group_id: GROUP_ID.toString(), user_id:uid},
        (member) => {
            callback(member === "1" || member === 1 ? [GROUP_ID] : []);
        },
        (result) => {
            debugLog("Get user groups error:", result);
            callback([]);
        });
}

/**
 * Возвращает подпись для аутенфикации клиента на стороне сервера
 * @param data
 * @param callback
 * @returns {*}
 */
function getAuthData(data, callback) {
    callback(authData["token"]);
}