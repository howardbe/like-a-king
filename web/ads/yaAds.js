function initAdManager() {
    debugLog("AD: init...");
}

function hasRewardedVideo(callback){
    callback(true);
}

const REWARDED_AD_STATUS_REWARDED = "rewardAdDone";
const REWARDED_AD_STATUS_ENDED = "rewardAdEnded";
const REWARDED_AD_STATUS_FAILED = "rewardAdFailed";
function showRewardedVideo(placement, callback) {
    debugLog("AD: show rewarded ad...");
    let status = REWARDED_AD_STATUS_ENDED;
    yandexSDK.adv.showRewardedVideo({
        callbacks: {
            onOpen: () => {
                debugLog('AD: video ad open.');
            },
            onRewarded: () => {
                debugLog('AD: rewarded!');
                status = REWARDED_AD_STATUS_REWARDED;
            },
            onClose: () => {
                debugLog('AD: video ad closed.');
                callback(status);
            },
            onError: (e) => {
                debugLog('AD: error while open video ad:', e);
                status = REWARDED_AD_STATUS_FAILED;
            }
        }
    })
}

function hasInterstitialVideo(callback){
    callback(true);
}

const INTERSTITIAL_AD_STATUS_ENDED = "interstitialAdEnded";
const INTERSTITIAL_AD_STATUS_FAILED = "interstitialAdFailed";
function showInterstitialVideo(placement, callback) {
    let status = INTERSTITIAL_AD_STATUS_ENDED;
    yandexSDK.adv.showFullscreenAdv({
        callbacks: {
            onClose: function(wasShown) {
                // some action after close
                callback(status);
            },
            onError: function(error) {
                // some action on error
                status = INTERSTITIAL_AD_STATUS_FAILED;
            }
        }
    })
}