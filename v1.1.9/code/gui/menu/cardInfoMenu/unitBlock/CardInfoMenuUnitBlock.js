import { StaticStore } from "../../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../../game/GameConfig.js";
import { ArrayUtils } from "../../../../com/valsap/utils/ArrayUtils.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { CardInfoMenuParamType } from "../CardInfoMenuParamType.js";
import { CardInfoMenuUnitParamItem } from "./CardInfoMenuUnitParamItem.js";
import { Collections } from "../../../../collections/Collections.js";
import { CardInfoMenuParamValue } from "../CardInfoMenuParamValue.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const Spine = PIXI.spine.Spine;
const BitmapText = PIXI.extras.BitmapText;
export class CardInfoMenuUnitBlock extends Container {
  constructor() {
    super();
    this.nameField = new BitmapText("", Fonts.ITEM_INFO_UNIT_NAME);
    this.nameField.anchor = 0.5;
    this.nameField.maxWidth = 230;
    this.nameField.position.set(140, 250);
    this.addChild(this.nameField);
    this.hpContainer = new CardInfoMenuParamValue();
    this.hpContainer.y = 310;
    this.addChild(this.hpContainer);
  }
  async init(structure) {
    this.paramItems = [];
    this.structure = structure;
    this.icon = new Spine(StaticStore.getResource(this.structure.skin).spineData);
    this.icon.autoUpdate = true;
    this.icon.skeleton.setSkinByName(GameConfig.COLORS[0]);
    let skn = ArrayUtils.getRandom(this.structure.attackState).skn;
    let skn2 = ArrayUtils.getRandom(this.structure.moveState).skn;
    let skn3 = ArrayUtils.getRandom(this.structure.baseState).skn;
    this.icon.stateData.setMix(skn, skn3, 0.2);
    this.icon.stateData.setMix(skn2, skn, 0.2);
    this.icon.stateData.setMix(skn3, skn2, 0.2);
    this.icon.state.setAnimation(0, skn2, true);
    this.icon.state.addAnimation(0, skn, false, 2.5);
    this.icon.state.addAnimation(0, skn3, true, structure.attackSpeed / 1000);
    this.icon.state.addAnimation(0, skn2, true, 2);
    this.icon.scale.set(1.2, 1.2);
    this.icon.position.set(140, 200);
    this.addChild(this.icon);
    this.visible = true;
    this.nameField.text = structure.name;
    await this.showParam(CardInfoMenuParamType.DAMAGE_TO_BUILDINGS, "cardInfoMenu_unitBlock_paramBack2.png");
    await this.showParam(CardInfoMenuParamType.DAMAGE_TO_UNITS, "cardInfoMenu_unitBlock_paramBack1.png");
    await this.showParam(CardInfoMenuParamType.ATTACK_SPEED, "cardInfoMenu_unitBlock_paramBack2.png");
    this.hpContainer.clear();
    await this.hpContainer.addGraph(new Sprite(Texture.fromImage("cardsInfoMenuIcon_hp.png")));
    await this.hpContainer.addField(structure.hp.toString(), Fonts.ITEM_INFO_PARAM_VALUE);
    let card = Collections.cards.getById(structure.id, structure.level + 1);
    if (card && card.hp != structure.hp) {
      await this.hpContainer.makeDif(card.hp.toString(), card.hp > structure.hp);
    } else {
      null;
    }
    this.hpContainer.x = 138 - this.hpContainer.width / 2;
  }
  async showParam(unnamed, unnamed2) {
    let cardInfoMenuUnitParamItem = new CardInfoMenuUnitParamItem();
    await cardInfoMenuUnitParamItem.init(unnamed, this.structure, unnamed2);
    cardInfoMenuUnitParamItem.x = 240;
    cardInfoMenuUnitParamItem.y = this.paramItems.length * CardInfoMenuUnitParamItem.SIZES.y;
    this.paramItems.push(cardInfoMenuUnitParamItem);
    this.addChildAt(cardInfoMenuUnitParamItem, 0);
  }
  clear() {
    if (this.icon) {
      this.removeChild(this.icon);
      this.icon.destroy();
      for (let paramItem of this.paramItems) {
        this.removeChild(paramItem);
        paramItem.destroy();
      }
      this.paramItems = [];
    }
    this.visible = false;
  }
}
