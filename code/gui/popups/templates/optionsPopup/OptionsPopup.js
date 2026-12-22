import { Popup } from "../../Popup.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { CheckBox } from "../../../../com/valsap/ui/CheckBox.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../PopupsManager.js";
import { LocalePopup } from "../localePopup/LocalePopup.js";
import { PopupMode } from "../../PopupMode.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { PopupTitle } from "../../PopupTitle.js";
import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { SocProvider } from "../../../../com/valsap/soc/SocProvider.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Container = PIXI.Container;
export class OptionsPopup extends Popup {
  constructor(container3) {
    super(container3);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = 700;
    nineSlicePlane.height = 800;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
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
    const value = 350;
    const value2 = 100;
    let result;
    let container2;
    function callback(e, localeItem) {
      result = TextUtility.make(localeItem, 36, 5063223);
      result.anchor = 0.5;
      result.y = -75;
      e.addChild(result);
      return result;
    }
    function callback2(e) {
      let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage(e), 25, 25, 25, 25);
      nineSlicePlane2.width = value;
      nineSlicePlane2.height = value2;
      nineSlicePlane2.cacheAsBitmap = true;
      return nineSlicePlane2;
    }
    let list = [];
    container2 = new Container();
    list.push(container2);
    callback(container2, Locale.getByKey(LocaleMap.OPTIONS_MUSIC));
    let upChSkin = callback2("greenButton.png");
    result = TextUtility.make(Locale.getByKey(LocaleMap.ON), 40);
    result.position.set((value - result.textWidth) / 2, (value2 - result.textHeight) / 2 - 5);
    upChSkin.addChild(result);
    let upUnSkin = callback2("grayButton.png");
    result = TextUtility.make(Locale.getByKey(LocaleMap.OFF), 40);
    result.position.set((value - result.textWidth) / 2, (value2 - result.textHeight) / 2 - 5);
    upUnSkin.addChild(result);
    this.musicButton = new CheckBox(upChSkin, upUnSkin);
    container2.addChild(this.musicButton.view);
    container2 = new Container();
    list.push(container2);
    callback(container2, Locale.getByKey(LocaleMap.OPTIONS_SOUNDS));
    upChSkin = callback2("greenButton.png");
    result = TextUtility.make(Locale.getByKey(LocaleMap.ON), 40);
    result.position.set((value - result.textWidth) / 2, (value2 - result.textHeight) / 2 - 5);
    upChSkin.addChild(result);
    upUnSkin = callback2("grayButton.png");
    result = TextUtility.make(Locale.getByKey(LocaleMap.OFF), 40);
    result.position.set((value - result.textWidth) / 2, (value2 - result.textHeight) / 2 - 5);
    upUnSkin.addChild(result);
    this.soundButton = new CheckBox(upChSkin, upUnSkin);
    container2.addChild(this.soundButton.view);
    container2 = new Container();
    list.push(container2);
    callback(container2, Locale.getByKey(LocaleMap.OPTIONS_LANGUAGE));
    this.languageButton = new Button(callback2("greenButton.png"));
    this.languageButton.attachSound("snd_clickBase");
    this.languageIcon = new Container();
    this.languageIcon.position.set(-155, 0);
    this.languageField = TextUtility.make("", 40, 16777215);
    this.languageButton.view.addChild(this.languageField, this.languageIcon);
    container2.addChild(this.languageButton.view);
    if (OptionsPopup.POLICY_PLATFORMS.indexOf(SocProvider.platform.key) != -1) {
      container2 = new Container();
      list.push(container2);
      callback(container2, Locale.getByKey(LocaleMap.OPTIONS_POLICY));
      this.policyBtn = new TextButton(callback2("greenButton.png"));
      this.policyBtn.label = Locale.getByKey(LocaleMap.OPTIONS_POLICY_BTN);
      this.policyBtn.attachSound("snd_clickBase");
      container2.addChild(this.policyBtn.view);
    }
    let count = 0;
    let value3 = -150;
    for (let index = 0; index < list.length; index++) {
      container2 = list[index];
      container2.position.set(count == 0 && index == list.length - 1 ? 0 : 0 + count * 370, value3);
      this.addChild(container2);
      count++;
      if (count == 1) {
        count = 0;
        value3 += 170;
      }
    }
    let L = TextUtility.make(
      "Music by Tyler Cunningham (CC: By Attribution 3.0)\n Font Yanone Kaffesatz Bold, (CC License)",
      24,
      5653308,
    );
    L.anchor = 0.5;
    L.y = nineSlicePlane.height / 2 - 60;
    container.addChild(L);
  }
  updateLanguage() {
    this.languageIcon.removeChildren();
    let config = Locale.instance.getConfigByKey(Locale.instance.userLang);
    let t = Sprite.fromImage(config.icon);
    t.scale.set(0.6);
    t.anchor.set(0, 0.5);
    this.languageField.text = config.name;
    this.languageField.position.set(-this.languageField.textWidth / 2 + 35, -this.languageField.textHeight / 2 - 5);
    this.languageIcon.addChild(t);
  }
  async onMusicChange() {
    await SoundManager.instance.mute(!this.musicButton.check, SoundMode.MUSIC);
  }
  async onSoundChange() {
    await SoundManager.instance.mute(!this.soundButton.check, SoundMode.SOUND);
  }
  static changeLanguage() {
    PopupsManager.add(LocalePopup, PopupMode.POPUP, {});
  }
  openPolicy() {
    window.open(Locale.getByKey(LocaleMap.POLICY_URL), "_blank").focus();
  }
  async open() {
    await super.open();
    this.updateLanguage();
    this.musicButton.check = !SoundManager.instance.getMuteByMode(SoundMode.MUSIC);
    this.soundButton.check = !SoundManager.instance.getMuteByMode(SoundMode.SOUND);
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.on(UIComEvent.TAP, this.close, this);
    this.languageButton.addListener(UIComEvent.TAP, OptionsPopup.changeLanguage, this);
    this.musicButton.addListener(UIComEvent.CHANGE, this.onMusicChange, this);
    this.soundButton.addListener(UIComEvent.CHANGE, this.onSoundChange, this);
    if (this.policyBtn) {
      this.policyBtn.addListener(UIComEvent.TAP, this.openPolicy, this);
    }
  }
  async close() {
    await super.close();
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    this.languageButton.removeListener(UIComEvent.TAP, OptionsPopup.changeLanguage, this);
    this.musicButton.removeListener(UIComEvent.CHANGE, this.onMusicChange, this);
    this.soundButton.removeListener(UIComEvent.CHANGE, this.onSoundChange, this);
    if (this.policyBtn) {
      this.policyBtn.removeListener(UIComEvent.TAP, this.openPolicy, this);
    }
  }
  static POLICY_PLATFORMS = ["android", "vk_mobile", "fb_mobile"];
}
