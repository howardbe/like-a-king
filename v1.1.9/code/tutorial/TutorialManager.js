import { TutorialScript } from "../../../code/tutorial/TutorialScript.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { TutorialConf } from "./TutorialConf.js";
import { LocationMode } from "../collections/world/locations/LocationMode.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { ExternalAnalytics } from "../com/valsap/analytics/ExternalAnalytics.js";
import { SocUserGender } from "../soc/SocUserData.js";
import { GameMode } from "../main/GameMode.js";
export class TutorialManager {
  constructor() {
    if (TutorialManager._instance) {
      throw new Error("Tutorial manager is singleton");
    }
    this.scripts = {};
    this.destroyScript = this.destroyScript.bind(this);
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new TutorialManager();
    }
    return this._instance;
  }
  async init() {
    let listItem;
    let tutorialScript;
    for (let listItemKey in TutorialConf.LIST) {
      if (ProcessManager.user.tutorial.indexOf(listItemKey) != -1) {
        listItem = TutorialConf.LIST[listItemKey];
        tutorialScript = new TutorialScript(listItem, this.destroyScript);
        this.scripts[listItemKey] = tutorialScript;
      }
    }
    if (ProcessManager.user.tutorial.indexOf(TutorialConf.TUTORIAL_1.id) != -1) {
      ExternalAnalytics.send(
        "tutor",
        {
          step: "enter",
        },
        SocUserGender.MALE,
      );
      ProcessManager.instance.prepareGame(LocationMode.TUTORIAL1, LocationMode.TUTORIAL1.id);
    } else if (ProcessManager.user.tutorial.indexOf(TutorialConf.TUTORIAL_3.id) != -1) {
      let card = ProcessManager.user.cards.getById("hb_peasant");
      if (card.lvl == 1 && card.exp) {
        await ProcessManager.setMode(GameMode.MENU_BATTLE);
        await this.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_1);
      }
    }
  }
  static async trigger(tutorial, t, unnamed) {
    return this._instance.trigger(tutorial, t, unnamed);
  }
  async trigger(tutorial, t, unnamed) {
    let script = this.scripts[tutorial.id];
    if (script) {
      ExternalAnalytics.send(
        "tutor",
        {
          step: t,
        },
        SocUserGender.MALE,
      );
      await script.play(t, unnamed).catch((error) => {
        Logger.warn("Error trigger script:", tutorial.id, t, error);
      });
    }
  }
  reset(id) {
    let script = this.scripts[id];
    if (script) {
      script.reset();
    }
  }
  hide() {
    let script;
    for (let scriptKey in this.scripts) {
      script = this.scripts[scriptKey];
      script.hide();
    }
  }
  destroyScript(tutorial) {
    let script = this.scripts[tutorial.id];
    if (script) {
      ProcessManager.user.removeTutorial(tutorial.id);
      delete this.scripts[tutorial.id];
    }
  }
}
