export class GameMode {
  constructor(key) {
    this.key = key;
  }
  equals(other) {
    return this.key == other.key;
  }
  static UNDEFINED = new GameMode("undefined");
  static SERVICE_WORK = new GameMode("service_work");
  static MENU_BATTLE = new GameMode("menu_battle");
  static MENU_SHOP = new GameMode("menu_shop");
  static MENU_MANAGER = new GameMode("menu_manager");
  static MENU_CARD_INFO = new GameMode("menu_item_info");
  static MENU_RACES = new GameMode("menu_manager_races");
  static WORLD_MAP = new GameMode("world_map");
  static MENU_OPEN_LOOT = new GameMode("menu_openloot");
  static MENU_NEW_LEVEL = new GameMode("menu_new_level");
  static REPLAY = new GameMode("replay");
  static MENU_LEAGUES = new GameMode("menu_leagues");
  static MENU_RATINGS = new GameMode("menu_ratings");
  static WAITING = new GameMode("waiting");
  static GAME = new GameMode("game");
  static GAME_OVER = new GameMode("game_over");
  static CHAT = new GameMode("chat");
}
