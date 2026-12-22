import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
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
  async init(unnamed, unnamed2) {
    this.textField.text = unnamed;
    this.y = GlobalScene.centerY - this.height / 2 - 5;
    TweenLite.killTweensOf(this);
    TweenLite.to(this, MainMenuTitle.SHOW_TIME, {
      x: unnamed2,
    });
    this.visible = true;
  }
  hide() {
    this.visible = false;
  }
  static SHOW_TIME = 0.15;
}
