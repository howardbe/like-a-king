import { RadioButton } from "../../../../com/valsap/ui/RadioButton.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { AppScene } from "../../../../main/scene/AppScene.js";
import { AppMenu } from "../../AppMenu.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class BaseMainMenuItem extends Container {
  constructor(data, t, s) {
    super();
    this.upContainer = new Sprite(Texture.fromImage(s));
    this.checkContainer = new Sprite(Texture.fromImage(t));
    this._button = new RadioButton(this.upContainer, this.checkContainer);
    this._button.attachSound("snd_mainMenu");
    this._button.setData(data);
    this.addChild(this._button.view);
  }
  async onCheck() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, BaseMainMenuItem.CHECK_TIME, {
      y: AppScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.CHECK_SHIFT,
    });
  }
  async onUncheck() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, BaseMainMenuItem.UNCHECK_TIME, {
      y: AppScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.UNCHECK_SHIFT,
    });
  }
  get button() {
    return this._button;
  }
  activate() {
    let value = AppScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.ANIM_SHIFT;
    this.y = value + (this.button.check ? BaseMainMenuItem.CHECK_SHIFT : BaseMainMenuItem.UNCHECK_SHIFT);
    if (this._button.check) {
      this.onCheck();
    } else {
      this.onUncheck();
    }
    this._button.addListener(UIComEvent.CHECK, this.onCheck, this);
    this._button.addListener(UIComEvent.UNCHECK, this.onUncheck, this);
  }
  deactivate() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, BaseMainMenuItem.ANIM_TIME, {
      y: AppScene.centerY + BaseMainMenuItem.ANIM_SHIFT,
    });
    this._button.removeListener(UIComEvent.CHECK, this.onCheck, this);
    this._button.removeListener(UIComEvent.UNCHECK, this.onUncheck, this);
  }
  static CHECK_TIME = 0.2;
  static CHECK_SHIFT = -110;
  static UNCHECK_SHIFT = -90;
  static UNCHECK_TIME = 0.2;
  static ANIM_TIME = 0.2;
  static ANIM_SHIFT = 100;
}
