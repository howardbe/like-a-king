export class CardCategoryStructure {
  constructor(list) {
    this.id = list.id;
    this.sort = list.sort;
    this.exp = list.exp;
    this.uexp = list.uexp;
    this.price = list.price;
    this.levelsCount = this.sort.length;
    this.icon = CardCategoryStructure.CONF[this.id].icon;
    this.colorIcon = CardCategoryStructure.CONF[this.id].levelBack;
    this.color = CardCategoryStructure.CONF[this.id].color;
    this.name = CardCategoryStructure.CONF[this.id].name;
    this.nameShort = CardCategoryStructure.CONF[this.id].nameShort;
  }
  getSort(level) {
    return this.sort[level - 1];
  }
  getUExp(level) {
    return this.uexp[level - 1];
  }
  getExp(level) {
    return this.exp[level - 1];
  }
  getPrice(unnamed) {
    return this.price[unnamed - 1];
  }
  isEqual(cardCategorye) {
    return this.id == cardCategorye.id;
  }
  static USUAL = 1;
  static UNUSUAL = 2;
  static EPIC = 3;
  static LEGENDARY = 4;
  static CONF = {
    1: {
      icon: "cardCategoryIcon1.png",
      levelBack: "cardLevel_c1.png",
      name: "CARD_CATEGORY_USUAL",
      nameShort: "CARD_CATEGORY_USUAL_SHORT",
      color: 12105912,
    },
    2: {
      icon: "cardCategoryIcon2.png",
      levelBack: "cardLevel_c2.png",
      name: "CARD_CATEGORY_UNUSUAL",
      nameShort: "CARD_CATEGORY_UNUSUAL_SHORT",
      color: 4502256,
    },
    3: {
      icon: "cardCategoryIcon3.png",
      levelBack: "cardLevel_c3.png",
      name: "CARD_CATEGORY_EPIC",
      nameShort: "CARD_CATEGORY_EPIC_SHORT",
      color: 9397223,
    },
    4: {
      icon: "cardCategoryIcon4.png",
      levelBack: "cardLevel_c4.png",
      name: "CARD_CATEGORY_LEGENDARY",
      nameShort: "CARD_CATEGORY_LEGENDARY_SHORT",
      color: 16748602,
    },
  };
}
