export class QuestType {
  constructor(id, desc, icon) {
    this.id = id;
    this.desc = desc;
    this.icon = icon;
    QuestType.map[id] = this;
  }
  static getById(type) {
    return this.map[type];
  }
  static isPeriodic(id) {
    return this.PERIODIC_QUESTS.indexOf(id) != -1;
  }
  static isManual(unnamed) {
    return this.MANUAL_QUESTS.indexOf(unnamed) != -1;
  }
  static map = [];
  static DAILY_WIN = new QuestType("day_win", "Q_DAILY_WINS", "quest_ch0.png");
  static TIE = new QuestType("tie", "Q_TIE", "quest_ch0.png");
  static WINS = new QuestType("wins", "Q_WINS", "quest_ch0.png");
  static UPGRADE = new QuestType("upgrade", "Q_UPGRADE", "quest_ch0.png");
  static TROPHY = new QuestType("trophy", "Q_TROPHY", "quest_ch0.png");
  static BOX = new QuestType("box", "Q_BOX", "quest_ch0.png");
  static WIN_FOR_RACE = new QuestType("win_for_race", "Q_WIN_FOR_RACE", "quest_ch0.png");
  static DESTROY_BUILD = new QuestType("destroy_build", "Q_DESTROY_BUILD", "quest_ch0.png");
  static BUILD_TYPE_PER_GAME = new QuestType("build_type_per_game", "Q_BUILD_PER_GAME", "quest_ch0.png");
  static BUILD_CARD = new QuestType("build_card", "Q_BUILD_CARD", "quest_ch0.png");
  static DESTROY_OWN_BUILD = new QuestType("destroy_own_build", "Q_DESTROY_OWN_BUILD", "quest_ch0.png");
  static REMOVE_DECOR = new QuestType("remove_decor", "Q_REMOVE_DECOR", "quest_ch0.png");
  static WIN_WITHOUT = new QuestType("win_without", "Q_WIN_WITHOUT", "quest_ch0.png");
  static WIN_WITH_CARD = new QuestType("win_with_card", "Q_WIN_WITH_CARD", "quest_ch0.png");
  static DECK = new QuestType("deck", "Q_DECK", "quest_ch0.png");
  static VIRAL = new QuestType("vir", "Q_VIR_SOC", "quest_ch0.png");
  static PERIODIC_QUESTS = [QuestType.DAILY_WIN.id];
  static MANUAL_QUESTS = [QuestType.VIRAL.id];
}
