import { CardType } from "../../../collections/world/cards/CardType.js";
import { GameItemState } from "../../../game/scene/items/GameItemState.js";
import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { TutorialSelector } from "../../assets/TutorialSelector.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SceneEvent } from "../../../game/events/SceneEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Point = PIXI.Point;
export class TutorialStep4_11 extends TutorialStep {
  constructor(data) {
    super(data, false);
    this.makeText(Locale.getByKey(LocaleMap.T_4_11));
    this.container.interactive = false;
    this.cursor = new TutorialCursor(this.container);
    this.selector = new TutorialSelector(this.container);
  }
  async show() {
    await super.show();
    let userItem3;
    let userItem;
    let userItem2;
    let game = ProcessManager.game;
    let userItems = game.scene.getUserItems(ProcessManager.user.uid);
    for (let userItemKey in userItems) {
      userItem = userItems[userItemKey];
      if (
        (userItem.structure.cardType.equals(CardType.MELEE) || userItem.structure.cardType.equals(CardType.RANGE)) &&
        userItem.state.equals(GameItemState.BASE)
      ) {
        userItem3 = userItem;
        break;
      }
    }
    userItems = game.scene.getOpponentItems(ProcessManager.user.uid);
    for (let userItemKey2 in userItems) {
      userItem = userItems[userItemKey2];
      if (userItem.structure.cardType.equals(CardType.CASTLE)) {
        userItem2 = userItem;
        break;
      }
    }
    if (!userItem2 || !userItem3) {
      await this.hide();
      return;
    }
    let h = userItem2.toGlobal(new Point());
    h = this.container.toLocal(h);
    let u = game.scene.container.toGlobal(new Point(userItem3.guide.cartX, userItem3.guide.cartY));
    u = this.container.toLocal(u);
    this.selector.showLoop(h);
    this.cursor.showMove(u, h);
    ProcessManager.game.addListener(SceneEvent.WAY_ADDED, this.hide, this);
  }
  async hide() {
    await super.hide();
    ProcessManager.game.removeListener(SceneEvent.WAY_ADDED, this.hide, this);
    this.cursor.hide();
    this.selector.hide();
  }
  async hideComplete() {
    this.cursor.destroy();
    this.selector.destroy();
    return super.hideComplete();
  }
}
