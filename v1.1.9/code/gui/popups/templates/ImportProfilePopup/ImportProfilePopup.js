import { Popup } from "../../Popup.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { Config } from "../../../../collections/Config.js";
import { SocPlatform } from "../../../../soc/SocPlatform.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { MainConnection } from "../../../../connect/MainConnection.js";
import { ActionMode } from "../../../../connect/ActionMode.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { PopupsManager } from "../../PopupsManager.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { GameMode } from "../../../../main/GameMode.js";
import { GlobalEvent } from "../../../../main/GlobalEvent.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class ImportProfilePopup extends Popup {
  constructor(container) {
    super(container);
    let profiles = Config.logins.profiles;
    const value = 120;
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.IMPORT_POPUP_DESC), Fonts.IMPORT_POPUP_DESC);
    bitmapText.maxWidth = 640;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = 700;
    nineSlicePlane.height = profiles.length * value + bitmapText.textHeight + 200;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    this.addChild(nineSlicePlane);
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.IMPORT_TITLE));
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(popupTitle);
    bitmapText.position.set(-bitmapText.textWidth / 2, popupTitle.y + 70);
    this.addChild(bitmapText);
    this.buttons = [];
    let textButton;
    let nineSlicePlane2;
    let socPlatformItem;
    let count = 0;
    let value2 = (-profiles.length * value + value + bitmapText.textHeight) / 2 + 35;
    for (let profile of profiles) {
      socPlatformItem = SocPlatform.getByKey(profile);
      if (!socPlatformItem) {
        Logger.warn("Platform not found in config file:", profile);
        continue;
      }
      nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 20, 20, 20, 20);
      nineSlicePlane2.width = 400;
      nineSlicePlane2.height = 100;
      textButton = new TextButton(nineSlicePlane2, null, Fonts.OPTIONS_BTN, socPlatformItem);
      textButton.label = socPlatformItem.name;
      let sprite = new Sprite(Texture.fromImage(socPlatformItem.icon));
      sprite.scale.set(0.5);
      sprite.position.set(-180, -sprite.height / 2);
      textButton.view.addChild(sprite);
      textButton.attachSound("snd_clickBase");
      textButton.view.y = count * value + value2;
      this.buttons.push(textButton);
      this.addChild(textButton.view);
      count++;
    }
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      popupTitle.y - 4,
    );
    this.addChild(this.closeButton.view);
  }
  static show() {
    if (SocProvider.instance.platform.secure) {
      return;
    }
    function callback() {
      if (ImportProfilePopup.SHOW_MODES.indexOf(ProcessManager.instance.gameMode) == -1) {
        return;
      }
      ProcessManager.instance.removeListener(GlobalEvent.CHANGE_GAME_MODE, callback);
      PopupsManager.addPopup(ImportProfilePopup, PopupMode.QUEUE_PUSH);
    }
    if (ImportProfilePopup.SHOW_MODES.indexOf(ProcessManager.instance.gameMode) != -1) {
      callback();
    } else {
      ProcessManager.instance.addListener(GlobalEvent.CHANGE_GAME_MODE, callback);
    }
  }
  static onImport(unnamed) {
    Logger.warn("Import profile from", unnamed.data.key);
    MainConnection.instance.send(ActionMode.GET_MERGE_USERS_KEY, {
      platform: unnamed.data.key,
    });
  }
  async openComplete() {
    await super.openComplete();
    for (let button of this.buttons) {
      button.addListener(UIComEvent.TAP, ImportProfilePopup.onImport, this);
    }
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
  }
  async close() {
    await super.close();
    for (let button of this.buttons) {
      button.removeListener(UIComEvent.TAP, ImportProfilePopup.onImport, this);
    }
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
  }
  static SHOW_MODES = [GameMode.MENU_BATTLE];
}
