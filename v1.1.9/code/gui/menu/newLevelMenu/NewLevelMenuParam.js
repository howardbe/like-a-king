import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../collections/Collections.js";
import { NewLevelMenuParamType } from "../../../../../code/gui/menu/newLevelMenu/NewLevelMenuParamType.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class NewLevelMenuParam extends Container {
  async init(unnamed, structure, unnamed2, unnamed3) {
    this.structure = structure;
    this.nextStructure = Collections.cards.getById(structure.id, structure.level + 1);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage(unnamed2), 9, 9, 9, 9);
    nineSlicePlane.width = NewLevelMenuParam.SIZES.x;
    nineSlicePlane.height = NewLevelMenuParam.SIZES.y;
    this.addChild(nineSlicePlane);
    this.nameField = new BitmapText("", Fonts.NEW_LEVEL_MENU_PARAM_NAME);
    this.addChild(this.nameField);
    let unnamed4;
    switch (unnamed) {
      case NewLevelMenuParamType.HP:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_HP);
        unnamed4 = this.nextStructure ? this.nextStructure.hp - structure.hp : 0;
        await this.showValue(structure.hp.toString());
        break;
      case NewLevelMenuParamType.MINE:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_MINE);
        let unnamed5 = Math.floor(structure.mineCoins / (structure.mineTime / 1000));
        unnamed4 =
          (this.nextStructure ? this.nextStructure.mineCoins / (this.nextStructure.mineTime / 1000) : unnamed5) -
          unnamed5;
        await this.showGold(unnamed5.toString());
        break;
    }
    this.nameField.anchor = 0.5;
    this.nameField.position.set(this.nameField.width / 2 + 20, NewLevelMenuParam.SIZES.y / 2);
    this.alpha = 0;
    TweenLite.to(this, 0.5, {
      delay: 1.8 + unnamed3 * 0.2,
      alpha: 1,
    });
  }
  async showGold(unnamed) {
    let sprite = new Sprite(Texture.fromImage("cardPriceBack.png"));
    sprite.scale.set(0.8);
    sprite.anchor.set(0.5, 0.5);
    sprite.position.set(NewLevelMenuParam.SIZES.x - 20 - sprite.width / 2, NewLevelMenuParam.SIZES.y / 2);
    this.addChild(sprite);
    let bitmapText = new BitmapText(unnamed, Fonts.NEW_LEVEL_MENU_PARAM_VALUE);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(sprite.x - sprite.width / 2 - bitmapText.width / 2 - 10, NewLevelMenuParam.SIZES.y / 2 - 3);
    this.addChild(bitmapText);
  }
  async showValue(unnamed) {
    let bitmapText;
    bitmapText = new BitmapText(unnamed, Fonts.NEW_LEVEL_MENU_PARAM_VALUE);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(NewLevelMenuParam.SIZES.x - 20 - bitmapText.width / 2, NewLevelMenuParam.SIZES.y / 2 - 3);
    this.addChild(bitmapText);
  }
  static SHIFTS = new Point(20, 10);
  static SIZES = new Point(350, 112);
}
