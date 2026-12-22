import { TutorialStep } from "../TutorialStep.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { SceneEvent } from "../../../game/events/SceneEvent.js";
import { TutorialSelector } from "../../assets/TutorialSelector.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
export class TutorialStep1_9 extends TutorialStep {
  constructor(data) {
    super(data, false);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.T_1_9), Fonts.TUTORIAL_MESSAGE);
    bitmapText.maxWidth = 1500;
    bitmapText.anchor = 0.5;
    bitmapText.y = -300;
    this.container.addChild(bitmapText);
    this.container.interactive = false;
    this.cursor = new TutorialCursor(this.container);
    this.selector = new TutorialSelector(this.container);
  }
  async show() {
    await super.show();
    let userItem22;
    let game = ProcessManager.game;
    let userItems = game.scene.getUserItemsByType(ProcessManager.user.uid, CardType.MELEE);
    let userItem = userItems[0];
    if (game.waysManager.getWayByKey(userItem.getOwnerUID(), userItem.guide.key)) {
      await this.hide();
      return;
    }
    userItems = game.scene.getOpponentItems(ProcessManager.user.uid);
    for (let userItem2 of userItems) {
      if (userItem2.structure.cardType.equals(CardType.CASTLE)) {
        userItem22 = userItem2;
        break;
      }
    }
    if (!userItem22) {
      await this.hide();
      return;
    }
    let l = userItem22.toGlobal(new Point());
    l = this.container.toLocal(l);
    let c = game.scene.container.toGlobal(new Point(userItem.x, userItem.y));
    c = this.container.toLocal(c);
    this.selector.showLoop(l);
    this.cursor.showMove(c, l);
    ProcessManager.game.addListener(SceneEvent.WAY_ADDED, this.hide, this);
  }
  async hide() {
    await super.hide();
    ProcessManager.game.removeListener(SceneEvent.WAY_ADDED, this.hide, this);
    this.cursor.hide();
    this.selector.hide();
  }
  async hideComplete() {
    ProcessManager.game.removeListener(SceneEvent.WAY_ADDED, this.hide, this);
    this.cursor.destroy();
    this.selector.destroy();
    return super.hideComplete();
  }
}
