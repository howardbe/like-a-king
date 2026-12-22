import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { CardAttackType } from "../../../../../code/collections/world/cards/CardAttackType.js";
import { Collections } from "../../Collections.js";
import { CardType } from "./CardType.js";
import { Locale } from "../../locale/Locale.js";
import { Ability } from "../../../game/manage/special/Ability.js";
import * as sprintf from "sprintf";
import { LocaleMap } from "../../locale/LocaleMap.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
export class CardStructure {
  constructor(data, level) {
    this.level = level;
    this.actions = [];
    this.parseData(data);
    if (this.category) {
      this.uexp = this.category.getUExp(this.level);
      this.exp = this.category.getExp(this.level);
      this.price = this.category.getPrice(this.level);
      this.sort = this.category.getSort(this.level);
    }
  }
  parseData(unnamed) {
    for (let unnamed2 in unnamed) {
      switch (unnamed2) {
        case "category":
          this.category = Collections.cardCategoryes.getById(unnamed[unnamed2]);
          break;
        case "cardType":
          this.cardType = CardType.getByKey(unnamed[unnamed2]);
          break;
        case "attackType":
          this.attackType = CardAttackType.getByType(unnamed[unnamed2]);
          break;
        case "levels":
          let unnamed3 = unnamed[unnamed2];
          this.parseData(unnamed3[this.level]);
          break;
        case "actions":
          this.actions = [];
          for (let unnamed4 of unnamed[unnamed2]) {
            this.actions.push(GameActionMode.getByKey(unnamed4));
          }
          break;
        case "name":
          this.name = Locale.getByKey(unnamed[unnamed2]);
          break;
        case "description":
          this.description = Locale.getByKey(unnamed[unnamed2]);
          break;
        default:
          this[unnamed2] = unnamed[unnamed2];
      }
    }
  }
  isActionModeInclude(build) {
    return this.actions.indexOf(build) != -1;
  }
  getByRace(race) {
    return Collections.cards.getById(this.byRace[race], 1);
  }
  static showSpecials(card) {
    let list = "";
    if (card.special) {
      for (let specialItem of card.special) {
        if (!list.length) {
          null;
        } else {
          list += "\n";
        }
        switch (specialItem.t) {
          case Ability.SPLASH.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_SPLASH), specialItem.dist);
            break;
          case Ability.DEATH_SPLASH.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_SPLASH), specialItem.damage);
            break;
          case Ability.CRITICAL.id:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.CARD_SKILL_CRIT),
              Math.floor(specialItem.ch * 100) + "%",
              specialItem.val,
            );
            break;
          case Ability.RETURN.id:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.CARD_SKILL_RETURN),
              Math.floor(specialItem.val * 100) + "%",
            );
            break;
          case Ability.MARADEUR.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MARADEUR), specialItem.val);
            break;
          case Ability.MOVEDEF.id:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.CARD_SKILL_MOVE_DEF),
              Math.floor(specialItem.val * 100) + "%",
            );
            break;
          case Ability.ALLYDEF.id:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.CARD_SKILL_ALLY_DEF),
              Math.floor(specialItem.val * 100) + "%",
            );
            break;
          case Ability.ENEMYDEF.id:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.CARD_SKILL_ENEMY_DEF),
              Math.floor(specialItem.val * 100) + "%",
            );
            break;
          case Ability.BERSERK.id:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.CARD_SKILL_BERSERK),
              specialItem.val,
              Math.floor(specialItem.hp * 100) + "%",
            );
            break;
          case Ability.MISS.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MISS), Math.floor(specialItem.ch * 100) + "%");
            break;
          case Ability.MINE_DECOR.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MINE_DECOR), Math.floor(specialItem.val));
            break;
          case Ability.MINE_DESTROYER.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MINE_DESTROY), specialItem.val);
            break;
          default:
            Logger.warn("SPECIAL EMPTY:", specialItem.t);
            break;
        }
      }
    }
    return list;
  }
}
