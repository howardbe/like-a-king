import { LocationsCollection } from "./world/locations/LocationsCollection.js";
import { CardsCollection } from "./world/cards/CardsCollection.js";
import { ResourcesCollection } from "./reources/ResourcesCollection.js";
import { RacesCollection } from "./world/races/RacesCollection.js";
import { LootboxCollection } from "./loots/LootboxCollection.js";
import { LevelsCollection } from "./levels/LevelsCollection.js";
import { EmojiCollection } from "./emoji/EmojiCollection.js";
import { SoundsCollection } from "./sounds/SoundsCollection.js";
import { CardCategoryCollection } from "./world/cards/CardCategoryCollection.js";
import { OffersCollection } from "./offers/OffersCollection.js";
import { CampaignsCollection } from "./campaigns/CampaignsCollection.js";
import { SeasonsCollection } from "./seasons/SeasonsCollection.js";
import { KingsCollection } from "./world/races/KingsCollection.js";
import { StaticStore } from "../com/valsap/net/sources/StaticStore.js";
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
    this._emoji = new EmojiCollection();
    this._sounds = new SoundsCollection();
    this._cardCategoryes = new CardCategoryCollection();
    this._offers = new OffersCollection();
    this._campaigns = new CampaignsCollection();
    this._seasons = new SeasonsCollection();
    this._kings = new KingsCollection();
  }
  static get instance() {
    this._instance ||= new Collections();
    return this._instance;
  }
  async init() {
    await this._levels.init(StaticStore.getResource("conf_levels").data);
    await this._races.init(StaticStore.getResource("conf_races").data);
    await this._locations.init(StaticStore.getResource("conf_locations").data);
    await this._cardCategoryes.init(StaticStore.getResource("conf_cardCategory").data);
    await this._resources.init(StaticStore.getResource("conf_resources").data);
    await this._loots.init(StaticStore.getResource("conf_loots").data);
    await this._offers.init(StaticStore.getResource("conf_offers").data);
    await this._emoji.init(StaticStore.getResource("conf_emoji").data);
    await this._cards.init(StaticStore.getResource("conf_cards").data);
    await this._campaigns.init(StaticStore.getResource("conf_scenary").data);
    await this._seasons.init(StaticStore.getResource("conf_seasons").data);
    await this._kings.init(StaticStore.getResource("conf_kings").data);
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
  static get emoji() {
    return Collections.instance._emoji;
  }
  static get offers() {
    return Collections.instance._offers;
  }
  static get sounds() {
    return Collections.instance._sounds;
  }
  static get campaigns() {
    return Collections.instance._campaigns;
  }
  static get seasons() {
    return Collections.instance._seasons;
  }
  static get kings() {
    return Collections.instance._kings;
  }
}
