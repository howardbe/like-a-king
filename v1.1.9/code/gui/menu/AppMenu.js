import { GameMode } from "../../main/GameMode.js";
import { MainMenu } from "./mainMenu/MainMenu.js";
import { ActionsMenu } from "./actionsMenu/ActionsMenu.js";
import { WaitingMenu } from "./waitingMenu/WaitingMenu.js";
import { UserMenu } from "./userMenu/UserMenu.js";
import { BattleMenu } from "./battleMenu/BattleMenu.js";
import { ManagerMenu } from "./managerMenu/ManagerMenu.js";
import { ShopMenu } from "./shopMenu/ShopMenu.js";
import { ClansMenu } from "./clansMenu/ClansMenu.js";
import { RacesMenu } from "./racesMenu/RacesMenu.js";
import { CardInfoMenu } from "./cardInfoMenu/CardInfoMenu.js";
import { ShowLootMenu } from "./showLootMenu/ShowLootMenu.js";
import { HomeMenu } from "./homeMenu/HomeMenu.js";
import { NewLevelMenu } from "./newLevelMenu/NewLevelMenu.js";
import { GameOverMenu } from "./gameOverMenu/GameOverMenu.js";
import { GameMenu } from "./gameMenu/GameMenu.js";
import { ReplaysMenu } from "./replaysMenu/ReplaysMenu.js";
import { CupMenu } from "./cupMenu/CupMenu.js";
import { ThroneMenuBack } from "./backgrounds/ThroneMenuBack.js";
import { MenuBordersAsset } from "./backgrounds/MenuBordersAsset.js";
import { EmojiMenu } from "./emojiMenu/EmojiMenu.js";
import { ServiceMenu } from "./serviceMenu/ServiceMenu.js";
import { LeaguesMenu } from "./leaguesMenu/LeaguesMenu.js";
import { OffersMenu } from "./offersMenu/OffersMenu.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { ChatMenu } from "./chatMenu/ChatMenu.js";
import { ManagerMenuBack } from "./backgrounds/ManagerMenuBack.js";
import { EventsMenuBack } from "./backgrounds/EventsMenuBack.js";
import { WorldMapMenu } from "./mapMenu/WorldMapMenu.js";
const Rectangle = PIXI.Rectangle;
export class AppMenu {
  constructor() {
    this.newLevelMenu = new NewLevelMenu([GameMode.MENU_NEW_LEVEL]);
    this.managerMenu = new ManagerMenu([GameMode.MENU_MANAGER]);
    this.mainMenu = new MainMenu([
      GameMode.WORLD_MAP,
      GameMode.MENU_CARD_INFO,
      GameMode.MENU_BATTLE,
      GameMode.MENU_SHOP,
      GameMode.MENU_MANAGER,
      GameMode.MENU_LEAGUES,
      GameMode.MENU_RATINGS,
      GameMode.MENU_RACES,
    ]);
    this.homeMenu = new HomeMenu([GameMode.MENU_BATTLE]);
    this.actionsMenu = new ActionsMenu([GameMode.GAME]);
    this.emojiMenu = new EmojiMenu([GameMode.GAME]);
    this.waitingMenu = new WaitingMenu([GameMode.WAITING]);
    this.userMenu = new UserMenu([
      GameMode.MENU_CARD_INFO,
      GameMode.MENU_BATTLE,
      GameMode.MENU_SHOP,
      GameMode.MENU_MANAGER,
      GameMode.MENU_LEAGUES,
      GameMode.MENU_RATINGS,
      GameMode.MENU_RACES,
    ]);
    this.battleMenu = new BattleMenu([GameMode.MENU_BATTLE]);
    this.openLootMenu = new ShowLootMenu([GameMode.MENU_OPEN_LOOT]);
    this.clansMenu = new ClansMenu([]);
    this.shopMenu = new ShopMenu([GameMode.MENU_SHOP]);
    this.cardInfoMenu = new CardInfoMenu([GameMode.MENU_CARD_INFO]);
    this.racesMenu = new RacesMenu([GameMode.MENU_RACES]);
    this.gameOverMenu = new GameOverMenu([GameMode.GAME_OVER]);
    this.gameMenu = new GameMenu([GameMode.GAME]);
    this.replaysMenu = new ReplaysMenu([GameMode.REPLAY]);
    this.leaguesMenu = new LeaguesMenu([GameMode.MENU_LEAGUES]);
    this.serviceMenu = new ServiceMenu([GameMode.SERVICE_WORK]);
    this.offersMenu = new OffersMenu([GameMode.MENU_BATTLE]);
    this.chatMenu = new ChatMenu([GameMode.CHAT]);
    this.cupsMenu = new CupMenu([GameMode.MENU_RATINGS]);
    this.mapMenu = new WorldMapMenu([GameMode.WORLD_MAP]);
    this.throneBack = new ThroneMenuBack([GameMode.MENU_BATTLE]);
    this.bordersAsset = new MenuBordersAsset([GameMode.MENU_LEAGUES, GameMode.MENU_BATTLE, GameMode.MENU_RATINGS]);
    this.managerBack = new ManagerMenuBack([GameMode.MENU_MANAGER, GameMode.MENU_CARD_INFO, GameMode.MENU_RACES]);
    this.eventsBack = new EventsMenuBack([GameMode.MENU_RATINGS]);
    this.menuList = [
      this.throneBack,
      this.managerBack,
      this.chatMenu,
      this.bordersAsset,
      this.newLevelMenu,
      this.managerMenu,
      this.mainMenu,
      this.homeMenu,
      this.actionsMenu,
      this.emojiMenu,
      this.waitingMenu,
      this.userMenu,
      this.battleMenu,
      this.openLootMenu,
      this.clansMenu,
      this.shopMenu,
      this.cardInfoMenu,
      this.serviceMenu,
      this.racesMenu,
      this.gameOverMenu,
      this.gameMenu,
      this.replaysMenu,
      this.eventsBack,
      this.leaguesMenu,
      this.offersMenu,
      this.cupsMenu,
      this.mapMenu,
    ];
  }
  async init() {
    for (let menuListItem of this.menuList) {
      await menuListItem.init().catch((error) => {
        Logger.warn("Init menu error:", error, menuListItem.constructor.name);
      });
    }
    for (let menuListItem2 of this.menuList) {
      await menuListItem2.prepare();
    }
    await this.onResize().catch((error2) => {
      Logger.warn("Resize app menu error:", error2);
    });
  }
  async setGameMode(mode) {
    for (let menuListItem of this.menuList) {
      await menuListItem.setGameMode(mode).catch((error) => {
        Logger.warn("Menu change mode error:", error, menuListItem.constructor.name);
      });
    }
  }
  async onResize() {
    for (let menuListItem of this.menuList) {
      if (menuListItem.isInit) {
        await menuListItem.onResize().catch((error) => {
          Logger.warn("Menu resize error:", error);
        });
      }
    }
  }
  static BORDER = new Rectangle(25, 15, 25, 15);
}
