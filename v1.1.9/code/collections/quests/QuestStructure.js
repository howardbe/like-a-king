import { QuestType } from "./QuestType.js";
import { Locale } from "../locale/Locale.js";
import { Collections } from "../Collections.js";
import * as sprintf from "sprintf";
import { CardType } from "../world/cards/CardType.js";
import { QuestDifficults } from "./QuestDifficults.js";
export class QuestStructure {
  constructor(id, unnamed) {
    this.id = id;
    this.qType = QuestType.getById(unnamed.type);
    this.prize = unnamed.prize;
    this.time = unnamed.time;
    this.value = unnamed.value;
    this.next = unnamed.next;
    this.manual = unnamed.manual;
    this.card = unnamed.card;
    this.cards = unnamed.cards;
    this.cardType = unnamed.cardType;
    this.box = unnamed.box;
    this.race = unnamed.race;
    this.league = unnamed.league;
    this.pt = unnamed.pt;
    this.dif = QuestDifficults.getById(unnamed.dif);
    let card;
    let cardTypeItem;
    switch (this.qType) {
      case QuestType.BOX:
        let loot = Collections.loots.getById(unnamed.box);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), loot.name, this.value);
        break;
      case QuestType.UPGRADE:
        card = Collections.cards.getById(unnamed.card);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), card.name, this.value);
        break;
      case QuestType.WIN_FOR_RACE:
        let race = Collections.races.getById(this.race);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), this.value, Locale.getByKey(race.name));
        break;
      case QuestType.WIN_WITH_CARD:
        card = Collections.cards.getById(unnamed.card);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), card.name, this.value);
        break;
      case QuestType.BUILD_CARD:
        card = Collections.cards.getById(unnamed.card);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), card.name, this.value);
        break;
      case QuestType.DESTROY_OWN_BUILD:
      case QuestType.BUILD_TYPE_PER_GAME:
        cardTypeItem = CardType.getByKey(this.cardType);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), this.value, Locale.getByKey(cardTypeItem.name));
        break;
      case QuestType.DESTROY_BUILD:
      case QuestType.WIN_WITHOUT:
        cardTypeItem = CardType.getByKey(this.cardType);
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), Locale.getByKey(cardTypeItem.name), this.value);
        break;
      default:
        this.desc = sprintf.sprintf(Locale.getByKey(this.qType.desc), this.value);
        break;
    }
  }
}
