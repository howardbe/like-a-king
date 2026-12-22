import { LocalStorage } from "../com/valsap/utils/LocalStorage.js";
import { ProcessManager } from "./ProcessManager.js";
import { SocProvider } from "../com/valsap/soc/SocProvider.js";
import { Logger } from "../com/valsap/utils/Logger.js";
export class SavesManager {
  constructor() {
    if (SavesManager.instance) {
      throw new Error("SavesManager is singleton");
    }
  }
  static async load() {
    let userSaves;
    if (SocProvider.isSecure()) {
      userSaves = await SocProvider.getUserSaves();
    }
    userSaves ||= LocalStorage.get(SavesManager.LOCAL_USER_DATA_KEY, false);
    return userSaves;
  }
  savePart() {
    let data = ProcessManager.user.getData();
    LocalStorage.add(SavesManager.LOCAL_USER_DATA_KEY, ProcessManager.user.getData(), false);
    if (SocProvider.isSecure()) {
      SocProvider.addUserSaves(data)
        .then((e) => Logger.log("Game saving result:", e))
        .catch((error) => Logger.warn("Error save game stats:", error));
    }
  }
  save() {
    clearTimeout(this.timer);
    this.timer = setTimeout(this.savePart.bind(this), SavesManager.DELAY);
  }
  static save() {
    this.instance.save();
  }
  static LOCAL_USER_DATA_KEY = "local_user_data";
  static instance = new SavesManager();
  static DELAY = 300;
}
