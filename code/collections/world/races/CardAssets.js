export class CardAssets {
  constructor(ingame, fronts, nameBacks) {
    this.fronts = fronts;
    this.nameBacks = nameBacks;
    this.ingame = ingame;
  }
  getCardBack(structure, t = false) {
    if (structure.category) {
      return this.fronts[structure.category.id];
    } else {
      return this.fronts[1];
    }
  }
  getNameBack(structure) {
    return this.nameBacks[structure.cardType.key];
  }
  getIngame(key) {
    if (key) {
      return this.ingame[key];
    } else {
      return this.ingame.base;
    }
  }
  static BASE = new CardAssets(
    {
      mine: "gameActionsMenu_mineCard_human.png",
      tower: "gameActionsMenu_towerCard_human.png",
      range: "gameActionsMenu_rangeCard_human.png",
      melee: "gameActionsMenu_meleeCard_human.png",
      base: "gameActionsMenu_baseCard.png",
    },
    {
      1: "cardFront_common.png",
      2: "cardFront_rare.png",
      3: "cardFront_epic.png",
      4: "cardFront_legendary.png",
    },
    {
      castle: "cardNameBack_base.png",
      mine: "cardNameBack_base.png",
      tower: "cardNameBack_base.png",
      range: "cardNameBack_base.png",
      melee: "cardNameBack_base.png",
    },
  );
}
