import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { TutorialSelector } from "../../assets/TutorialSelector.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Point = PIXI.Point;
export class TutorialStep4_8 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter(0);
    this.collider = new Sprite(Texture.fromImage("tutorShelter.png"));
    this.collider.width = 300;
    this.collider.height = 300;
    this.collider.alpha = 0;
    this.collider.interactive = true;
    this.container.addChild(this.collider);
    this.makeText(Locale.getByKey(LocaleMap.T_4_8));
    this.cursor = new TutorialCursor(this.container);
    this.selector = new TutorialSelector(this.container);
  }
  async show() {
    await super.show();
    let game = ProcessManager.game;
    let userItems = game.scene.getUserItemsByType(ProcessManager.user.uid, CardType.RANGE);
    if (!userItems.length) {
      await this.hide();
      return;
    }
    let userItem = userItems[0];
    let way = game.waysManager.getWayByKey(ProcessManager.user.uid, userItem.guide.key);
    if (!way) {
      await this.hide();
      return;
    }
    let tile;
    let list = game.scene.grid.get8Neighbors(userItem.guide.x, userItem.guide.y);
    for (let e of list) {
      if (
        game.scene.isBuildAvailableOnPoint(ProcessManager.user.uid, e) &&
        way.indexOf(e) == -1 &&
        (!tile || tile.x < e.x)
      ) {
        tile = e;
      }
    }
    if (!tile) {
      await this.hide();
      return;
    }
    this.tile = tile;
    let point = game.scene.container.toGlobal(new Point(this.tile.cartX, this.tile.cartY));
    point = this.container.toLocal(point);
    this.selector.showLoop(point);
    this.cursor.showClickBottom(new Point(point.x, point.y + 50));
    this.collider.position.set(-this.collider.width / 2 + point.x, -this.collider.height / 2 + point.y);
    ProcessManager.game.controlsManager.deactivate();
  }
  async showComplete() {
    await super.showComplete();
    this.collider.addListener("pointertap", this.hide, this);
  }
  async hide() {
    await super.hide();
    this.selector.hide();
    this.cursor.hide();
    this.collider.removeListener("pointertap", this.hide, this);
    if (!this.isGloballyHided) {
      if (this.tile) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_9, {
          tile: this.tile,
        });
      } else {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_10);
      }
    }
  }
  async hideComplete() {
    this.collider.removeListener("pointertap", this.hide, this);
    this.cursor.destroy();
    return super.hideComplete();
  }
}
