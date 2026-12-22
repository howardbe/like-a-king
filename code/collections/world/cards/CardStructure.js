import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { CardAttackType } from "./CardAttackType.js";
import { Collections } from "../../Collections.js";
import { CardType } from "./CardType.js";
import { Locale } from "../../locale/Locale.js";
import { Ability } from "../../../game/manage/special/Ability.js";
import * as sprintf from "sprintf";
import { LocaleMap } from "../../locale/LocaleMap.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
export class CardStructure {
  async init(e, level) {
    this.level = level;
    this.actions = [];
    this.ability = {};
    await this.parseData(e);
    if (e.levels) {
      await this.parseData(e.levels[level]);
    }
    if (this.category) {
      this.uexp = this.category.getUExp(this.level);
      this.exp = this.category.getExp(this.level);
      this.price = this.category.getPrice(this.level);
      this.power = Math.round(
        this.category.getPower(this.level) * (1 + this.unlockLevel * CardStructure.POWER_LEVEL_COEF),
      );
    }
  }
  async parseData(e) {
    for (let t in e) {
      switch (t) {
        case "category":
          this.category = Collections.cardCategoryes.getById(e[t]);
          break;
        case "cardType":
          this.cardType = CardType.getByKey(e[t]);
          break;
        case "attackType":
          this.attackType = CardAttackType.getByType(e[t]);
          break;
        case "actions":
          this.actions = [];
          for (let s of e[t]) {
            this.actions.push(GameActionMode.getByKey(s));
          }
          break;
        case "name":
          this.name = Locale.getByKey(e[t]);
          break;
        case "description":
          this.description = Locale.getByKey(e[t]);
          break;
        case "special":
          let list = e[t];
          for (let e of list) {
            this.ability[e.t] = e;
          }
          this.special = e[t];
          break;
        default:
          this[t] = e[t];
      }
    }
  }
  isActionModeInclude(build) {
    return this.actions.indexOf(build) != -1;
  }
  getByRace(race) {
    return Collections.cards.getById(this.byRace[race], 1);
  }
  static showSpecials(e) {
    let list = "";
    if (e.special) {
      for (let specialItem of e.special) {
        if (list.length) {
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
          case Ability.DEATH_SPAWN_KNIGHT.id:
            list += Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_KNIGHT);
            break;
          case Ability.VAMPIRE.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_VAMPIRE), specialItem.val);
            break;
          case Ability.UNIT_REVENGE.id:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_UNIT_REVENGE), specialItem.val);
            break;
          case Ability.DEATH_SPAWN_SPIDER.id:
            list += Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_SPIDER);
            break;
          default:
            Logger.warn("SPECIAL EMPTY:", specialItem.t);
        }
      }
    }
    return list;
  }
  static POWER_LEVEL_COEF = 0.1;
}
