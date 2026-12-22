import { Collections } from "../Collections.js";
const Point = PIXI.Point;
export class CampaignLevelStructure {
  constructor(campaign, point, displayId = "") {
    this.id = point.id;
    this.campaign = campaign;
    this.location = point.location;
    this.displayId = displayId;
    this.position = new Point(point.x, point.y);
    this.ai = [];
    for (let aiItem of point.ai) {
      this.ai.push(new CampaignLevelAI(aiItem));
    }
    this.loot = point.loot ? point.loot : [];
  }
}
export class CampaignLevelAI {
  constructor(aiItem) {
    this.fp = 0;
    this.ai = aiItem.ai;
    this.name = aiItem.name;
    this.king = aiItem.king;
    this.level = aiItem.level;
    this.power = aiItem.power ? aiItem.power : 1;
    this.resources = aiItem.resources;
    this.deck = aiItem.deck;
  }
  testDeck() {
    if (!this.deck) {
      return;
    }
    let card;
    for (let deckItem of this.deck) {
      card = Collections.cards.getById(deckItem.id, deckItem.lvl);
      if (!card) {
        console.log("Bad AI Config card:", deckItem.id);
      }
      this.fp += card.power;
    }
    if (["h_king_1", "o_king_1"].indexOf(this.king) == -1) {
      console.log("Bad AI Config king:", this.king);
    }
  }
}
