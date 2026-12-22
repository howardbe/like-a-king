export class CardCategoryStructure {
  constructor(e) {
    this.id = e.id;
    this.power = e.power;
    this.exp = e.exp;
    this.uexp = e.uexp;
    this.price = e.price;
    this.shopPrice = e.shopPrice;
    this.levelsCount = this.power ? this.power.length : 0;
    this.icon = CardCategoryStructure.CONF[this.id].icon;
    this.colorIcon = CardCategoryStructure.CONF[this.id].levelBack;
    this.color = CardCategoryStructure.CONF[this.id].color;
    this.name = CardCategoryStructure.CONF[this.id].name;
    this.nameShort = CardCategoryStructure.CONF[this.id].nameShort;
    this.hintBack = CardCategoryStructure.CONF[this.id].hintBack;
    this.extraloot = e.extraloot;
  }
  getPower(level) {
    return this.power[level - 1];
  }
  getUExp(level) {
    return this.uexp[level - 1];
  }
  getExp(level) {
    return this.exp[level - 1];
  }
  getPrice(e) {
    return this.price[e - 1];
  }
  getShopPrice(e) {
    return this.shopPrice[e - 1];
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
      hintBack: "lootHintBack_category1.png",
    },
    2: {
      icon: "cardCategoryIcon2.png",
      levelBack: "cardLevel_c2.png",
      name: "CARD_CATEGORY_UNUSUAL",
      nameShort: "CARD_CATEGORY_UNUSUAL_SHORT",
      color: 4502256,
      hintBack: "lootHintBack_category2.png",
    },
    3: {
      icon: "cardCategoryIcon3.png",
      levelBack: "cardLevel_c3.png",
      name: "CARD_CATEGORY_EPIC",
      nameShort: "CARD_CATEGORY_EPIC_SHORT",
      color: 9397223,
      hintBack: "lootHintBack_category3.png",
    },
    4: {
      icon: "cardCategoryIcon4.png",
      levelBack: "cardLevel_c4.png",
      name: "CARD_CATEGORY_LEGENDARY",
      nameShort: "CARD_CATEGORY_LEGENDARY_SHORT",
      color: 16748602,
      hintBack: "lootHintBack_category4.png",
    },
  };
}
