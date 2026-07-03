let inviteFriendsIds = [];
let allFriendsIds = [];
let inGameIds = [];

/**
 * Инициализация
 * -Проверяем пермишены пользователя
 * -Забираем инфу по пользователю
 */
let initCallback;
let initData;
const PERMISSIONS = [];
function connectPlatform(callback) {
    platform = "fb_mobile";
    initCallback = callback;
    //Отмена загрузки с использованием этой сети
    function cancel(){
        localStorage.setItem("login", "{}");
        location.reload();
        debugLog("FB login platform canceled!");
    }
    //Все данные для инициализации получены
    function getMe(data) {
        uid = data["userID"];
        facebookConnectPlugin.api("me/?fields=id,first_name,last_name,gender,picture", PERMISSIONS,
            function onSuccess (result) {
                debugLog("FB init platform done:", result);
                saveUser(result);
                callback({
                    "uid": uid,
                    "platform": platform,
                    "localNotify" : true,
                    "notifyAble" : notifyAvailable,
                    "notifyUID" : notifyUID,
                    "appPage" : "market://details?id=valsap.games.likeaking"
                });
            }, function onError () {
                callback();
            }
        );
    }
    function login(){
        facebookConnectPlugin.login(PERMISSIONS, (data) => {
            debugLog("FB login result", data);
            if(data["status"] === "connected"){
                getMe(data["authResponse"]);
            }else{
                cancel();
            }
        }, cancel);
    }
    //Чекаем статус логина
    facebookConnectPlugin.getLoginStatus((data) => {
        if(data["status"] === "connected"){
            debugLog("FB already connected!");
            getMe(data["authResponse"]);
        }else{
            login();
        }
    }, () => {
        callback();
    });
}

function logout(data, callback){
    facebookConnectPlugin.logout(callback, callback);
}

/**
 * Запоминаем юзера
 * @param data
 */
function saveUser(data){
    let result = {};
    result["uid"] = data["id"];
    result["fName"] = data["first_name"];
    result["lName"] = data["last_name"];
    result["img"] = data["picture"]["data"]["url"];
    result["imgBig"] = data["picture"]["data"]["url"];
    result["imgSmall"] = data["picture"]["data"]["url"];
    result["link"] = "";
    result["age"] = 0;
    result["birth"] = 0;
    result["gender"] = data["gender"] !== "female" ? "M" : "F";
    result["currency"] = currency;
    usersData[result["uid"]] = result;
    return result;
}

function getLanguage(){
    return document.documentElement.lang;
}

/**
 * Запрашиваем список друзей
 */
function getFriendsID(callback) {
    function loadAllFriends() {
        debugLog("Load in game friends data");
        let offset = 0;
        let limit = 25;
        function loadQueue() {
            debugLog("Load friends queue");
            facebookConnectPlugin.api(
                "/me/friends?fields=first_name,last_name,picture&limit=" + limit + "&offset=" + offset, PERMISSIONS,
                (response) => {
                    debugLog("Friends response " + offset + ", " + limit);
                    for (let iterator = 0; iterator < response["data"].length; iterator++){
                        let resultUserProfile = {};
                        resultUserProfile["uid"] = response["data"][iterator]["id"];
                        resultUserProfile["fName"] = response["data"][iterator]["first_name"];
                        resultUserProfile["lName"] = response["data"][iterator]["last_name"];
                        resultUserProfile["img"] = response["data"][iterator]["picture"]["data"]["url"];
                        resultUserProfile["imgBig"] = response["data"][iterator]["picture"]["data"]["url"];
                        resultUserProfile["imgSmall"] = response["data"][iterator]["picture"]["data"]["url"];
                        resultUserProfile["link"] = "";
                        resultUserProfile["age"] = 0;
                        resultUserProfile["birth"] = 0;
                        resultUserProfile["gender"] = "M";
                        usersData[resultUserProfile["uid"]] = resultUserProfile;
                        inviteFriendsIds.push(resultUserProfile["uid"]);
                        allFriendsIds.push(resultUserProfile["uid"]);
                        inGameIds.push(resultUserProfile["uid"]);
                    }
                    if (response.data.length === limit) {
                        debugLog("FB load more friends...");
                        offset += limit;
                        loadQueue();
                    } else {
                        debugLog("FB result load friends", allFriendsIds);
                        callback(allFriendsIds);
                    }
                },
                (error) => {
                    debugLog("FB error get friends:", error);
                    callback(allFriendsIds);
                }
            );
        }
        loadQueue();
    }
    loadAllFriends();
}

function getFriendsInAppID(callback) {
    debugLog("FB get friends in app ids");
    callback(inGameIds);
}

/**
 * Запрашиваем подробную инфу по пользователям
 * @param ids
 * @param callback
 */
function getUsersInfo(ids, callback) {
    let result = {};
    for(let id of ids){
        if(usersData[id] != null){
            result[id] = usersData[id];
        }
    }
    callback(result);
}

function getOwnerGroups() {
}

/**
 * Возвращает подпись для аутенфикации клиента на стороне сервера
 * @param data
 * @param callback
 * @returns {*}
 */
function getAuthData(data, callback) {
    facebookConnectPlugin.getAccessToken(callback);
}
