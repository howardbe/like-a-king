import { Popup } from "../../Popup.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { CheckBox } from "../../../../com/valsap/ui/CheckBox.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../PopupsManager.js";
import { LocalePopup } from "../localePopup/LocalePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { WipePopup } from "../WipePopup.js";
import { OptionsPopupNameChange } from "./OptionsPopupNameChange.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import * as sprintf from "sprintf";
import { OptionsPopupAddition } from "./OptionsPopupAddition.js";
import { Config } from "../../../../collections/Config.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Container = PIXI.Container;
export class OptionsPopup extends Popup {
  constructor(container2) {
    super(container2);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = 1150;
    nineSlicePlane.height = 780;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(
      "Music by Tyler Cunningham (CC: By Attribution 3.0), Font Yanone Kaffesatz Bold, http://www.yanone.de (CC License)",
      Fonts.OPTIONS_LICENSE,
    );
    bitmapText.maxWidth = 800;
    bitmapText.anchor = 0.5;
    bitmapText.y = nineSlicePlane.height / 2 - 40;
    container.addChild(bitmapText);
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.OPTIONS_TITLE));
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(popupTitle);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      popupTitle.y - 4,
    );
    this.addChild(this.closeButton.view);
    this.nameBlock = new OptionsPopupNameChange();
    this.nameBlock.y = -150;
    this.addChild(this.nameBlock);
    const value = 350;
    let unnamed = !!Config.logins;
    let bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_SOUNDS), Fonts.TEXT);
    bitmapText2.anchor = 0.5;
    bitmapText2.position.set(unnamed ? -365 : -230, -30);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = value;
    nineSlicePlane2.height = 100;
    let bitmapText3 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_SOUNDS_ON), Fonts.OPTIONS_BTN);
    bitmapText3.anchor = 0.5;
    bitmapText3.position.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2 - 5);
    nineSlicePlane2.addChild(bitmapText3);
    nineSlicePlane2.cacheAsBitmap = true;
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("grayButton.png"), 25, 25, 25, 25);
    nineSlicePlane3.width = value;
    nineSlicePlane3.height = 100;
    bitmapText3 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_SOUNDS_OFF), Fonts.OPTIONS_BTN);
    bitmapText3.anchor = 0.5;
    bitmapText3.position.set(nineSlicePlane3.width / 2, nineSlicePlane3.height / 2 - 5);
    nineSlicePlane3.addChild(bitmapText3);
    nineSlicePlane3.cacheAsBitmap = true;
    this.soundCheckBox = new CheckBox(nineSlicePlane2, nineSlicePlane3);
    this.soundCheckBox.view.position.set(
      bitmapText2.x,
      bitmapText2.y + this.soundCheckBox.view.height / 2 + bitmapText2.textHeight / 2,
    );
    this.addChild(bitmapText2, this.soundCheckBox.view);
    bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_MUSIC), Fonts.TEXT);
    bitmapText2.anchor = 0.5;
    bitmapText2.position.set(unnamed ? -365 : -230, 130);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = value;
    nineSlicePlane2.height = 100;
    bitmapText3 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_MUSIC_ON), Fonts.OPTIONS_BTN);
    bitmapText3.anchor = 0.5;
    bitmapText3.position.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2 - 5);
    nineSlicePlane2.addChild(bitmapText3);
    nineSlicePlane2.cacheAsBitmap = true;
    nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("grayButton.png"), 25, 25, 25, 25);
    nineSlicePlane3.width = value;
    nineSlicePlane3.height = 100;
    bitmapText3 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_MUSIC_OFF), Fonts.OPTIONS_BTN);
    bitmapText3.anchor = 0.5;
    bitmapText3.position.set(nineSlicePlane3.width / 2, nineSlicePlane3.height / 2 - 5);
    nineSlicePlane3.addChild(bitmapText3);
    nineSlicePlane3.cacheAsBitmap = true;
    this.musicCheckBox = new CheckBox(nineSlicePlane2, nineSlicePlane3);
    this.musicCheckBox.view.position.set(
      bitmapText2.x,
      bitmapText2.y + this.musicCheckBox.view.height / 2 + bitmapText2.textHeight / 2,
    );
    this.addChild(bitmapText2, this.musicCheckBox.view);
    bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_LANGUAGE), Fonts.TEXT);
    bitmapText2.anchor = 0.5;
    bitmapText2.position.set(unnamed ? 0 : 230, -30);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = value;
    nineSlicePlane2.height = 100;
    nineSlicePlane2.cacheAsBitmap = true;
    this.languageButton = new TextButton(nineSlicePlane2, null, Fonts.OPTIONS_BTN);
    let config = Locale.instance.getConfigByKey(Locale.instance.userLang);
    let sprite = new Sprite(Texture.fromImage(config.icon));
    sprite.scale.set(0.5);
    sprite.position.set(-value / 2 + 20, -sprite.height / 2);
    this.languageButton.view.addChild(sprite);
    this.languageButton.label = config.name;
    this.languageButton.attachSound("snd_clickBase");
    this.languageButton.view.position.set(
      bitmapText2.x,
      bitmapText2.y + this.languageButton.view.height / 2 + bitmapText2.textHeight / 2,
    );
    this.addChild(bitmapText2, this.languageButton.view);
    bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_WIPE_TITLE), Fonts.TEXT);
    bitmapText2.anchor = 0.5;
    bitmapText2.position.set(unnamed ? 0 : 230, 130);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("redButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = value;
    nineSlicePlane2.height = 100;
    nineSlicePlane2.cacheAsBitmap = true;
    this.wipeButton = new TextButton(nineSlicePlane2, null, Fonts.OPTIONS_BTN);
    this.wipeButton.label = Locale.getByKey(LocaleMap.OPTIONS_WIPE_BTN);
    this.wipeButton.view.position.set(
      bitmapText2.x,
      bitmapText2.y + this.wipeButton.view.height / 2 + bitmapText2.textHeight / 2,
    );
    this.addChild(bitmapText2, this.wipeButton.view);
    let bitmapText4 = new BitmapText(
      sprintf.sprintf(Locale.getByKey(LocaleMap.YOUR_ID), ProcessManager.user.uid),
      Fonts.OPTIONS_UID,
    );
    bitmapText4.anchor = 0.5;
    bitmapText4.y = nineSlicePlane.height / 2 - 80;
    container.addChild(bitmapText4);
    container.cacheAsBitmap = true;
    try {
      if (Config.logins) {
        this.loginBlock = new OptionsPopupAddition();
        this.addChild(this.loginBlock);
      }
    } catch (error) {
      Logger.warn("Init login block error:", error);
    }
  }
  async open() {
    await super.open();
    this.nameBlock.activate();
    this.musicCheckBox.check = !SoundManager.instance.getMuteByMode(SoundMode.MUSIC);
    this.soundCheckBox.check = !SoundManager.instance.getMuteByMode(SoundMode.SOUND);
    if (this.loginBlock) {
      this.loginBlock.activate();
    }
  }
  async onMusicChange() {
    await SoundManager.instance.mute(!this.musicCheckBox.check, SoundMode.MUSIC);
  }
  async onSoundChange() {
    await SoundManager.instance.mute(!this.soundCheckBox.check, SoundMode.SOUND);
  }
  async onWipe() {
    await this.close();
    PopupsManager.addPopup(WipePopup, PopupMode.QUEUE_PUSH, {});
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.on(UIComEvent.TAP, this.close, this);
    this.languageButton.addListener(UIComEvent.TAP, OptionsPopup.changeLanguage, this);
    this.musicCheckBox.addListener(UIComEvent.CHANGE, this.onMusicChange, this);
    this.soundCheckBox.addListener(UIComEvent.CHANGE, this.onSoundChange, this);
    this.wipeButton.addListener(UIComEvent.TAP, this.onWipe, this);
    ProcessManager.user.addListener(UserEvent.USER_NAME, this.close, this);
  }
  async close() {
    await super.close();
    this.nameBlock.deactivate();
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    this.languageButton.removeListener(UIComEvent.TAP, OptionsPopup.changeLanguage, this);
    this.musicCheckBox.removeListener(UIComEvent.CHANGE, this.onMusicChange, this);
    this.soundCheckBox.removeListener(UIComEvent.CHANGE, this.onSoundChange, this);
    this.wipeButton.removeListener(UIComEvent.TAP, this.onWipe, this);
    ProcessManager.user.removeListener(UserEvent.USER_NAME, this.close, this);
    if (this.loginBlock) {
      this.loginBlock.deactivate();
    }
  }
  static changeLanguage() {
    PopupsManager.addPopup(LocalePopup, PopupMode.POPUP, {});
  }
}
