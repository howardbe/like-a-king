import { AppMode } from "../../main/AppMode.js";
import { MainMenu } from "./mainMenu/MainMenu.js";
import { ActionsMenu } from "./actionsMenu/ActionsMenu.js";
import { UserMenu } from "./userMenu/UserMenu.js";
import { HomeMenu } from "./homeMenu/HomeMenu.js";
import { ManagerMenu } from "./managerMenu/ManagerMenu.js";
import { ShopMenu } from "./shopMenu/ShopMenu.js";
import { ShowLootMenu } from "./showLootMenu/ShowLootMenu.js";
import { NewLevelMenu } from "./newLevelMenu/NewLevelMenu.js";
import { GameOverMenu } from "./gameOverMenu/GameOverMenu.js";
import { GameMenu } from "./gameMenu/GameMenu.js";
import { ThroneMenuBack } from "./backgrounds/ThroneMenuBack.js";
import { MenuBordersAsset } from "./backgrounds/MenuBordersAsset.js";
import { EmojiMenu } from "./actionsMenu/emojiMenu/EmojiMenu.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { SeasonMenu } from "./seasonMenu/SeasonMenu.js";
import { CampaignMenu } from "./campaignMenu/CampaignMenu.js";
const Rectangle = PIXI.Rectangle;
export class AppMenu {
  constructor() {
    this.newLevelMenu = new NewLevelMenu([AppMode.MENU_NEW_LEVEL]);
    this.managerMenu = new ManagerMenu([AppMode.MENU_MANAGER, AppMode.MENU_MANAGER_INFO]);
    this.mainMenu = new MainMenu(
      [AppMode.MENU_CARD_INFO, AppMode.MENU_BATTLE, AppMode.MENU_SHOP, AppMode.MENU_MANAGER],
      false,
      false,
    );
    this.actionsMenu = new ActionsMenu([AppMode.GAME]);
    this.emojiMenu = new EmojiMenu([AppMode.GAME]);
    this.userMenu = new UserMenu(
      [
        AppMode.MENU_SHOP_INFO,
        AppMode.MENU_CARD_INFO,
        AppMode.MENU_MANAGER_INFO,
        AppMode.MENU_BATTLE,
        AppMode.MENU_SHOP,
        AppMode.MENU_MANAGER,
      ],
      false,
      false,
    );
    this.homeMenu = new HomeMenu([AppMode.MENU_BATTLE], false, false);
    this.openLootMenu = new ShowLootMenu([AppMode.MENU_OPEN_LOOT]);
    this.shopMenu = new ShopMenu([AppMode.MENU_SHOP, AppMode.MENU_SHOP_INFO], false, false);
    this.gameOverMenu = new GameOverMenu([AppMode.GAME_OVER]);
    this.gameMenu = new GameMenu([AppMode.GAME]);
    this.seasonMenu = new SeasonMenu([AppMode.SEASON], false, false);
    this.mapMenu = new CampaignMenu([AppMode.CAMPAIGN], false, false);
    this.throneBack = new ThroneMenuBack([AppMode.MENU_BATTLE], false, false);
    this.bordersAsset = new MenuBordersAsset([AppMode.MENU_BATTLE]);
    this.menuList = [
      this.seasonMenu,
      this.mapMenu,
      this.throneBack,
      this.bordersAsset,
      this.newLevelMenu,
      this.managerMenu,
      this.mainMenu,
      this.actionsMenu,
      this.emojiMenu,
      this.userMenu,
      this.homeMenu,
      this.openLootMenu,
      this.shopMenu,
      this.gameOverMenu,
      this.gameMenu,
    ];
  }
  async init() {
    for (let menuListItem of this.menuList) {
      if (menuListItem.defaultInit) {
        await menuListItem.init().catch((error) => {
          Logger.warn("Init menu error:", error, menuListItem.constructor.name);
        });
      }
    }
    for (let menuListItem2 of this.menuList) {
      await menuListItem2.prepare();
    }
    await this.onResize().catch((error2) => {
      Logger.warn("Resize app menu error:", error2);
    });
  }
  async setGameMode(gameMode) {
    for (let menuListItem of this.menuList) {
      await menuListItem.setGameMode(gameMode).catch((error) => {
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
