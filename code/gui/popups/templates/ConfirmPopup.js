import { Popup } from "../Popup.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { TextButton } from "../../../com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { PopupTitle } from "../PopupTitle.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
export class ConfirmPopup extends Popup {
  constructor(container2) {
    super(container2);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.width = 800;
    nineSlicePlane.height = 500;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("popupTextBackGray.png"), 19, 19, 19, 19);
    nineSlicePlane2.width = 700;
    nineSlicePlane2.height = 200;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    nineSlicePlane2.y = -20;
    container.addChild(nineSlicePlane2);
    container.cacheAsBitmap = true;
    container.interactive = true;
    this.cancelButton = new TextButton(new Sprite(Texture.fromImage("blueButton.png")));
    this.cancelButton.attachSound("snd_clickBase");
    this.cancelButton.view.position.set(150, 160);
    this.addChild(this.cancelButton.view);
    this.confirmButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.confirmButton.attachSound("snd_clickBase");
    this.confirmButton.view.position.set(-150, 160);
    this.addChild(this.confirmButton.view);
    this.header = new PopupTitle(nineSlicePlane.width + 10);
    this.header.setTitle(Locale.getByKey(LocaleMap.OPTIONS_TITLE));
    this.header.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(this.header);
    this.messageField = new BitmapText("", Fonts.TEXT);
    this.messageField.maxWidth = 640;
    this.messageField.y = nineSlicePlane2.y;
    this.messageField.anchor = 0.5;
    this.addChild(this.messageField);
  }
  async init(data) {
    await super.init(data);
    this.header.setTitle(data.title ? data.title : Locale.getByKey(LocaleMap.WARNING));
    this.messageField.text = data.message;
    this.cancelButton.label = data.cancelButton ? data.cancelButton : Locale.getByKey(LocaleMap.CANCEL);
    this.confirmButton.label = data.confirmButton ? data.confirmButton : Locale.getByKey(LocaleMap.OK);
  }
  async openComplete() {
    await super.openComplete();
    this.confirmButton.on(UIComEvent.TAP, this.agreeHandler, this);
    this.cancelButton.on(UIComEvent.TAP, this.close, this);
  }
  async agreeHandler() {
    await this.close();
    if (this.data.confirmCallback) {
      this.data.confirmCallback();
    }
  }
  async close() {
    await super.close();
    this.confirmButton.removeListener(UIComEvent.TAP, this.agreeHandler, this);
    this.cancelButton.removeListener(UIComEvent.TAP, this.close, this);
    if (this.data.closeCallback) {
      this.data.closeCallback();
    }
  }
}
