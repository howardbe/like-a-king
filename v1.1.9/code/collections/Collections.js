import { LocationsCollection } from "./world/locations/LocationsCollection.js";
import { CardsCollection } from "./world/cards/CardsCollection.js";
import { ResourcesCollection } from "./reources/ResourcesCollection.js";
import { RacesCollection } from "./world/races/RacesCollection.js";
import { LootboxCollection } from "./loots/LootboxCollection.js";
import { LevelsCollection } from "./levels/LevelsCollection.js";
import { ReplaysCollection } from "./replays/ReplaysCollection.js";
import { QuestCollection } from "./quests/QuestCollection.js";
import { CupsCollection } from "./cups/CupsCollection.js";
import { EmojiCollection } from "./emoji/EmojiCollection.js";
import { SoundsCollection } from "./sounds/SoundsCollection.js";
import { LeagueCollection } from "./league/LeagueCollection.js";
import { CardCategoryCollection } from "../../../code/collections/world/cards/CardCategoryCollection.js";
import { OffersCollection } from "./offers/OffersCollection.js";
import { SharesCollection } from "./shares/SharesCollection.js";
import { SalesCollection } from "./offers/SalesCollection.js";
import { LoyaltyCollection } from "./loyalty/LoyaltyCollection.js";
export class Collections {
  constructor() {
    if (Collections._instance) {
      throw new Error("Collections create error.");
    }
    this._locations = new LocationsCollection();
    this._cards = new CardsCollection();
    this._resources = new ResourcesCollection();
    this._races = new RacesCollection();
    this._loots = new LootboxCollection();
    this._levels = new LevelsCollection();
    this._replays = new ReplaysCollection();
    this._quests = new QuestCollection();
    this._cups = new CupsCollection();
    this._emoji = new EmojiCollection();
    this._sounds = new SoundsCollection();
    this._leagues = new LeagueCollection();
    this._cardCategoryes = new CardCategoryCollection();
    this._offers = new OffersCollection();
    this._loyalty = new LoyaltyCollection();
    this._shares = new SharesCollection();
    this._sales = new SalesCollection();
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new Collections();
    }
    return this._instance;
  }
  static get locations() {
    return Collections.instance._locations;
  }
  static get cards() {
    return Collections.instance._cards;
  }
  static get cardCategoryes() {
    return Collections.instance._cardCategoryes;
  }
  static get resources() {
    return Collections.instance._resources;
  }
  static get races() {
    return Collections.instance._races;
  }
  static get loots() {
    return Collections.instance._loots;
  }
  static get levels() {
    return Collections.instance._levels;
  }
  static get replays() {
    return Collections.instance._replays;
  }
  static get quests() {
    return Collections.instance._quests;
  }
  static get cups() {
    return Collections.instance._cups;
  }
  static get emoji() {
    return Collections.instance._emoji;
  }
  static get leagues() {
    return Collections.instance._leagues;
  }
  static get offers() {
    return Collections.instance._offers;
  }
  static get loyalty() {
    return Collections.instance._loyalty;
  }
  static get sounds() {
    return Collections.instance._sounds;
  }
  static get shares() {
    return Collections.instance._shares;
  }
  static get sales() {
    return Collections.instance._sales;
  }
}
