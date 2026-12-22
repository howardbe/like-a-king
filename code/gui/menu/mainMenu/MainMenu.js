import { BaseMenu } from "../BaseMenu.js";
import { AppMode } from "../../../main/AppMode.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { RadioGroup } from "../../../com/valsap/ui/RadioGroup.js";
import { AppMenu } from "../AppMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { BattleMainMenuItem } from "./navigation/BattleMainMenuItem.js";
import { ShopMainMenuItem } from "./navigation/ShopMainMenuItem.js";
import { ManagerMainMenuItem } from "./navigation/ManagerMainMenuItem.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { PopupMode } from "../../popups/PopupMode.js";
import { OptionsPopup } from "../../popups/templates/optionsPopup/OptionsPopup.js";
import { MainMenuTitle } from "./MainMenuTitle.js";
import { BaseMainMenuItem } from "./navigation/BaseMainMenuItem.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TweenLite = gsap.TweenLite;
export class MainMenu extends BaseMenu {
  async init() {
    await super.init();
    this.backAssetBottom = new NineSlicePlane(Texture.fromImage("bottom_back_asset.png"), 55, 1, 55, 1);
    this.backAssetBottom.width = 700;
    this.backAssetBottom.x = -this.backAssetBottom.width / 2;
    this.backAssetBottom.cacheAsBitmap = true;
    this.container.addChild(this.backAssetBottom);
    this.buttons = [];
    this.buttons[AppMode.MENU_SHOP.key] = new ShopMainMenuItem({
      mode: AppMode.MENU_SHOP,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_SHOP_BUTTON),
    });
    this.buttons[AppMode.MENU_MANAGER.key] = this.managerButton = new ManagerMainMenuItem({
      mode: AppMode.MENU_MANAGER,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_MANAGER_BUTTON),
    });
    this.buttons[AppMode.MENU_BATTLE.key] = this.battleButton = new BattleMainMenuItem({
      mode: AppMode.MENU_BATTLE,
      name: Locale.getByKey(LocaleMap.MAIN_MENU_BATTLE_BUTTON),
    });
    this.modeButtons = new RadioGroup();
    for (let buttonKey in this.buttons) {
      this.modeButtons.add(this.buttons[buttonKey].button);
      this.container.addChild(this.buttons[buttonKey]);
    }
    let button;
    this.titleComp = new MainMenuTitle();
    this.container.addChild(this.titleComp);
    this.optionsButton = new Button(new Sprite(Texture.fromImage("optionsButton.png")));
    this.optionsButton.attachSound("snd_clickBase");
    this.container.addChild(this.optionsButton.view);
    let length = this.modeButtons.current.length;
    let value = (MainMenu.BUTTON_WIDTH - MainMenu.BUTTON_WIDTH * length) / 2;
    let count = 0;
    let value2 = AppScene.centerY - AppMenu.BORDER.height + BaseMainMenuItem.UNCHECK_SHIFT;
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
      AppScene.centerX - AppMenu.BORDER.width - this.optionsButton.view.width / 2,
      AppScene.centerY - AppMenu.BORDER.height - this.optionsButton.view.height / 2,
    );
  }
  async setGameMode(gameMode) {
    await super.setGameMode(gameMode);
    if (this.isShow && MainMenu.MODES.indexOf(gameMode) == -1) {
      this.modeButtons.deselect();
    }
  }
  async onChange(e) {
    if (e) {
      await ProcessManager.setMode(e.data.mode);
      this.titleComp.init(e.data.name, e.data.x).catch((error) => {
        Logger.warn("Change main mennu title error:", error);
      });
    } else {
      this.titleComp.hide();
    }
  }
  static onOptions() {
    PopupsManager.add(OptionsPopup, PopupMode.QUEUE_PUSH);
  }
  static onFS() {
    AppScene.instance.onFS();
  }
  async checkStatesByMode(e) {
    await super.checkStatesByMode(e);
    let button = this.buttons[e.key];
    if (button) {
      this.modeButtons.setCheck(button.button);
    }
  }
  async show() {
    await super.show(AppScene.frontMenuContainer);
    TweenLite.killTweensOf(this.backAssetBottom);
    for (let buttonKey in this.buttons) {
      this.buttons[buttonKey].button.view.visible = true;
      this.buttons[buttonKey].activate();
    }
    this.modeButtons.addListener(UIComEvent.CHANGE, this.onChange, this);
    this.optionsButton.addListener(UIComEvent.TAP, MainMenu.onOptions, this);
    this.backAssetBottom.y = AppScene.centerY;
    TweenLite.to(this.backAssetBottom, 0.3, {
      y: AppScene.centerY - this.backAssetBottom.height + 5,
    });
    if (this.modeButtons.active) {
      this.titleComp.show();
    } else {
      this.titleComp.hide();
    }
    this.optionsButton.view.visible = true;
  }
  async hide() {
    this.isShow = false;
    for (let buttonKey in this.buttons) {
      this.buttons[buttonKey].deactivate();
    }
    this.titleComp.hide();
    TweenLite.killTweensOf(this.backAssetBottom);
    TweenLite.to(this.backAssetBottom, 0.3, {
      y: AppScene.centerY,
    });
    this.modeButtons.removeListener(UIComEvent.CHANGE, this.onChange, this);
    this.optionsButton.removeListener(UIComEvent.TAP, MainMenu.onOptions, this);
    return super.hide();
  }
  static MODES = [AppMode.MENU_CARD_INFO, AppMode.MENU_BATTLE, AppMode.MENU_SHOP, AppMode.MENU_MANAGER];
  static BUTTON_WIDTH = 200;
}
