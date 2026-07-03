class GooglePlayServices {
    connect(callback) {
        function cancel(){
            debugLog("GP login platform canceled!");
            callback();
        }
        //Запрашиваем данные по пользователю
        function getUser(){
            cordova.plugins.playGamesServices.showPlayer(function (data) {
                callback({
                    id : data["playerId"],
                    name : data["displayName"],
                    title : data["title"],
                    iconSmall : data["iconImageUrl"],
                    iconLarge : data["hiResIconImageUrl"]
                });
            });
        }
        function auth(){
            cordova.plugins.playGamesServices.auth(
                () => {
                    getUser();
                },
                () => {
                    //Тут отправляем в калбек пустые значения, чтобы показать на загрузке просьбу ребутнуть игру
                    cancel();
                });
        }
        function checkSign() {
            cordova.plugins.playGamesServices.isSignedIn(
                (response) => {
                    if (!response["isSignedIn"]) {
                        auth();
                    } else {
                        getUser();
                    }
                },
                () => {
                    cancel();
                });
        }
        checkSign();
    }

    disconnect(callback){
        debugLog("GP logout...");
        cordova.plugins.playGamesServices.signOut(callback);
    }

    unlockAchievement(id, callback){
        debugLog("GP unlock achievement:", id);
        cordova.plugins.playGamesServices.unlockAchievementNow({
            achievementId : id
        }, function () {
            callback(true);
        }, function() {
            callback(false);
        });
    }

    incrementAchievement(id, count, callback){
        debugLog("GP increment achievement:", id);
        cordova.plugins.playGamesServices.unlockAchievementNow({
            achievementId : id,
            numSteps : count
        }, function () {
            callback(true);
        }, function() {
            callback(false);
        });
    }

    showAchievements(callback) {
        debugLog("GP show achievements");
        cordova.plugins.playGamesServices.showAchievements(function () {
            callback(true);
        }, function() {
            callback(false);
        });
    }

    submitScore(score, leaderBoardId, callback) {
        debugLog("GP set score");
        cordova.plugins.playGamesServices.submitScore({
            score: score,
            leaderboardId: leaderBoardId
        }, function () {
            callback(true);
        }, function() {
            callback(false);
        });
    }

    getScore(leaderBoardId, callback){
        debugLog("GP get score");
        cordova.plugins.playGamesServices.getPlayerScore({
            leaderboardId: leaderBoardId
        }, result => {
            callback({
                score : result["playerScore"]
            });
        }, function() {
            callback(null);
        });
    }

    showLeaderBoard(leaderBoardId, callback){
        debugLog("GP show leaderboard");
        cordova.plugins.playGamesServices.showLeaderboard({
            leaderboardId: leaderBoardId
        }, function () {
            callback(true);
        }, function() {
            callback(false);
        });
    }
}