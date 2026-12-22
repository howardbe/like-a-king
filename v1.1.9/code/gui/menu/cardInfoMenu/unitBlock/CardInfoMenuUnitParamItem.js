import { CardInfoMenuParamType } from "../CardInfoMenuParamType.js";
import { Collections } from "../../../../collections/Collections.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { CardInfoMenuParamValue } from "../CardInfoMenuParamValue.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Point = PIXI.Point;
export class CardInfoMenuUnitParamItem extends Container {
  async init(unnamed, structure, unnamed2) {
    this.structure = structure;
    this.nextStructure = Collections.cards.getById(structure.id, structure.level + 1);
    let sprite = new Sprite(Texture.fromImage(unnamed2));
    this.addChild(sprite);
    this.nameField = new BitmapText("", Fonts.ITEM_INFO_PARAM_NAME);
    this.nameField.position.set(40, 0);
    this.addChild(this.nameField);
    let cardInfoMenuParamValue = new CardInfoMenuParamValue();
    let hp2;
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
          let value2 = this.nextStructure.damageToUnits[0] - this.structure.damageToUnits[0];
          let value3 = this.nextStructure.damageToUnits[1] - this.structure.damageToUnits[1];
          if (value2 || value3) {
            await cardInfoMenuParamValue.makeDif(
              this.nextStructure.damageToUnits[0] + "-" + this.nextStructure.damageToUnits[1],
              value2 > 0 || value3 > 0,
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
          let value4 = this.nextStructure.damageToBuildings[0] - this.structure.damageToBuildings[0];
          let value5 = this.nextStructure.damageToBuildings[1] - this.structure.damageToBuildings[1];
          if (value4 || value5) {
            await cardInfoMenuParamValue.makeDif(
              this.nextStructure.damageToBuildings[0] + "-" + this.nextStructure.damageToBuildings[1],
              value4 > 0 || value5 > 0,
            );
          }
        }
        break;
      case CardInfoMenuParamType.ATTACK_SPEED:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_ASPEED);
        let value = this.structure.attackSpeed + this.structure.reloadAttackSpeed;
        hp2 = this.nextStructure ? this.nextStructure.attackSpeed + this.nextStructure.reloadAttackSpeed : value;
        await cardInfoMenuParamValue.addField(Locale.getTimeStr(value / 1000), Fonts.ITEM_INFO_PARAM_VALUE);
        if (hp2 != value) {
          await cardInfoMenuParamValue.makeDif(Locale.getTimeStr(hp2 / 1000), hp2 < value);
        } else {
          null;
        }
        break;
      case CardInfoMenuParamType.BULLET:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_BULLET);
        let card = Collections.cards.getById(this.structure.bullet);
        if (card) {
          await cardInfoMenuParamValue.addField(card.name ? card.name : "?", Fonts.ITEM_INFO_PARAM_VALUE);
        }
        break;
    }
    cardInfoMenuParamValue.position.set(40, CardInfoMenuUnitParamItem.SIZES.y / 2 + 10);
    this.addChild(cardInfoMenuParamValue);
  }
  static SIZES = new Point(265, 120);
}
