const APP_KEY = "b1a148cd";

const AD_UNIT_REWARDED = "REWARDED";
const AD_UNIT_BANNER = "BANNER";
const AD_UNIT_INTERSTITIAL = "INTERSTITIAL";
function initAdManager(uid) {
    debugLog("AD: init...");
    IronSourceAds.init({
        appKey: APP_KEY,
        onSuccess: () => {
            debugLog("AD: init done!");
            IronSourceAds.validateIntegration({
                onSuccess : () => {
                    debugLog("AD: validation done!");
                },
                onFailure : () => {
                    debugLog("AD: validation fail!");
                }
            });
            IronSourceAds.setDynamicUserId({userId:uid});
        }
    });
}

function hasRewardedVideo(callback){
    IronSourceAds.hasRewardedVideo({
        onSuccess: function (available) {
            debugLog("AD: has rewarded video " + available);
            callback(available);
        }
    });
}

const REWARDED_AD_STATUS_REWARDED = "rewardAdDone";
const REWARDED_AD_STATUS_ENDED = "rewardAdEnded";
const REWARDED_AD_STATUS_FAILED = "rewardAdFailed";
function showRewardedVideo(placement, callback) {
    function onReceived(event){
        removeListeners();
        debugLog("AD: reward received", event.placement);
        callback(REWARDED_AD_STATUS_REWARDED, {
            label : placement["placementName"],
            amount : placement["rewardAmount"],
            placement : event.placement
        });
    }
    function onCancelled(data){
        removeListeners();
        debugLog("AD: reward closed", data);
        callback(REWARDED_AD_STATUS_ENDED);
    }
    function onFailed(details){
        removeListeners();
        debugLog("AD: displaing rewarded video error: " + details);
        callback(REWARDED_AD_STATUS_FAILED);
    }
    function removeListeners(){
        window.removeEventListener("rewardedVideoRewardReceived", onReceived);
        window.removeEventListener("rewardedVideoClosed", onCancelled);
        window.removeEventListener("rewardedVideoFailed", onFailed);
    }
    window.addEventListener("rewardedVideoRewardReceived", onReceived);
    window.addEventListener("rewardedVideoClosed", onCancelled);
    window.addEventListener("rewardedVideoFailed", onFailed);

    debugLog("AD: get rewarded video to show");
    IronSourceAds.showRewardedVideo({
        placement : placement,
        onSuccess : () => {},
        onFailure : onFailed
    });
}

function hasInterstitialVideo(callback){
    callback(false);
}

const INTERSTITIAL_AD_STATUS_COMPLETE = "interstitialAdDone";
const INTERSTITIAL_AD_STATUS_ENDED = "interstitialAdEnded";
const INTERSTITIAL_AD_STATUS_FAILED = "interstitialAdFailed";
function showInterstitialVideo(placement, callback) {
    callback(INTERSTITIAL_AD_STATUS_FAILED);
}