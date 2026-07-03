//Активный сервисы
let platformServices = device.platform === "Android" ? new GooglePlayServices() : null;

function isActiveServices() {
    return platformServices !== null;
}

function connectServices(callback){
    platformServices.connect(callback);
}

function disconnectServices(callback){
    platformServices.disconnect(callback);
}

function unlockAchievement(id, callback){
    platformServices.unlockAchievement(id, callback);
}

function incrementAchievement(id, count, callback){
    platformServices.incrementAchievement(id, count, callback);
}

function showAchievements(callback) {
    platformServices.showAchievements(callback);
}

function submitScore(score, leaderBoardId, callback) {
    platformServices.submitScore(score, leaderBoardId, callback);
}

function getScore(leaderBoardId, callback){
    platformServices.getScore(leaderBoardId, callback);
}

function showLeaderBoard(leaderBoardId, callback){
    platformServices.showLeaderBoard(leaderBoardId, callback);
}