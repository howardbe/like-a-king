import { BaseMenu } from "../BaseMenu.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { LocationMode } from "../../../collections/world/locations/LocationMode.js";
import { ConfirmPopup } from "../../popups/templates/ConfirmPopup.js";
import { BattleMenuQuest } from "./BattleMenuQuest.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class BattleMenu extends BaseMenu {
  constructor() {
    super(...arguments);
    this.fullShowed = false;
  }
  async init() {
    await super.init();
    this.classicArenaButton = new TextButton(
      new Sprite(Texture.fromImage("battleMenu_classicArenaButton.png")),
      undefined,
      Fonts.MAIN_MENU_ARENA,
    );
    this.classicArenaButton.attachSound("snd_clickBase");
    this.classicArenaButton.label = Locale.getByKey(LocaleMap.BATTLE_MENU_CLASSIC_ARENA);
    this.classicArenaButton.view.position.set(0, 245);
    this.container.addChild(this.classicArenaButton.view);
    if (!ProcessManager.user.isTutorialDone()) {
      this.questPane = new BattleMenuQuest(this.container);
      await this.questPane.init();
    }
  }
  onClassicArenaStart() {
    function callback() {
      ProcessManager.instance.prepareGame(LocationMode.P2P);
    }
    if (!this.fullShowed && ProcessManager.user.loots.isFull()) {
      this.fullShowed = true;
      PopupsManager.addPopup(ConfirmPopup, PopupMode.POPUP, {
        confirmCallback: callback,
        title: Locale.getByKey(LocaleMap.FULL_USER_LOOTS_TITLE),
        message: Locale.getByKey(LocaleMap.FULL_USER_LOOTS_DESC),
        cancelButton: Locale.getByKey(LocaleMap.FULL_USER_LOOTS_CANCEL),
        confirmButton: Locale.getByKey(LocaleMap.FULL_USER_LOOTS_CONFIRM),
      });
    } else {
      callback();
    }
  }
  async show() {
    await super.show();
    this.classicArenaButton.addListener(UIComEvent.TAP, this.onClassicArenaStart, this);
    if (!ProcessManager.user.isTutorialDone()) {
      this.questPane.show();
    }
  }
  async hide() {
    await super.hide();
    this.classicArenaButton.removeListener(UIComEvent.TAP, this.onClassicArenaStart, this);
    if (this.questPane) {
      this.questPane.hide();
    }
  }
}
