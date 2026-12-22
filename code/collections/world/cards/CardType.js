export class CardType {
  constructor(key, isCell, name, a) {
    this.key = key;
    this.name = name;
    this.managerIcon = a || this.managerIcon;
    this.isCell = isCell;
    CardType.collection[key] = this;
    if (isCell) {
      CardType.toCells.push(this);
    }
  }
  equals(other) {
    return this.key == other.key;
  }
  static getByKey(key) {
    return CardType.collection[key];
  }
  static collection = [];
  static toCells = [];
  static CASTLE = new CardType("castle", false, "CARD_TYPE_CASTLE");
  static MINE = new CardType("mine", true, "CARD_TYPE_MINE", "cardTypeIcon_mine.png");
  static TOWER = new CardType("tower", true, "CARD_TYPE_TOWER", "cardTypeIcon_towers.png");
  static MELEE = new CardType("melee", true, "CARD_TYPE_MELEE", "cardTypeIcon_melee.png");
  static RANGE = new CardType("range", true, "CARD_TYPE_RANGE", "cardTypeIcon_range.png");
  static DECOR = new CardType("decor", false, "CARD_TYPE_DECOR");
  static UNIT = new CardType("unit", false, "CARD_TYPE_UNIT");
  static BULLET = new CardType("bullet", false, "CARD_TYPE_BULLET");
}
