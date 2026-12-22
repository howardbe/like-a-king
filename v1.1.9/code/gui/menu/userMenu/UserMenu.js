import { BaseMenu } from "../BaseMenu.js";
import { GameMode } from "../../../main/GameMode.js";
import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { AppMenu } from "../AppMenu.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { ResourceType } from "../../../collections/reources/ResourceType.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { UserResourcesEvent } from "../../../../../code/collections/user/userResources/UserResourcesEvent.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { NumericText } from "../../../../../code/com/valsap/ui/NumericText.js";
import { Collections } from "../../../collections/Collections.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ShopMenu } from "../shopMenu/ShopMenu.js";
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
    nineSlicePlane.width = 190;
    container2.addChild(nineSlicePlane);
    resource = Collections.resources.getById(ResourceType.RUBY);
    sprite = new Sprite(Texture.fromImage(resource.icon));
    sprite.anchor.set(0.5);
    sprite.position.set(10, nineSlicePlane.height / 2);
    container2.addChild(sprite);
    sprite2 = new Sprite(Texture.fromImage("userMenu_plusButton.png"));
    sprite2.position.set(nineSlicePlane.width - sprite2.width / 2, nineSlicePlane.height / 2 - sprite2.height / 2);
    container2.addChild(sprite2);
    container2.cacheAsBitmap = true;
    this.crystalsField = new NumericText("", Fonts.USER_MENU_RESOURCES);
    this.crystalsField.x = 50;
    container.addChild(this.crystalsField);
    this.crystalsButton = new Button(container);
    this.crystalsButton.attachSound("snd_clickBase");
    this.container.addChild(this.crystalsButton.view);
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
    this.nameField = new BitmapText("", Fonts.USER_MENU_NAME);
    this.nameField.position.set(45, nineSlicePlane.height - 13);
    container.addChild(this.nameField);
    this.experienceButton.attachSound("snd_clickBase");
    this.experienceButton.createTip(GlobalScene.frontMenuContainer, 500);
    this.container.addChild(this.experienceButton.view);
    container = new Container();
    container2 = new Container();
    container.addChild(container2);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("userMenu_fieldBack.png"), 20, 30, 20, 30);
    nineSlicePlane.width = 240;
    container2.addChild(nineSlicePlane);
    container2.cacheAsBitmap = true;
    this.trophyButton = new Button(container);
    let sprite5 = new Sprite(Texture.fromImage("userMenu_trophyButton_lineFront.png"));
    sprite5.width = nineSlicePlane.width - 40;
    this.leagueBar = new ProgressBar(sprite5, null, 0.3, 30);
    this.leagueBar.isTween = true;
    this.leagueBar.position.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    container.addChild(this.leagueBar);
    let sprite6 = new Sprite(Texture.fromImage("userMenu_trophyButton_icon.png"));
    sprite6.position.set(-sprite6.width / 2 + 16, -3);
    container.addChild(sprite6);
    this.trophyField = new BitmapText("", Fonts.USER_MENU_TROPHY);
    this.trophyField.anchor = 1;
    this.trophyField.position.set(
      nineSlicePlane.width - 30,
      (nineSlicePlane.height + this.trophyField.textHeight) / 2 - 3,
    );
    container.addChild(this.trophyField);
    this.trophyButton.attachSound("snd_clickBase");
    this.container.addChild(this.trophyButton.view);
    this.trophyButton.createTip(GlobalScene.frontMenuContainer, 500);
  }
  async changeName() {
    this.nameField.text = ProcessManager.user.userName;
  }
  async refreshResources(unnamed) {
    if (!unnamed) {
      this.coinsField.setAnimCount(ProcessManager.user.resources.getByType(ResourceType.COINS).count);
      this.crystalsField.setAnimCount(ProcessManager.user.resources.getByType(ResourceType.RUBY).count);
    } else if (unnamed.id == ResourceType.COINS) {
      this.coinsField.setAnimCount(unnamed.count);
    } else if (unnamed.id == ResourceType.RUBY) {
      this.crystalsField.setAnimCount(unnamed.count);
    }
  }
  async refreshExperience() {
    let level = Collections.levels.getById(ProcessManager.user.level);
    if (level.exp) {
      this.experienceField.setAnimCount(ProcessManager.user.exp, 0.5, "%s/" + MathUtils.nbrToStr(level.exp));
      this.experienceBar.value = (ProcessManager.user.exp / level.exp) * 100;
      this.experienceButton.setTipValue(
        sprintf.sprintf(Locale.getByKey(LocaleMap.USER_MENU_EXPERIENCE_TIP), ProcessManager.user.exp, level.exp),
      );
    } else {
      this.experienceBar.value = 100;
      this.experienceField.setText(Locale.getByKey(LocaleMap.USER_MENU_LVL_MAX));
      this.experienceButton.setTipValue(Locale.getByKey(LocaleMap.USER_MENU_LVL_MAX));
    }
    this.levelField.text = ProcessManager.user.level.toString();
  }
  async refreshTrophy() {
    this.trophyField.text = ProcessManager.user.trophy.toString();
    let unnamed = ProcessManager.user.league.to ? ProcessManager.user.league.to - ProcessManager.user.trophy : 0;
    this.trophyButton.setTipValue(
      sprintf.sprintf(Locale.getByKey(LocaleMap.USER_MENU_TROPHY_TIP), unnamed ? unnamed : "0"),
    );
  }
  async refreshLeague(league) {
    this.leagueBar.value = league.to ? (ProcessManager.user.trophy / (league.to - league.from)) * 100 : 100;
  }
  static onCoinsShow() {
    ShopMenu.setFocus(ResourceType.COINS);
    ProcessManager.setMode(GameMode.MENU_SHOP).catch((error) => {
      Logger.warn(error);
    });
  }
  static onRubyShow() {
    ShopMenu.setFocus(ResourceType.RUBY);
    ProcessManager.setMode(GameMode.MENU_SHOP).catch((error) => {
      Logger.warn(error);
    });
  }
  static openLeagues() {
    if (ProcessManager.user.isTutorialDone()) {
      ProcessManager.setMode(GameMode.MENU_LEAGUES).catch((error) => {
        Logger.warn(error);
      });
    }
  }
  async show() {
    await super.show(GlobalScene.frontMenuContainer);
    await this.refreshResources();
    await this.refreshExperience();
    await this.refreshTrophy();
    await this.changeName();
    await this.refreshLeague(ProcessManager.user.league);
    this.coinsButton.addListener(UIComEvent.TAP, UserMenu.onCoinsShow, this);
    this.crystalsButton.addListener(UIComEvent.TAP, UserMenu.onRubyShow, this);
    ProcessManager.user.resources.addListener(UserResourcesEvent.REFRESH, this.refreshResources, this);
    ProcessManager.user.addListener(UserEvent.EXPERIENCE, this.refreshExperience, this);
    ProcessManager.user.addListener(UserEvent.TROPHY, this.refreshTrophy, this);
    ProcessManager.user.addListener(UserEvent.USER_NAME, this.changeName, this);
    this.trophyButton.addListener(UIComEvent.TAP, UserMenu.openLeagues, this);
  }
  async hide() {
    await super.hide();
    this.coinsButton.removeListener(UIComEvent.TAP, UserMenu.onCoinsShow, this);
    this.crystalsButton.removeListener(UIComEvent.TAP, UserMenu.onRubyShow, this);
    ProcessManager.user.resources.removeListener(UserResourcesEvent.REFRESH, this.refreshResources, this);
    ProcessManager.user.removeListener(UserEvent.EXPERIENCE, this.refreshExperience, this);
    ProcessManager.user.removeListener(UserEvent.TROPHY, this.refreshTrophy, this);
    ProcessManager.user.removeListener(UserEvent.USER_NAME, this.changeName, this);
    this.trophyButton.removeListener(UIComEvent.TAP, UserMenu.openLeagues, this);
  }
  async onResize() {
    await super.onResize();
    this.crystalsButton.view.x = GlobalScene.centerX - AppMenu.BORDER.width - 100;
    this.coinsButton.view.x = this.crystalsButton.view.x - 310;
    this.experienceButton.view.x = AppMenu.BORDER.x - GlobalScene.centerX + 180;
    this.trophyButton.view.x = this.experienceButton.view.x + 300;
    this.experienceButton.view.y = this.trophyButton.view.y = AppMenu.BORDER.y + 30 - GlobalScene.centerY;
    this.coinsButton.view.y = this.crystalsButton.view.y = AppMenu.BORDER.y + 35 - GlobalScene.centerY;
  }
}
