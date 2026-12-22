import { Fonts } from "../../../collections/fonts/Fonts.js";
import { AppScene } from "../../../main/scene/AppScene.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
export class MainMenuTitle extends Container {
  constructor() {
    super();
    let sprite = new Sprite(Texture.fromImage("mainMenuItemTextBack.png"));
    sprite.anchor.set(0.5, 0.5);
    this.addChild(sprite);
    this.textField = new BitmapText("", Fonts.MAIN_MENU_DESC);
    this.textField.anchor = 0.5;
    this.textField.y = -5;
    this.addChild(this.textField);
    this.interactive = false;
  }
  async init(e, t) {
    this.textField.text = e;
    this.onResize();
    TweenLite.killTweensOf(this);
    TweenLite.to(this, MainMenuTitle.SHOW_TIME, {
      x: t,
    });
    this.visible = true;
  }
  show() {
    this.visible = true;
  }
  hide() {
    this.visible = false;
  }
  onResize() {
    this.y = AppScene.centerY - this.height / 2 - 5;
  }
  static SHOW_TIME = 0.15;
}
