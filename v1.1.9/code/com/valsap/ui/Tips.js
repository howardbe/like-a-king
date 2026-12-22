import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
export class Tips extends Container {
  constructor(target, container, unnamed, mode = Tips.MODE_DEF) {
    super();
    this.container = container;
    this.target = target;
    this.borders = this.target.getBounds();
    this.mode = mode;
    this.cursorComponent = new Sprite(Texture.fromImage("tipCursor.png"));
    this.cursorComponent.anchor.set(0.5, 0.5);
    this.backComponent = new NineSlicePlane(Texture.fromImage("tipBack.png"), 20, 20, 30, 30);
    this.tipField = new BitmapText("", Fonts.MENU_TIP);
    this.tipField.anchor = 0.5;
    this.tipField.maxWidth = unnamed;
    this.addChild(this.backComponent);
    this.addChild(this.cursorComponent);
    this.addChild(this.tipField);
  }
  setValue(value) {
    this.tipField.text = value;
    this.backComponent.width = this.tipField.width + Tips.TEXT_SHIFT_X * 2;
    this.backComponent.height = this.tipField.height + Tips.TEXT_SHIFT_Y * 2;
    this.backComponent.pivot.set(this.backComponent.width / 2, this.backComponent.height / 2);
  }
  async show() {
    if (this.tipField.text == "") {
      return;
    }
    let point = this.container.toLocal(new Point(), this.target);
    if (point.x - this.width / 2 < Tips.BORDER_SHIFT_X - GlobalScene.centerX) {
      this.x = -GlobalScene.centerX + Tips.BORDER_SHIFT_X + this.width / 2;
    } else if (point.x + this.width / 2 > GlobalScene.centerX - Tips.BORDER_SHIFT_X) {
      this.x = GlobalScene.centerX - Tips.BORDER_SHIFT_X - this.width / 2;
    } else {
      this.x = point.x;
    }
    if (this.mode == Tips.MODE_BOTTOM || point.y - this.height - this.borders.height / 2 < -GlobalScene.centerY) {
      this.y = point.y + this.borders.height / 2 + this.backComponent.height / 2 + Tips.SHIFT_Y;
      this.cursorComponent.x = point.x - this.x;
      this.cursorComponent.y = (-this.backComponent.height - this.cursorComponent.height) / 2;
      this.cursorComponent.scale.y = 1;
    } else {
      this.y = point.y - this.borders.height / 2 - this.backComponent.height / 2 - Tips.SHIFT_Y;
      this.cursorComponent.x = point.x - this.x;
      this.cursorComponent.y = (this.backComponent.height + this.cursorComponent.height) / 2;
      this.cursorComponent.scale.y = -1;
    }
    this.cacheAsBitmap = true;
    this.container.addChild(this);
    GlobalScene.instance.globalContainer.addListener("pointerdown", this.hide, this);
  }
  async hide() {
    if (!this.parent) {
      return;
    }
    this.cacheAsBitmap = false;
    this.container.removeChild(this);
    GlobalScene.instance.globalContainer.removeListener("pointerdown", this.hide, this);
  }
  static MODE_TOP = 1;
  static MODE_BOTTOM = 2;
  static MODE_DEF = 0;
  static TEXT_SHIFT_X = 20;
  static TEXT_SHIFT_Y = 20;
  static SHIFT_Y = 25;
  static BORDER_SHIFT_X = 25;
}
