import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { ManagerInfoDetails } from "./ManagerInfoDetails.js";
import { CardType } from "../../../../../collections/world/cards/CardType.js";
import { ManagerInfoParamType } from "./parameter/ManagerInfoParamType.js";
import { CardAttackType } from "../../../../../collections/world/cards/CardAttackType.js";
import { ManagerInfoParamItem } from "./parameter/ManagerInfoParamItem.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { Collections } from "../../../../../collections/Collections.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ManagerInfoDetailsData extends PaneCell {
  constructor() {
    super(1, 1);
    this.containerHeight = 0;
    this.container = new Container();
    this.addChild(this.container);
    this.nameField = new BitmapText("", Fonts.MANAGER_INFO_CARD_NAME);
    this.levelField = new BitmapText("", Fonts.MANAGER_INFO_CARD_LEVEL);
    this.additionalField = new BitmapText("", Fonts.MANAGER_INFO_CARD_ADDITIONAL);
    this.descField = new BitmapText("", Fonts.MANAGER_INFO_CARD_DESC);
    this.nameField.position.set(120, 10);
    this.levelField.position.set(120, 70);
    this.additionalField.y = this.levelField.y;
    this.nameField.maxWidth = this.descField.maxWidth = ManagerInfoDetails.WIDTH - ManagerInfoDetailsData.OFFSET * 2;
  }
  async init(structure, t) {
    if (structure == this.structure) {
      return;
    }
    this.structure = structure;
    this.container.removeChildren();
    let sprite = new Sprite(Texture.fromImage(ManagerInfoDetailsData.TITLES_BACK[structure.category.id]));
    sprite.width = ManagerInfoDetails.WIDTH;
    sprite.anchor.set(0.5);
    sprite.position.set(ManagerInfoDetails.WIDTH / 2, sprite.height / 2);
    this.container.addChild(sprite);
    this.icon = Sprite.fromImage(this.structure.icon);
    this.icon.anchor.set(0.5, 1);
    this.icon.scale.set(0.7);
    this.icon.position.set(60, 120);
    this.container.addChild(this.icon);
    this.containerHeight = sprite.height + ManagerInfoDetailsData.OFFSET;
    this.nameField.text = structure.name;
    this.container.addChild(this.nameField);
    if (t && ProcessManager.user.decks.getActiveDeck().isActive(structure)) {
      this.additionalField.text = Locale.getByKey(LocaleMap.CARD_INFO_ACTIVE);
      this.additionalField.tint = 16055851;
    } else {
      this.additionalField.text = Locale.getByKey(structure.cardType.name);
      this.additionalField.tint = null;
    }
    this.additionalField.position.set(ManagerInfoDetails.WIDTH - 20 - this.additionalField.textWidth, 70);
    this.container.addChild(this.additionalField);
    this.levelField.text = sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL), structure.level);
    this.container.addChild(this.levelField);
    switch (this.structure.cardType) {
      case CardType.MINE:
        await this.showParam(ManagerInfoParamType.PRICE);
        await this.showParam(ManagerInfoParamType.MINE);
        await this.showSpecials(this.structure);
        await this.showParam(ManagerInfoParamType.HP_BUILDING);
        await this.showParam(ManagerInfoParamType.BUILD_TIME);
        await this.showParam(ManagerInfoParamType.POWER);
        break;
      case CardType.RANGE:
      case CardType.MELEE:
        await this.showParam(ManagerInfoParamType.PRICE);
        let card = Collections.cards.getById(this.structure.unit, this.structure.level);
        await this.showParam(ManagerInfoParamType.HP_UNIT, card);
        await this.showParam(ManagerInfoParamType.DAMAGE_TO_BUILDINGS, card);
        await this.showParam(ManagerInfoParamType.DAMAGE_TO_UNITS, card);
        await this.showParam(ManagerInfoParamType.ATTACK_SPEED, card);
        await this.showParam(ManagerInfoParamType.RESPAWN_TIME);
        if (card.attackType.equals(CardAttackType.RANGE)) {
          await this.showParam(ManagerInfoParamType.RANGE, card);
          await this.showParam(ManagerInfoParamType.BULLET, card);
        }
        await this.showSpecials(card);
        await this.showParam(ManagerInfoParamType.HP_BUILDING);
        await this.showParam(ManagerInfoParamType.BUILD_TIME);
        await this.showParam(ManagerInfoParamType.POWER);
        break;
      case CardType.TOWER:
        await this.showParam(ManagerInfoParamType.PRICE);
        await this.showParam(ManagerInfoParamType.HP_BUILDING);
        await this.showParam(ManagerInfoParamType.DAMAGE_TO_BUILDINGS);
        await this.showParam(ManagerInfoParamType.DAMAGE_TO_UNITS);
        await this.showParam(ManagerInfoParamType.RANGE);
        await this.showSpecials(this.structure);
        await this.showParam(ManagerInfoParamType.ATTACK_SPEED);
        await this.showParam(ManagerInfoParamType.BUILD_TIME);
        if (this.structure.attackType.equals(CardAttackType.RANGE)) {
          await this.showParam(ManagerInfoParamType.BULLET);
        }
        await this.showParam(ManagerInfoParamType.POWER);
    }
    this.descField.text = structure.description;
    this.descField.position.set(ManagerInfoDetailsData.OFFSET, this.containerHeight + ManagerInfoDetailsData.OFFSET);
    this.containerHeight += this.descField.textHeight + ManagerInfoDetailsData.OFFSET;
    this.container.addChild(this.descField);
    this.yCount = this.containerHeight;
    this.container.y = -this.containerHeight / 2;
  }
  async showParam(e, structure) {
    structure = structure || this.structure;
    let managerInfoParamItem = new ManagerInfoParamItem();
    await managerInfoParamItem.initByParam(e, structure, Fonts.MANAGER_INFO_CARD_PARAM_BASE);
    managerInfoParamItem.y = this.containerHeight;
    this.containerHeight += managerInfoParamItem.getHeight() + ManagerInfoDetailsData.OFFSET;
    this.container.addChild(managerInfoParamItem);
  }
  async showSpecials(structure) {
    if (structure.special && structure.special.length) {
      let managerInfoParamItem;
      this.containerHeight += ManagerInfoDetailsData.OFFSET;
      let card = Collections.cards.getById(structure.id, this.structure.level + 1);
      for (let specialItem of structure.special) {
        let specialItem22;
        managerInfoParamItem = new ManagerInfoParamItem();
        managerInfoParamItem.y = this.containerHeight;
        this.container.addChild(managerInfoParamItem);
        if (card) {
          for (let specialItem2 of card.special) {
            if (specialItem2.t == specialItem.t) {
              specialItem22 = specialItem2;
              break;
            }
          }
        }
        await managerInfoParamItem.initAbility(specialItem, specialItem22);
        this.containerHeight += managerInfoParamItem.getHeight() + ManagerInfoDetailsData.OFFSET;
      }
      this.containerHeight += ManagerInfoDetailsData.OFFSET;
    }
  }
  static TITLES_BACK = {
    1: "managerMenuInfoBack_category1.png",
    2: "managerMenuInfoBack_category2.png",
    3: "managerMenuInfoBack_category3.png",
    4: "managerMenuInfoBack_category4.png",
    5: "managerMenuInfoBack_category5.png",
  };
  static OFFSET = 20;
}
