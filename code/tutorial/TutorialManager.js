import { TutorialScript } from "./TutorialScript.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { TutorialConf } from "./TutorialConf.js";
import { LocationMode } from "../collections/world/locations/LocationMode.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { AppMode } from "../main/AppMode.js";
import { Collections } from "../collections/Collections.js";
import { CampaignsCollection } from "../collections/campaigns/CampaignsCollection.js";
export class TutorialManager {
  constructor() {
    if (TutorialManager._instance) {
      throw new Error("Tutorial manager is singleton");
    }
    this.scripts = {};
    this.destroyScript = this.destroyScript.bind(this);
  }
  static get instance() {
    this._instance ||= new TutorialManager();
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
    if (ProcessManager.user.isTutorialAvailable(TutorialConf.TUTORIAL_1.id)) {
      let campaign = Collections.campaigns.getById(CampaignsCollection.TUTORIAL_CAMPAIGN);
      await ProcessManager.instance.prepareScenary(
        campaign.getLevel(CampaignsCollection.TUTORIAL_1),
        LocationMode.TUTORIAL,
      );
    } else if (ProcessManager.user.isTutorialAvailable(TutorialConf.TUTORIAL_3.id)) {
      let card = ProcessManager.user.cards.getById("hb_peasant");
      if (card.lvl == 1 && card.exp) {
        await ProcessManager.setMode(AppMode.MENU_BATTLE);
        await this.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_1).catch((error) => {
          Logger.warn("Init by first tutorial level error:", error);
        });
      }
    }
  }
  static async trigger(tutorial, t2, i) {
    return this.instance.trigger(tutorial, t2, i);
  }
  async trigger(tutorial, t2, i) {
    let script = this.scripts[tutorial.id];
    if (script) {
      await script.play(t2, i).catch((error) => {
        Logger.warn("Error trigger script:", tutorial.id, t2, error);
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
    if (this.scripts[tutorial.id]) {
      ProcessManager.user.removeTutorial(tutorial.id);
      delete this.scripts[tutorial.id];
    }
  }
}
