import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { NumericText } from "../../../com/valsap/ui/NumericText.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import * as sprintf from "sprintf";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class CardExpComp extends Container {
  constructor(e = 1, t = 0) {
    super();
    this.lvlLineFront = new Sprite(Texture.fromImage("cardExpFront.png"));
    this.lvlLineFront.width = 157;
    this.lvlLine = new ProgressBar(this.lvlLineFront, new Sprite(Texture.fromImage("cardExpBack.png")), t);
    this.lvlLine.isTween = !!t;
    this.lvlLine.scale.set(e);
    this.addChild(this.lvlLine);
    this.expField = new NumericText("", Fonts.CARD_EXP);
    this.expField.anchor = 0.5;
    this.expField.y -= 3;
    this.addChild(this.expField);
    this.newLvlIcon = new Sprite(Texture.fromImage("cardNewLevelIcon.png"));
    this.newLvlIcon.anchor.set(0.5, 0.5);
    this.newLvlIcon.position.set(this.lvlLine.width / 2 - 5, -10);
    this.newLvlIcon.visible = false;
    this.addChild(this.newLvlIcon);
    this.expField.scale.set(e, e);
    this.newLvlIcon.scale.set(e, e);
  }
  async createShortLevel(structure) {
    this.lvlShortIcon = new Sprite(Texture.fromImage(structure.category.colorIcon));
    this.lvlShortIcon.position.set(-this.lvlLine.width / 2 - 20, -this.lvlShortIcon.height / 2);
    this.addChild(this.lvlShortIcon);
    this.lvlShortField = new BitmapText("", Fonts.CARD_LEVEL);
    this.lvlShortField.anchor = 0.5;
    this.lvlShortField.position.set(
      this.lvlShortIcon.x + this.lvlShortIcon.width / 2,
      this.lvlShortIcon.y + this.lvlShortIcon.height / 2 - 5,
    );
    this.addChild(this.lvlShortField);
  }
  async createLevelDesc(openLootCardLevelDesc) {
    this.lvlField = new BitmapText("", openLootCardLevelDesc);
    this.lvlField.position.set(-this.lvlLine.width / 2 + 5, -this.lvlLine.height / 2 - this.lvlField.textHeight - 5);
    this.addChild(this.lvlField);
  }
  async createNewLevelDesc(openLootCardNewLevelDesc) {
    this.newLvlDesc = new BitmapText(Locale.getByKey(LocaleMap.CARD_NEW_LEVEL_ABLE), openLootCardNewLevelDesc);
    this.newLvlDesc.position.set(-this.lvlLine.width / 2 + 5, this.lvlLine.height / 2 + 5);
    this.newLvlDesc.visible = this.lvlLine.value >= 100;
    this.addChild(this.newLvlDesc);
  }
  async setExp(count, exp, i = false) {
    let s = !exp;
    if (s) {
      if (this.newLvlDesc) {
        this.newLvlDesc.visible = false;
      }
      this.newLvlIcon.visible = false;
      this.lvlLine.value = 0;
      this.expField.tint = 16770145;
      this.expField.setText(Locale.getByKey(LocaleMap.CARD_EXP_MAX));
    } else {
      let a = s ? 1 : count / exp;
      this.lvlLine.isTween = i;
      this.lvlLine.value = a * 100;
      this.expField.setAnimCount(count, i ? 0.5 : 0, "%s/" + exp);
      this.newLvlIcon.visible = a >= 1;
      this.expField.tint = a >= 1 ? 16777215 : 10905910;
      this.lvlLineFront.tint = a >= 1 ? 7200272 : 16777215;
      if (this.newLvlDesc) {
        this.newLvlDesc.visible = this.newLvlIcon.visible;
      }
    }
  }
  async setLevel(lvl) {
    if (this.lvlShortField) {
      this.lvlShortField.text = lvl.toString();
    }
    if (this.lvlField) {
      this.lvlField.text = sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL), lvl);
    }
  }
}
