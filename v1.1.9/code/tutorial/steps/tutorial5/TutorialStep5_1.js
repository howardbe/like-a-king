import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { PopupsManager } from "../../../gui/popups/PopupsManager.js";
import { ChestPopup } from "../../../gui/popups/templates/lootbox/ChestPopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Point = PIXI.Point;
export class TutorialStep5_1 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.collider = new Sprite(Texture.fromImage("tutorShelter.png"));
    this.collider.width = 350;
    this.collider.height = 350;
    this.collider.alpha = 0;
    this.collider.interactive = true;
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_5_1), 0, 250, 1000);
    this.cursor = new TutorialCursor(this.container);
  }
  async onTap() {
    await this.hide();
    PopupsManager.addPopup(ChestPopup, PopupMode.QUEUE_PUSH, {
      userLootItem: this.loot,
      structure: this.loot.box,
      box: this.data.box,
    });
  }
  async show() {
    await super.show(false);
    let box = this.data.box;
    this.loot = box.data;
    this.selectObject(box);
    this.bubble.show(0.5);
    this.cursor.showClickTop(new Point(-520, -100));
    this.collider.position.set(-690, -120);
    this.container.addChild(this.collider);
    this.collider.addListener("pointertap", this.onTap, this);
  }
  async hide() {
    await super.hide();
    this.collider.removeListener("pointertap", this.onTap, this);
    this.cursor.hide();
    this.bubble.hide();
  }
  async hideComplete() {
    this.cursor.destroy();
    return super.hideComplete();
  }
}
