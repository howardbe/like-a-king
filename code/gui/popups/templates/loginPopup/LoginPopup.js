import { Popup } from "../../Popup.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { PopupTitle } from "../../PopupTitle.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { Character } from "../../../assets/character/Character.js";
import { StaticStore } from "../../../../com/valsap/net/sources/StaticStore.js";
import { CharacterBubble } from "../../../assets/character/CharacterBubble.js";
import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { ScreenLocker } from "../../../assets/ScreenLocker.js";
import { SocProvider } from "../../../../com/valsap/soc/SocProvider.js";
import { SavesManager } from "../../../../main/SavesManager.js";
import { PopupsManager } from "../../PopupsManager.js";
import { MessagePopup } from "../MessagePopup.js";
import { PopupMode } from "../../PopupMode.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Spine = PIXI.spine.Spine;
export class LoginPopup extends Popup {
  constructor(container2) {
    super(container2);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = LoginPopup.POPUP_WIDTH;
    nineSlicePlane.height = LoginPopup.POPUP_HEIGHT;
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
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.LOGIN_POPUP_TITLE));
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(popupTitle);
    let g = TextUtility.make(Locale.getByKey(LocaleMap.LOGIN_POPUP_DESC), 40, 5063223, false, TextUtility.ALIGN_LEFT);
    g.maxWidth = 430;
    g.position.set(-80, nineSlicePlane2.y - g.textHeight / 2);
    this.addChild(g);
    this.goblin = new Character(
      new Spine(StaticStore.getResource("goblin").spineData),
      CharacterBubble.BASE_BUBBLE,
      Fonts.CHARACTER_BUBBLE_BASE,
    );
    this.goblin.scale.set(-0.8, 0.8);
    this.goblin.position.set(-270, 50);
    this.addChild(this.goblin);
    this.cancelButton = new TextButton(new Sprite(Texture.fromImage("blueButton.png")));
    this.cancelButton.label = Locale.getByKey(LocaleMap.LOGIN_POPUP_NO_BTN);
    this.cancelButton.attachSound("snd_clickBase");
    this.cancelButton.view.position.set(150, 160);
    this.addChild(this.cancelButton.view);
    this.confirmButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.confirmButton.label = Locale.getByKey(LocaleMap.LOGIN_POPUP_YES_BTN);
    this.confirmButton.attachSound("snd_clickBase");
    this.confirmButton.view.position.set(-150, 160);
    this.addChild(this.confirmButton.view);
  }
  async open() {
    await this.goblin.show();
    this.goblin.setState([
      "idle1",
      "idle1",
      "idle1",
      "idle1",
      "idle1",
      "idle2",
      "idle2",
      "idle2",
      "idle2",
      "idle3",
      "idle4",
    ]);
    return super.open();
  }
  async openComplete() {
    await super.openComplete();
    this.cancelButton.addListener(UIComEvent.TAP, this.close, this);
    this.confirmButton.addListener(UIComEvent.TAP, this.saveHandler, this);
  }
  async saveHandler() {
    await this.close();
    ScreenLocker.show();
    let secure = await SocProvider.makeSecure();
    ScreenLocker.hide();
    if (secure) {
      if (await SavesManager.load()) {
        PopupsManager.add(MessagePopup, PopupMode.QUEUE_PUSH, {
          message: Locale.getByKey(LocaleMap.LOGIN_ACTUAL_ACCOUNT),
          onConfirm: () => ProcessManager.onReload(),
          onCancel: () => ProcessManager.onReload(),
        });
      } else {
        SavesManager.save();
      }
      await this.close();
    }
  }
  async close() {
    await this.goblin.hide();
    this.cancelButton.removeListener(UIComEvent.TAP, this.close, this);
    this.confirmButton.removeListener(UIComEvent.TAP, this.saveHandler, this);
    await super.close();
  }
  static POPUP_WIDTH = 800;
  static POPUP_HEIGHT = 600;
}
