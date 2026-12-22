import { Popup } from "../../Popup.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class LocalePopup extends Popup {
  constructor(container) {
    super(container);
    const value = 120;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = 700;
    this.addChild(nineSlicePlane);
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.LOCALE_POPUP_TITLE));
    this.addChild(popupTitle);
    this.buttons = [];
    let languages = Locale.instance.getConfig().languages;
    let textButton;
    let nineSlicePlane2;
    for (let languageKey in languages) {
      if (Locale.instance.userLang == languageKey) {
        nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("grayButton.png"), 20, 20, 20, 20);
        nineSlicePlane2.width = 400;
        nineSlicePlane2.height = 100;
      } else {
        nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 20, 20, 20, 20);
        nineSlicePlane2.width = 400;
        nineSlicePlane2.height = 100;
      }
      textButton = new TextButton(nineSlicePlane2, null, Fonts.OPTIONS_BTN, languages[languageKey]);
      textButton.label = languages[languageKey].name;
      let sprite = new Sprite(Texture.fromImage(languages[languageKey].icon));
      sprite.scale.set(0.5);
      sprite.position.set(-180, -sprite.height / 2);
      textButton.view.addChild(sprite);
      textButton.attachSound("snd_clickBase");
      this.buttons.push(textButton);
    }
    for (let index = 0; index < this.buttons.length; index++) {
      textButton = this.buttons[index];
      textButton.view.y = index * value - (this.buttons.length * value) / 2 + value / 2 + 35;
      this.addChild(textButton.view);
      textButton.enabled = textButton.data.code != Locale.instance.userLang;
    }
    nineSlicePlane.height = this.buttons.length * value + 200;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      popupTitle.y - 4,
    );
    this.addChild(this.closeButton.view);
  }
  static onChangeLang(unnamed) {
    Locale.instance.setLanguage(unnamed.data.code);
  }
  async openComplete() {
    await super.openComplete();
    for (let button of this.buttons) {
      button.addListener(UIComEvent.TAP, LocalePopup.onChangeLang, this);
    }
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
  }
  async close() {
    await super.close();
    for (let button of this.buttons) {
      button.removeListener(UIComEvent.TAP, LocalePopup.onChangeLang, this);
    }
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
  }
}
