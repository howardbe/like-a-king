import { Fonts } from "../../../../../../collections/fonts/Fonts.js";
import { ManagerInfoParamType } from "./ManagerInfoParamType.js";
import { Locale } from "../../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../../../../collections/Collections.js";
import { ManagerInfoParamValue } from "./ManagerInfoParamValue.js";
import { Ability } from "../../../../../../game/manage/special/Ability.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Point = PIXI.Point;
export class ManagerInfoParamItem extends Container {
  async initByParam(e, structure, managerInfoCardParamBase) {
    this.structure = structure;
    this.nextStructure = Collections.cards.getById(structure.id, structure.level + 1);
    this.nameField = new BitmapText("", managerInfoCardParamBase);
    this.addChild(this.nameField);
    let hp2;
    let sprite;
    let managerInfoParamValue = new ManagerInfoParamValue();
    switch (e) {
      case ManagerInfoParamType.HP_BUILDING:
        hp2 = this.nextStructure ? this.nextStructure.hp : structure.hp;
        sprite = new Sprite(Texture.fromImage("cardHPIcon.png"));
        sprite.scale.set(0.8);
        await managerInfoParamValue.addField(structure.hp.toString(), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        await managerInfoParamValue.addGraph(sprite);
        if (hp2 != structure.hp) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 > structure.hp);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_HP_BUILDING);
        break;
      case ManagerInfoParamType.HP_UNIT:
        hp2 = this.nextStructure ? this.nextStructure.hp : structure.hp;
        sprite = new Sprite(Texture.fromImage("cardHPIcon.png"));
        sprite.scale.set(0.8);
        await managerInfoParamValue.addField(structure.hp.toString(), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        await managerInfoParamValue.addGraph(sprite);
        if (hp2 != structure.hp) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 > structure.hp);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_HP_UNIT);
        break;
      case ManagerInfoParamType.BUILD_TIME:
        hp2 = this.nextStructure ? this.nextStructure.timeToBuild : structure.timeToBuild;
        await managerInfoParamValue.addField(
          Locale.getTimeStr(structure.timeToBuild / 1000),
          Fonts.MANAGER_INFO_CARD_PARAM_VALUE,
        );
        if (hp2 != structure.timeToBuild) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 < structure.timeToBuild);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_BUILD_TIME);
        break;
      case ManagerInfoParamType.RESPAWN_TIME:
        let value = structure.timeToRespawn[1] / 1000;
        hp2 = this.nextStructure ? this.nextStructure.timeToRespawn[1] / 1000 : value;
        await managerInfoParamValue.addField(Locale.getTimeStr(value), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        if (hp2 != value) {
          await managerInfoParamValue.makeDif(Locale.getTimeStr(hp2), hp2 < value);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_RESPAWN);
        break;
      case ManagerInfoParamType.PRICE:
        hp2 = this.nextStructure ? this.nextStructure.buildPrice : structure.buildPrice;
        sprite = new Sprite(Texture.fromImage("cardPriceBack.png"));
        sprite.scale.set(0.8);
        await managerInfoParamValue.addField(structure.buildPrice.toString(), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        await managerInfoParamValue.addGraph(sprite);
        if (hp2 != structure.buildPrice) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 < structure.buildPrice);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_PRICE);
        break;
      case ManagerInfoParamType.MINE:
        let value2 = structure.mineCoins / (structure.mineTime / 1000);
        hp2 = this.nextStructure ? this.nextStructure.mineCoins / (this.nextStructure.mineTime / 1000) : value2;
        sprite = new Sprite(Texture.fromImage("cardPriceBack.png"));
        sprite.scale.set(0.8);
        await managerInfoParamValue.addField(value2.toString(), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        await managerInfoParamValue.addGraph(sprite);
        if (hp2 != value2) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 > value2);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_MINE);
        break;
      case ManagerInfoParamType.RANGE:
        hp2 = this.nextStructure ? this.nextStructure.attackRange : structure.attackRange;
        await managerInfoParamValue.addField(structure.attackRange.toString(), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        if (hp2 != structure.attackRange) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 > structure.attackRange);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_RANGE);
        break;
      case ManagerInfoParamType.RELOAD:
        hp2 = this.nextStructure ? this.nextStructure.reloadAttackSpeed : structure.reloadAttackSpeed;
        await managerInfoParamValue.addField(
          (structure.reloadAttackSpeed / 1000).toString(),
          Fonts.MANAGER_INFO_CARD_PARAM_VALUE,
        );
        if (hp2 != structure.reloadAttackSpeed) {
          await managerInfoParamValue.makeDif(hp2.toString(), hp2 > structure.reloadAttackSpeed);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_RELOAD);
        break;
      case ManagerInfoParamType.DAMAGE_TO_UNITS:
        await managerInfoParamValue.addField(
          this.structure.damageToUnits[0] + "-" + this.structure.damageToUnits[1],
          Fonts.MANAGER_INFO_CARD_PARAM_VALUE,
        );
        if (this.nextStructure) {
          let value4 = this.nextStructure.damageToUnits[0] - this.structure.damageToUnits[0];
          let value5 = this.nextStructure.damageToUnits[1] - this.structure.damageToUnits[1];
          if (value4 || value5) {
            await managerInfoParamValue.makeDif(
              this.nextStructure.damageToUnits[0] + "-" + this.nextStructure.damageToUnits[1],
              value4 > 0 || value5 > 0,
            );
          }
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_UNITS);
        break;
      case ManagerInfoParamType.DAMAGE_TO_BUILDINGS:
        await managerInfoParamValue.addField(
          this.structure.damageToBuildings[0] + "-" + this.structure.damageToBuildings[1],
          Fonts.MANAGER_INFO_CARD_PARAM_VALUE,
        );
        if (this.nextStructure) {
          let value6 = this.nextStructure.damageToBuildings[0] - this.structure.damageToBuildings[0];
          let value7 = this.nextStructure.damageToBuildings[1] - this.structure.damageToBuildings[1];
          if (value6 || value7) {
            await managerInfoParamValue.makeDif(
              this.nextStructure.damageToBuildings[0] + "-" + this.nextStructure.damageToBuildings[1],
              value6 > 0 || value7 > 0,
            );
          }
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_BUILDINGS);
        break;
      case ManagerInfoParamType.ATTACK_SPEED:
        let value3 = this.structure.attackSpeed + this.structure.reloadAttackSpeed;
        hp2 = this.nextStructure ? this.nextStructure.attackSpeed + this.nextStructure.reloadAttackSpeed : value3;
        await managerInfoParamValue.addField(Locale.getTimeStr(value3 / 1000), Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        if (hp2 != value3) {
          await managerInfoParamValue.makeDif(Locale.getTimeStr(hp2 / 1000), hp2 < value3);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_ASPEED);
        break;
      case ManagerInfoParamType.BULLET:
        let card = Collections.cards.getById(this.structure.bullet);
        await managerInfoParamValue.addField(card.name ? card.name : "?", Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_BULLET);
        break;
      case ManagerInfoParamType.POWER:
        hp2 = this.nextStructure ? this.nextStructure.power : this.structure.power;
        await managerInfoParamValue.addField(this.structure.power + "", Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
        if (hp2 != this.structure.power) {
          await managerInfoParamValue.makeDif(hp2 + "", hp2 > this.structure.power);
        }
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_POWER);
    }
    managerInfoParamValue.position.set(
      ManagerInfoParamItem.SIZES.x - managerInfoParamValue.width - 20,
      ManagerInfoParamItem.SIZES.y / 2,
    );
    this.addChild(managerInfoParamValue);
    this.nameField.maxWidth =
      ManagerInfoParamItem.SIZES.x - ManagerInfoParamItem.SHIFTS.x * 3 - managerInfoParamValue.width;
    this.nameField.position.set(ManagerInfoParamItem.SHIFTS.x, 0);
  }
  async initAbility(specialItem, specialItem2) {
    switch (specialItem.t) {
      case Ability.SPLASH.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_SPLASH),
          specialItem.dist,
          specialItem2 && specialItem2.dist != specialItem.dist ? specialItem2.dist : null,
          !!specialItem2 && specialItem.dist < specialItem2.dist,
        );
        break;
      case Ability.CRITICAL.id:
        await this.makeAbility(
          sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_CRIT), specialItem.val),
          Math.floor(specialItem.ch * 100) + "%",
          specialItem2 && specialItem2.ch != specialItem.ch ? Math.floor(specialItem2.ch * 100) + "%" : null,
          !!specialItem2 && specialItem.ch < specialItem2.ch,
        );
        break;
      case Ability.RETURN.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_RETURN),
          Math.floor(specialItem.val * 100) + "%",
          specialItem2 && specialItem2.val != specialItem.val ? Math.floor(specialItem2.val * 100) + "%" : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.MARADEUR.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_MARADEUR),
          specialItem.val,
          specialItem2 && specialItem2.val != specialItem.val ? specialItem2.val : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.MOVEDEF.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_MOVE_DEF),
          Math.floor(specialItem.val * 100) + "%",
          specialItem2 && specialItem2.val != specialItem.val ? Math.floor(specialItem2.val * 100) + "%" : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.ALLYDEF.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_ALLY_DEF),
          Math.floor(specialItem.val * 100) + "%",
          specialItem2 && specialItem2.val != specialItem.val ? Math.floor(specialItem2.val * 100) + "%" : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.ENEMYDEF.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_ENEMY_DEF),
          Math.floor(specialItem.val * 100) + "%",
          specialItem2 && specialItem2.val != specialItem.val ? Math.floor(specialItem2.val * 100) + "%" : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.BERSERK.id:
        await this.makeAbility(
          sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_BERSERK), Math.floor(specialItem.hp * 100) + "%"),
          specialItem.val,
          specialItem2 && specialItem2.val != specialItem.val ? specialItem2.val : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.MISS.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_MISS),
          Math.floor(specialItem.ch * 100) + "%",
          specialItem2 && specialItem2.ch != specialItem.ch ? Math.floor(specialItem2.ch * 100) + "%" : null,
          !!specialItem2 && specialItem.ch < specialItem2.ch,
        );
        break;
      case Ability.DEATH_SPLASH.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_SPLASH),
          specialItem.damage,
          specialItem2 && specialItem2.damage != specialItem.damage ? specialItem2.damage : null,
          !!specialItem2 && specialItem.damage < specialItem2.damage,
        );
        break;
      case Ability.MINE_DECOR.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_MINE_DECOR),
          specialItem.val,
          specialItem2 && specialItem2.val != specialItem.val ? specialItem2.val : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.MINE_DESTROYER.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_MINE_DESTROY),
          specialItem.val,
          specialItem2 && specialItem2.val != specialItem.val ? specialItem2.val : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.DEATH_SPAWN_KNIGHT.id:
        await this.makeAbility(Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_KNIGHT));
        break;
      case Ability.VAMPIRE.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_VAMPIRE),
          specialItem.val,
          specialItem2 && specialItem2.val != specialItem.val ? specialItem2.val : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.UNIT_REVENGE.id:
        await this.makeAbility(
          Locale.getByKey(LocaleMap.CARD_SKILL_UNIT_REVENGE),
          specialItem.val,
          specialItem2 && specialItem2.val != specialItem.val ? specialItem2.val : null,
          !!specialItem2 && specialItem.val < specialItem2.val,
        );
        break;
      case Ability.DEATH_SPAWN_SPIDER.id:
        await this.makeAbility(Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_SPIDER));
        break;
      default:
        Logger.warn("SPECIAL EMPTY:", specialItem.t);
    }
  }
  async makeAbility(localeItem, t, s, a) {
    let managerInfoParamValue = new ManagerInfoParamValue();
    if (t) {
      await managerInfoParamValue.addField(t + "", Fonts.MANAGER_INFO_CARD_PARAM_VALUE);
      if (s) {
        await managerInfoParamValue.makeDif(s + "", a);
      }
      managerInfoParamValue.position.set(
        ManagerInfoParamItem.SIZES.x - managerInfoParamValue.width - 20,
        ManagerInfoParamItem.SIZES.y / 2,
      );
      this.addChild(managerInfoParamValue);
    }
    this.nameField = new BitmapText(localeItem, Fonts.MANAGER_INFO_CARD_ABILITY);
    this.addChild(this.nameField);
    this.nameField.maxWidth =
      ManagerInfoParamItem.SIZES.x - ManagerInfoParamItem.SHIFTS.x * 3 - managerInfoParamValue.width;
    this.nameField.position.set(ManagerInfoParamItem.SHIFTS.x, 0);
  }
  getHeight() {
    if (this.nameField.textHeight > ManagerInfoParamItem.SIZES.y) {
      return this.nameField.textHeight;
    } else {
      return ManagerInfoParamItem.SIZES.y;
    }
  }
  static SHIFTS = new Point(20, 10);
  static SIZES = new Point(550, 50);
}
