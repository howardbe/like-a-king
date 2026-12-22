import { RadioButton } from "../../../../../../code/com/valsap/ui/RadioButton.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { AppMenu } from "../../AppMenu.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class BaseMainMenuItem extends Container {
  constructor(unnamed, unnamed2, unnamed3) {
    super();
    this.upContainer = new Sprite(Texture.fromImage(unnamed3));
    this.checkContainer = new Sprite(Texture.fromImage(unnamed2));
    this._button = new RadioButton(this.upContainer, this.checkContainer);
    this._button.attachSound("snd_mainMenu");
    this._button.setData(unnamed);
    this.addChild(this._button.view);
  }
  async onCheck() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, BaseMainMenuItem.CHECK_TIME, {
      y: GlobalScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.CHECK_SHIFT,
    });
  }
  async onUncheck() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, BaseMainMenuItem.UNCHECK_TIME, {
      y: GlobalScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.UNCHECK_SHIFT,
    });
  }
  get button() {
    return this._button;
  }
  activate() {
    this._button.addListener(UIComEvent.CHECK, this.onCheck, this);
    this._button.addListener(UIComEvent.UNCHECK, this.onUncheck, this);
  }
  deactivate() {
    this._button.removeListener(UIComEvent.CHECK, this.onCheck, this);
    this._button.removeListener(UIComEvent.UNCHECK, this.onUncheck, this);
  }
  static CHECK_TIME = 0.3;
  static CHECK_SHIFT = -110;
  static UNCHECK_SHIFT = -90;
  static UNCHECK_TIME = 0.1;
}
