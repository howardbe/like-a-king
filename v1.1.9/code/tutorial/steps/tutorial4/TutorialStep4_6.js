import { TutorialStep } from "../TutorialStep.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { GameItemState } from "../../../game/scene/items/GameItemState.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
export class TutorialStep4_6 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter(0);
    this.makeText(Locale.getByKey(LocaleMap.T_4_6), 300);
  }
  async show() {
    await super.show();
  }
  checkNext() {
    if (!this.target) {
      let opponentItems = ProcessManager.game.scene.getOpponentItems(ProcessManager.user.uid);
      for (let opponentItem of opponentItems) {
        if (opponentItem.structure.cardType.equals(CardType.MELEE)) {
          this.target = opponentItem;
          break;
        }
      }
    }
    if (!this.item) {
      let userItems = ProcessManager.game.scene.getUserItemsByType(ProcessManager.user.uid, CardType.RANGE);
      if (userItems.length) {
        this.item = userItems[0];
      }
    }
    if (this.target && this.item && this.item.state.equals(GameItemState.BASE)) {
      this.hide().catch((error) => {
        Logger.warn("Tutorial step 4_6 error", error);
      });
    } else {
      this.timer = setTimeout(this.checkNext.bind(this), 200);
    }
  }
  async showComplete() {
    await super.showComplete();
    this.checkNext();
  }
  async hide() {
    clearTimeout(this.timer);
    await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_7, {
      tile: this.item.guide,
      target: this.target,
    });
    await super.hide();
  }
  async hideComplete() {
    return super.hideComplete();
  }
}
