import { ProcessManager } from "./ProcessManager.js";
import { SocProvider } from "../com/valsap/soc/SocProvider.js";
export class Analytics {
  static happyTime(e) {
    if (SocProvider.platform.key == "poki") {
      SocProvider.callAnalytics("happy_time", {
        value: e,
        level: ProcessManager.user.level,
      });
    }
  }
  static startGame() {
    SocProvider.callAnalytics("start_game", {
      level: ProcessManager.user.level,
    });
  }
  static endGame() {
    SocProvider.callAnalytics("end_game", {
      level: ProcessManager.user.level,
    });
  }
  static trackAdComplete(e, t, a) {
    SocProvider.callAnalytics("ad_complete", {
      placement: e,
      type: a,
      result: t ? 1 : 0,
      level: ProcessManager.user.level,
    });
  }
  static trackAdStart(e, t) {
    SocProvider.callAnalytics("ad_start", {
      placement: e,
      type: t,
      level: ProcessManager.user.level,
    });
  }
  static trackLoading(e) {
    SocProvider.callAnalytics("technical", {
      step_name: e,
    });
  }
  static trackTutorial(id) {
    SocProvider.callAnalytics("tutorial", {
      step_name: id,
    });
  }
}
