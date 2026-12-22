import { BaseMenu } from "../BaseMenu.js";
import { GameMode } from "../../../main/GameMode.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { RadioGroup } from "../../../../../code/com/valsap/ui/RadioGroup.js";
import { AppMenu } from "../AppMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { BattleMainMenuItem } from "../../../../../code/gui/menu/mainMenu/navigation/BattleMainMenuItem.js";
import { ShopMainMenuItem } from "../../../../../code/gui/menu/mainMenu/navigation/ShopMainMenuItem.js";
import { ManagerMainMenuItem } from "./navigation/ManagerMainMenuItem.js";
import { CupMainMenuItem } from "./navigation/CupMainMenuItem.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { OptionsPopup } from "../../popups/templates/optionsPopup/OptionsPopup.js";
import { MainMenuTitle } from "./MainMenuTitle.js";
import { BaseMainMenuItem } from "./navigation/BaseMainMenuItem.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { MessagePopup } from "../../popups/templates/MessagePopup.js";
import { WarnIcon } from "../../../../../code/gui/assets/WarnIcon.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { UserSocial } from "../../../collections/user/userSocial/UserSocial.js";
import * as sprintf from "sprintf";
import { MapMainMenuItem } from "./navigation/MapMainMenuItem.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TweenLite = gsap.TweenLite;
export class MainMenu extends BaseMenu {
  async init() {
    await super.init();
    this.backAssetBottom = new NineSlicePlane(Texture.fromImage("bottom_back_asset.png"), 55, 1, 55, 1);
    this.backAssetBottom.width = 1000;
    this.backAssetBottom.x = -this.backAssetBottom.width / 2;
    this.backAssetBottom.cacheAsBitmap = true;
    this.container.addChild(this.backAssetBottom);
    this.buttons = [];
    this.buttons[GameMode.MENU_SHOP.key] = new ShopMainMenuItem({
      mode: GameMode.MENU_SHOP,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_SHOP_BUTTON),
    });
    this.buttons[GameMode.MENU_MANAGER.key] = this.managerButton = new ManagerMainMenuItem({
      mode: GameMode.MENU_MANAGER,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_MANAGER_BUTTON),
    });
    this.buttons[GameMode.MENU_BATTLE.key] = this.battleButton = new BattleMainMenuItem({
      mode: GameMode.MENU_BATTLE,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_BATTLE_BUTTON),
    });
    this.buttons[GameMode.MENU_RATINGS.key] = new CupMainMenuItem({
      mode: GameMode.MENU_RATINGS,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_CUP_BUTTON),
    });
    this.buttons[GameMode.WORLD_MAP.key] = new MapMainMenuItem({
      mode: GameMode.WORLD_MAP,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_EVENTS_BUTTON),
    });
    this.modeButtons = new RadioGroup();
    for (let buttonKey in this.buttons) {
      this.modeButtons.add(this.buttons[buttonKey].button);
      this.container.addChild(this.buttons[buttonKey]);
    }
    this.titleComp = new MainMenuTitle();
    this.container.addChild(this.titleComp);
    this.optionsButton = new Button(new Sprite(Texture.fromImage("optionsButton.png")));
    this.optionsButton.attachSound("snd_clickBase");
    this.container.addChild(this.optionsButton.view);
    if (!PIXI.utils.isMobile.any) {
      this.fsButton = new Button(new Sprite(Texture.fromImage("fsButton.png")));
      this.fsButton.attachSound("snd_clickBase");
      this.container.addChild(this.fsButton.view);
    }
    this.chatButton = new Button(new Sprite(Texture.fromImage("mailButton.png")));
    this.chatButton.attachSound("snd_clickBase");
    this.container.addChild(this.chatButton.view);
    this.chatWarnIcon = new WarnIcon(this.chatButton.view);
    this.chatWarnIcon.skin.position.set(40, 40);
    let button;
    let length = this.modeButtons.current.length;
    let value = (MainMenu.BUTTON_WIDTH - MainMenu.BUTTON_WIDTH * length) / 2;
    let count = 0;
    let value2 = GlobalScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.UNCHECK_SHIFT;
    for (let buttonKey2 in this.buttons) {
      button = this.buttons[buttonKey2];
      button.position.set(count * MainMenu.BUTTON_WIDTH + value, value2);
      button.button.data.x = button.x;
      count++;
    }
  }
  async onResize() {
    await super.onResize();
    this.optionsButton.view.position.set(
      GlobalScene.centerX - AppMenu.BORDER.width - this.optionsButton.view.width / 2,
      GlobalScene.centerY - AppMenu.BORDER.height - this.optionsButton.view.height / 2,
    );
    if (this.fsButton) {
      this.fsButton.view.position.set(this.optionsButton.view.x + 20, this.optionsButton.view.y - 105);
    }
    this.chatButton.view.position.set(
      -GlobalScene.centerX + AppMenu.BORDER.width + this.chatButton.view.width / 2,
      GlobalScene.centerY - AppMenu.BORDER.height - this.chatButton.view.height / 2,
    );
  }
  async setGameMode(mode) {
    await super.setGameMode(mode);
    if (!this.isShow) {
      return;
    }
    if (MainMenu.MODES.indexOf(mode) == -1) {
      this.modeButtons.deselect();
    }
  }
  async onChange(unnamed) {
    if (!unnamed) {
      this.titleComp.hide();
      return;
    }
    await ProcessManager.setMode(unnamed.data.mode);
    this.titleComp.init(unnamed.data.name, unnamed.data.x).catch((error) => {
      Logger.warn("Change main mennu title error:", error);
    });
  }
  static onOptions() {
    PopupsManager.addPopup(OptionsPopup, PopupMode.QUEUE_PUSH);
  }
  static onFS() {
    GlobalScene.instance.onFS();
  }
  static onChat() {
    if (ProcessManager.user.level < UserSocial.MIN_LEVEL) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.DISABLED_MENU_TITLE),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.CHAT_LEVEL_ABLE), UserSocial.MIN_LEVEL),
      });
    } else {
      ProcessManager.setMode(GameMode.CHAT).catch((error) => {
        Logger.warn(error);
      });
    }
  }
  refreshChatIcon() {
    if (ProcessManager.user.social.isUpdated) {
      this.chatWarnIcon.show();
    } else {
      this.chatWarnIcon.hide();
    }
  }
  async checkStatesByMode(mode) {
    await super.checkStatesByMode(mode);
    let button = this.buttons[mode.key];
    if (button) {
      this.modeButtons.setCheck(button.button);
    }
  }
  async show() {
    await super.show(GlobalScene.frontMenuContainer);
    for (let buttonKey in this.buttons) {
      this.buttons[buttonKey].button.view.visible = true;
      this.buttons[buttonKey].activate();
    }
    this.chatButton.addListener(UIComEvent.TAP, MainMenu.onChat, this);
    ProcessManager.user.addListener(UserEvent.CHAT_MESSAGE, this.refreshChatIcon, this);
    ProcessManager.user.addListener(UserEvent.CHAT_READ, this.refreshChatIcon, this);
    ProcessManager.user.addListener(UserEvent.INVITE_FRIEND, this.refreshChatIcon, this);
    this.refreshChatIcon();
    this.modeButtons.addListener(UIComEvent.CHANGE, this.onChange, this);
    this.optionsButton.addListener(UIComEvent.TAP, MainMenu.onOptions, this);
    if (this.fsButton) {
      this.fsButton.addListener(UIComEvent.TAP, MainMenu.onFS, this);
    }
    this.backAssetBottom.y = GlobalScene.centerY;
    TweenLite.to(this.backAssetBottom, 0.3, {
      y: GlobalScene.centerY - this.backAssetBottom.height,
    });
  }
  async hide() {
    await super.hide();
    for (let buttonKey in this.buttons) {
      this.buttons[buttonKey].deactivate();
    }
    TweenLite.killTweensOf(this.backAssetBottom);
    this.chatButton.removeListener(UIComEvent.TAP, MainMenu.onChat, this);
    ProcessManager.user.removeListener(UserEvent.CHAT_MESSAGE, this.refreshChatIcon, this);
    ProcessManager.user.removeListener(UserEvent.CHAT_READ, this.refreshChatIcon, this);
    ProcessManager.user.removeListener(UserEvent.INVITE_FRIEND, this.refreshChatIcon, this);
    this.modeButtons.removeListener(UIComEvent.CHANGE, this.onChange, this);
    this.optionsButton.removeListener(UIComEvent.TAP, MainMenu.onOptions, this);
    if (this.fsButton) {
      this.fsButton.removeListener(UIComEvent.TAP, MainMenu.onFS, this);
    }
  }
  static MODES = [
    GameMode.MENU_CARD_INFO,
    GameMode.MENU_BATTLE,
    GameMode.WORLD_MAP,
    GameMode.MENU_SHOP,
    GameMode.MENU_MANAGER,
    GameMode.MENU_RATINGS,
    GameMode.MENU_RACES,
  ];
  static BUTTON_WIDTH = 200;
}
