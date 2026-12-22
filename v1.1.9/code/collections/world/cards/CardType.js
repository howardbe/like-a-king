export class CardType {
  constructor(key, isCell, name, unnamed, unnamed2) {
    this.key = key;
    this.name = name;
    this.managerIcon = unnamed2 ? unnamed2 : this.managerIcon;
    this.closedBack = unnamed ? unnamed : this.closedBack;
    this.isCell = isCell;
    CardType.collection[key] = this;
    if (isCell) {
      CardType.toCells.push(this);
    } else {
      null;
    }
  }
  equals(other) {
    return this.key == other.key;
  }
  static getByKey(cardType) {
    return CardType.collection[cardType];
  }
  static collection = [];
  static toCells = [];
  static CASTLE = new CardType("castle", false, "CARD_TYPE_CASTLE", "closedCardFront_base.png");
  static MINE = new CardType("mine", true, "CARD_TYPE_MINE", "closedCardFront_base.png", "cardTypeIcon_mine.png");
  static TOWER = new CardType("tower", true, "CARD_TYPE_TOWER", "closedCardFront_tower.png", "cardTypeIcon_towers.png");
  static MELEE = new CardType(
    "melee",
    true,
    "CARD_TYPE_MELEE",
    "closedCardFront_barracks.png",
    "cardTypeIcon_melee.png",
  );
  static RANGE = new CardType(
    "range",
    true,
    "CARD_TYPE_RANGE",
    "closedCardFront_barracks.png",
    "cardTypeIcon_range.png",
  );
  static DECOR = new CardType("decor", false, "CARD_TYPE_DECOR");
  static UNIT = new CardType("unit", false, "CARD_TYPE_UNIT");
  static BULLET = new CardType("bullet", false, "CARD_TYPE_BULLET");
}
