export class AppMode {
  constructor(key) {
    this.key = key;
  }
  equals(other) {
    return this.key == other.key;
  }
  static UNDEFINED = new AppMode("undefined");
  static MENU_BATTLE = new AppMode("menu_battle");
  static MENU_SHOP = new AppMode("menu_shop");
  static MENU_SHOP_INFO = new AppMode("menu_shop_info");
  static MENU_MANAGER = new AppMode("menu_manager");
  static MENU_MANAGER_INFO = new AppMode("menu_manager_info");
  static MENU_CARD_INFO = new AppMode("menu_item_info");
  static MENU_OPEN_LOOT = new AppMode("menu_openloot");
  static MENU_NEW_LEVEL = new AppMode("menu_new_level");
  static GAME = new AppMode("game");
  static GAME_OVER = new AppMode("game_over");
  static CAMPAIGN = new AppMode("campaign");
  static SEASON = new AppMode("season");
}
