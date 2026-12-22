import { Fonts } from "../../../collections/fonts/Fonts.js";
import { CardInfoMenuParamType } from "./CardInfoMenuParamType.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../collections/Collections.js";
import { CardInfoMenuParamValue } from "./CardInfoMenuParamValue.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Point = PIXI.Point;
export class CardInfoMenuParamItem extends Container {
  async init(unnamed, structure, unnamed2) {
    this.structure = structure;
    this.nextStructure = Collections.cards.getById(structure.id, structure.level + 1);
    let sprite = new Sprite(Texture.fromImage(unnamed2));
    this.addChild(sprite);
    this.nameField = new BitmapText("", Fonts.ITEM_INFO_PARAM_NAME);
    this.addChild(this.nameField);
    let cardInfoMenuParamValue = new CardInfoMenuParamValue();
    let hp2;
    let sprite2;
    switch (unnamed) {
      case CardInfoMenuParamType.HP:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_HP);
        hp2 = this.nextStructure ? this.nextStructure.hp : structure.hp;
        await cardInfoMenuParamValue.addField(structure.hp.toString(), Fonts.ITEM_INFO_PARAM_VALUE);
        if (hp2 != structure.hp) {
          await cardInfoMenuParamValue.makeDif(hp2.toString(), hp2 > structure.hp);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.BUILD_TIME:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_BUILD_TIME);
        hp2 = this.nextStructure ? this.nextStructure.timeToBuild : structure.timeToBuild;
        await cardInfoMenuParamValue.addField(
          Locale.getTimeStr(structure.timeToBuild / 1000),
          Fonts.ITEM_INFO_PARAM_VALUE,
        );
        if (hp2 != structure.timeToBuild) {
          await cardInfoMenuParamValue.makeDif(hp2.toString(), hp2 < structure.timeToBuild);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.RESPAWN_TIME:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_RESPAWN);
        let value = structure.timeToRespawn[1] / 1000;
        hp2 = this.nextStructure ? this.nextStructure.timeToRespawn[1] / 1000 : value;
        await cardInfoMenuParamValue.addField(Locale.getTimeStr(value), Fonts.ITEM_INFO_PARAM_VALUE);
        if (hp2 != value) {
          await cardInfoMenuParamValue.makeDif(Locale.getTimeStr(hp2), hp2 < value);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.PRICE:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_PRICE);
        hp2 = this.nextStructure ? this.nextStructure.buildPrice : structure.buildPrice;
        sprite2 = new Sprite(Texture.fromImage("cardPriceBack.png"));
        sprite2.scale.set(0.8);
        await cardInfoMenuParamValue.addField(structure.buildPrice.toString(), Fonts.ITEM_INFO_PARAM_VALUE);
        await cardInfoMenuParamValue.addGraph(sprite2);
        if (hp2 != structure.buildPrice) {
          await cardInfoMenuParamValue.makeDif(hp2.toString(), hp2 < structure.buildPrice);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.MINE:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_MINE);
        let value2 = structure.mineCoins / (structure.mineTime / 1000);
        hp2 = this.nextStructure ? this.nextStructure.mineCoins / (this.nextStructure.mineTime / 1000) : value2;
        sprite2 = new Sprite(Texture.fromImage("cardPriceBack.png"));
        sprite2.scale.set(0.8);
        await cardInfoMenuParamValue.addField(value2.toString(), Fonts.ITEM_INFO_PARAM_VALUE);
        await cardInfoMenuParamValue.addGraph(sprite2);
        if (hp2 != value2) {
          await cardInfoMenuParamValue.makeDif(hp2.toString(), hp2 > value2);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.RANGE:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_RANGE);
        hp2 = this.nextStructure ? this.nextStructure.attackRange : structure.attackRange;
        await cardInfoMenuParamValue.addField(structure.attackRange.toString(), Fonts.ITEM_INFO_PARAM_VALUE);
        if (hp2 != structure.attackRange) {
          await cardInfoMenuParamValue.makeDif(hp2.toString(), hp2 > structure.attackRange);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.RELOAD:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_RELOAD);
        hp2 = this.nextStructure ? this.nextStructure.reloadAttackSpeed : structure.reloadAttackSpeed;
        await cardInfoMenuParamValue.addField(
          (structure.reloadAttackSpeed / 1000).toString(),
          Fonts.ITEM_INFO_PARAM_VALUE,
        );
        if (hp2 != structure.reloadAttackSpeed) {
          await cardInfoMenuParamValue.makeDif(hp2.toString(), hp2 > structure.reloadAttackSpeed);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.DAMAGE_TO_UNITS:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_UNITS);
        await cardInfoMenuParamValue.addField(
          this.structure.damageToUnits[0] + "-" + this.structure.damageToUnits[1],
          Fonts.ITEM_INFO_PARAM_VALUE,
        );
        if (this.nextStructure) {
          let value3 = this.nextStructure.damageToUnits[0] - this.structure.damageToUnits[0];
          let value4 = this.nextStructure.damageToUnits[1] - this.structure.damageToUnits[1];
          if (value3 || value4) {
            await cardInfoMenuParamValue.makeDif(
              this.nextStructure.damageToUnits[0] + "-" + this.nextStructure.damageToUnits[1],
              value3 > 0 || value4 > 0,
            );
          }
        }
        break;
      case CardInfoMenuParamType.DAMAGE_TO_BUILDINGS:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_BUILDINGS);
        await cardInfoMenuParamValue.addField(
          this.structure.damageToBuildings[0] + "-" + this.structure.damageToBuildings[1],
          Fonts.ITEM_INFO_PARAM_VALUE,
        );
        if (this.nextStructure) {
          let value5 = this.nextStructure.damageToBuildings[0] - this.structure.damageToBuildings[0];
          let value6 = this.nextStructure.damageToBuildings[1] - this.structure.damageToBuildings[1];
          if (value5 || value6) {
            await cardInfoMenuParamValue.makeDif(
              this.nextStructure.damageToBuildings[0] + "-" + this.nextStructure.damageToBuildings[1],
              value5 > 0 || value6 > 0,
            );
          }
        }
        break;
      case CardInfoMenuParamType.BULLET:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_BULLET);
        let card = Collections.cards.getById(this.structure.bullet);
        await cardInfoMenuParamValue.addField(card.name ? card.name : "?", Fonts.ITEM_INFO_PARAM_VALUE);
        break;
    }
    cardInfoMenuParamValue.position.set(
      CardInfoMenuParamItem.SIZES.x - cardInfoMenuParamValue.width - 20,
      CardInfoMenuParamItem.SIZES.y / 2,
    );
    this.addChild(cardInfoMenuParamValue);
    this.nameField.anchor = 0.5;
    this.nameField.position.set(this.nameField.width / 2 + 20, CardInfoMenuParamItem.SIZES.y / 2);
  }
  static SHIFTS = new Point(20, 10);
  static SIZES = new Point(513, 69);
}
