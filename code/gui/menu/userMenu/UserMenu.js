import { BaseMenu } from "../BaseMenu.js";
import { AppMode } from "../../../main/AppMode.js";
import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { AppMenu } from "../AppMenu.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { ResourceType } from "../../../collections/reources/ResourceType.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { UserResourcesEvent } from "../../../collections/user/userResources/UserResourcesEvent.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { NumericText } from "../../../com/valsap/ui/NumericText.js";
import { Collections } from "../../../collections/Collections.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ShopMenu } from "../shopMenu/ShopMenu.js";
import { Config } from "../../../collections/Config.js";
import { SocProvider } from "../../../com/valsap/soc/SocProvider.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
export class UserMenu extends BaseMenu {
  async init() {
    await super.init();
    let container = new Container();
    let container2 = new Container();
    container.addChild(container2);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("userMenu_fieldBack.png"), 20, 30, 20, 30);
    nineSlicePlane.width = 230;
    container2.addChild(nineSlicePlane);
    let resource = Collections.resources.getById(ResourceType.COINS);
    let sprite = new Sprite(Texture.fromImage(resource.icon));
    sprite.anchor.set(0.5);
    sprite.position.set(0, nineSlicePlane.height / 2);
    container2.addChild(sprite);
    let sprite2 = new Sprite(Texture.fromImage("userMenu_plusButton.png"));
    sprite2.position.set(nineSlicePlane.width - sprite2.width / 2, nineSlicePlane.height / 2 - sprite2.height / 2);
    container2.addChild(sprite2);
    container2.cacheAsBitmap = true;
    this.coinsButton = new Button(container);
    this.coinsField = new NumericText("", Fonts.USER_MENU_RESOURCES);
    this.coinsField.position.set(50, 0);
    container.addChild(this.coinsField);
    this.coinsButton.attachSound("snd_clickBase");
    this.container.addChild(this.coinsButton.view);
    container = new Container();
    container2 = new Container();
    container.addChild(container2);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("userMenu_fieldBack.png"), 20, 30, 20, 30);
    nineSlicePlane.width = 250;
    container2.addChild(nineSlicePlane);
    this.experienceButton = new Button(container);
    let sprite3 = new Sprite(Texture.fromImage("userMenu_experienceButton_expLineFront.png"));
    sprite3.width = nineSlicePlane.width - 40;
    this.experienceBar = new ProgressBar(sprite3, null, 0.3, 30);
    this.experienceBar.isTween = true;
    this.experienceBar.position.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    container.addChild(this.experienceBar);
    this.experienceField = new NumericText("", Fonts.USER_MENU_EXP);
    this.experienceField.anchor = 1;
    this.experienceField.position.set(nineSlicePlane.width - 30, nineSlicePlane.height - 10);
    container.addChild(this.experienceField);
    let sprite4 = new Sprite(Texture.fromImage("userMenu_experienceButton_levelBack.png"));
    sprite4.anchor.set(0.5, 0.5);
    sprite4.position.set(0, nineSlicePlane.height / 2 + 12);
    container.addChild(sprite4);
    container2.cacheAsBitmap = true;
    this.levelField = new BitmapText("", Fonts.USER_MENU_LEVEL);
    this.levelField.anchor = 0.5;
    this.levelField.position.set(sprite4.x, sprite4.y - 10);
    container.addChild(this.levelField);
    this.experienceButton.attachSound("snd_clickBase");
    this.experienceButton.createHint(AppScene.frontMenuContainer, 500);
    this.container.addChild(this.experienceButton.view);
    container = new Container();
    container2 = new Container();
    container.addChild(container2);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("userMenu_fieldBack.png"), 20, 30, 20, 30);
    nineSlicePlane.width = 260;
    container2.addChild(nineSlicePlane);
    container2.cacheAsBitmap = true;
    this.trophyButton = new Button(container);
    this.trophyButton.createHint(AppScene.frontMenuContainer, 500);
    let sprite5 = new Sprite(Texture.fromImage("yellowCrown.png"));
    sprite5.scale.set(0.75);
    sprite5.position.set(nineSlicePlane.width - 80, 5);
    container.addChild(sprite5);
    this.trophyField = new BitmapText("", Fonts.USER_MENU_TROPHY);
    this.trophyField.anchor = 1;
    this.trophyField.position.set(sprite5.x - 10, (nineSlicePlane.height + this.trophyField.textHeight) / 2 - 3);
    container.addChild(this.trophyField);
    this.trophyButton.attachSound("snd_clickBase");
    if (SocProvider.platform.key == "yandex") {
      this.container.addChild(this.trophyButton.view);
    }
  }
  async refreshResources(e) {
    if (e) {
      if (e.id == ResourceType.COINS) {
        this.coinsField.setAnimCount(e.count);
      }
    } else {
      this.coinsField.setAnimCount(ProcessManager.user.resources.getById(ResourceType.COINS).count);
    }
  }
  async refreshExperience() {
    let level = Collections.levels.getById(ProcessManager.user.level);
    if (level.exp) {
      this.experienceField.setAnimCount(ProcessManager.user.exp, 0.5, "%s/" + MathUtils.nbrToStr(level.exp));
      this.experienceBar.value = (ProcessManager.user.exp / level.exp) * 100;
      this.experienceButton.setHintValue(
        sprintf.sprintf(Locale.getByKey(LocaleMap.USER_MENU_EXPERIENCE_TIP), ProcessManager.user.exp, level.exp),
      );
    } else {
      this.experienceBar.value = 100;
      this.experienceField.setText(Locale.getByKey(LocaleMap.USER_MENU_LVL_MAX));
      this.experienceButton.setHintValue(Locale.getByKey(LocaleMap.USER_MENU_LVL_MAX));
    }
    this.levelField.text = ProcessManager.user.level.toString();
  }
  static onCoinsShow() {
    ShopMenu.setFocusResource(ResourceType.COINS);
    ProcessManager.setMode(AppMode.MENU_SHOP).catch((error) => {
      Logger.warn(error);
    });
  }
  async refreshTrophy() {
    this.trophyField.text = ProcessManager.user.trophy.toString();
  }
  async show() {
    await super.show(AppScene.frontMenuContainer);
    await this.refreshTrophy();
    await this.refreshResources();
    await this.refreshExperience();
    let localeItem = Locale.getByKey(LocaleMap.USER_MENU_TROPHY_INFO);
    if (!SocProvider.isSecure()) {
      localeItem += "\n\n" + Locale.getByKey(LocaleMap.USER_MENU_TROPHY_INFO_LOGIN);
    }
    this.trophyButton.setHintValue(localeItem);
    this.coinsButton.addListener(UIComEvent.TAP, UserMenu.onCoinsShow, this);
    this.experienceButton.addListener(UIComEvent.TAP, Config.changeAdminMode, this);
    ProcessManager.user.addListener(UserEvent.TROPHY, this.refreshTrophy, this);
    ProcessManager.user.resources.addListener(UserResourcesEvent.REFRESH, this.refreshResources, this);
    ProcessManager.user.addListener(UserEvent.EXPERIENCE, this.refreshExperience, this);
  }
  async hide() {
    await super.hide();
    this.experienceButton.removeListener(UIComEvent.TAP, Config.changeAdminMode, this);
    this.coinsButton.removeListener(UIComEvent.TAP, UserMenu.onCoinsShow, this);
    ProcessManager.user.removeListener(UserEvent.TROPHY, this.refreshTrophy, this);
    ProcessManager.user.resources.removeListener(UserResourcesEvent.REFRESH, this.refreshResources, this);
    ProcessManager.user.removeListener(UserEvent.EXPERIENCE, this.refreshExperience, this);
  }
  async onResize() {
    await super.onResize();
    this.coinsButton.view.x = AppScene.centerX - AppMenu.BORDER.width - 120;
    this.experienceButton.view.x = AppMenu.BORDER.x - AppScene.centerX + 180;
    this.experienceButton.view.y = this.trophyButton.view.y = AppMenu.BORDER.y + 30 - AppScene.centerY;
    this.coinsButton.view.y = AppMenu.BORDER.y + 35 - AppScene.centerY;
    this.trophyButton.view.x = this.experienceButton.view.x + 280;
  }
}
