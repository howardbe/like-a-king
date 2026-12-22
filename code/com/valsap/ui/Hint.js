import { Fonts } from "../../../collections/fonts/Fonts.js";
import { AppScene } from "../../../main/scene/AppScene.js";
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
export class Hint extends Container {
  constructor(target, container, s, mode = Hint.MODE_DEF) {
    super();
    this.container = container;
    this.target = target;
    this.borders = this.target.getBounds();
    this.mode = mode;
    this.backComponent = new NineSlicePlane(Texture.fromImage("hintBack.png"), 20, 20, 30, 30);
    this.hintField = new BitmapText("", Fonts.MENU_TIP);
    this.hintField.anchor = 0.5;
    this.hintField.maxWidth = s;
    this.addChild(this.backComponent);
    this.addChild(this.hintField);
  }
  setValue(value) {
    this.hintField.text = value;
    this.backComponent.width = this.hintField.width + Hint.TEXT_SHIFT_X * 2;
    this.backComponent.height = this.hintField.height + Hint.TEXT_SHIFT_Y * 2;
    this.backComponent.pivot.set(this.backComponent.width / 2, this.backComponent.height / 2);
  }
  async show() {
    let point = this.container.toLocal(new Point(), this.target);
    if (point.x - this.width / 2 < Hint.BORDER_SHIFT_X - AppScene.centerX) {
      this.x = -AppScene.centerX + Hint.BORDER_SHIFT_X + this.width / 2;
    } else if (point.x + this.width / 2 > AppScene.centerX - Hint.BORDER_SHIFT_X) {
      this.x = AppScene.centerX - Hint.BORDER_SHIFT_X - this.width / 2;
    } else {
      this.x = point.x;
    }
    if (this.mode == Hint.MODE_BOTTOM || point.y - this.height - this.borders.height / 2 < -AppScene.centerY) {
      this.y = point.y + this.borders.height / 2 + this.backComponent.height / 2 + Hint.SHIFT_Y;
    } else {
      this.y = point.y - this.borders.height / 2 - this.backComponent.height / 2 - Hint.SHIFT_Y;
    }
    this.cacheAsBitmap = true;
    this.container.addChild(this);
    AppScene.instance.container.addListener("pointerdown", this.hide, this);
  }
  async hide() {
    if (this.parent) {
      this.cacheAsBitmap = false;
      this.container.removeChild(this);
      AppScene.instance.container.removeListener("pointerdown", this.hide, this);
    }
  }
  static MODE_TOP = 1;
  static MODE_BOTTOM = 2;
  static MODE_DEF = 0;
  static TEXT_SHIFT_X = 20;
  static TEXT_SHIFT_Y = 20;
  static SHIFT_Y = 25;
  static BORDER_SHIFT_X = 25;
}
