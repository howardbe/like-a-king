import { AI2 } from "../../game/bot/AI2.js";
import { TutorialBot1 } from "../../game/bot/TutorialBot1.js";
import { TutorialBot2 } from "../../game/bot/TutorialBot2.js";
import { TutorialBot3 } from "../../game/bot/TutorialBot3.js";
import { TutorialBot4 } from "../../game/bot/TutorialBot4.js";
export class AIMap {
  constructor(key, instance) {
    this.key = key;
    this.instance = instance;
    AIMap.map[key] = this;
  }
  static getBotInstance(ai2) {
    let mapItem = this.map[ai2];
    if (!mapItem) {
      throw new Error("Get AI Instance error:" + ai2);
    }
    return mapItem.instance;
  }
  static map = [];
  static AI0 = new AIMap("ai0", AI2);
  static AI2 = new AIMap("ai2", AI2);
  static TUTORIAL_1 = new AIMap("tutorial1", TutorialBot1);
  static TUTORIAL_2 = new AIMap("tutorial2", TutorialBot2);
  static TUTORIAL_3 = new AIMap("tutorial3", TutorialBot3);
  static TUTORIAL_4 = new AIMap("tutorial4", TutorialBot4);
}
