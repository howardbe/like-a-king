import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../collections/Collections.js";
import { NewLevelMenuParamType } from "./NewLevelMenuParamType.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class NewLevelMenuParam extends Container {
  async init(e, structure, o, h) {
    this.structure = structure;
    this.nextStructure = Collections.cards.getById(structure.id, structure.level + 1);
    let d;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage(o), 9, 9, 9, 9);
    nineSlicePlane.width = NewLevelMenuParam.SIZES.x;
    nineSlicePlane.height = NewLevelMenuParam.SIZES.y;
    this.addChild(nineSlicePlane);
    this.nameField = new BitmapText("", Fonts.NEW_LEVEL_MENU_PARAM_NAME);
    this.addChild(this.nameField);
    switch (e) {
      case NewLevelMenuParamType.HP:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_HP_BUILDING);
        d = this.nextStructure ? this.nextStructure.hp - structure.hp : 0;
        await this.showValue(structure.hp.toString());
        break;
      case NewLevelMenuParamType.MINE:
        this.nameField.text = Locale.getByKey(LocaleMap.CARD_PARAM_MINE);
        let e = Math.floor(structure.mineCoins / (structure.mineTime / 1000));
        d = (this.nextStructure ? this.nextStructure.mineCoins / (this.nextStructure.mineTime / 1000) : e) - e;
        await this.showGold(e.toString());
    }
    this.nameField.anchor = 0.5;
    this.nameField.position.set(this.nameField.width / 2 + 20, NewLevelMenuParam.SIZES.y / 2);
    this.alpha = 0;
    TweenLite.to(this, 0.3, {
      delay: 2.2 + h * 0.1,
      alpha: 1,
    });
  }
  async showGold(e) {
    let sprite = new Sprite(Texture.fromImage("cardPriceBack.png"));
    sprite.scale.set(0.8);
    sprite.anchor.set(0.5, 0.5);
    sprite.position.set(NewLevelMenuParam.SIZES.x - 20 - sprite.width / 2, NewLevelMenuParam.SIZES.y / 2);
    this.addChild(sprite);
    let bitmapText = new BitmapText(e, Fonts.NEW_LEVEL_MENU_PARAM_VALUE);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(sprite.x - sprite.width / 2 - bitmapText.width / 2 - 10, NewLevelMenuParam.SIZES.y / 2 - 3);
    this.addChild(bitmapText);
  }
  async showValue(e) {
    let bitmapText;
    bitmapText = new BitmapText(e, Fonts.NEW_LEVEL_MENU_PARAM_VALUE);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(NewLevelMenuParam.SIZES.x - 20 - bitmapText.width / 2, NewLevelMenuParam.SIZES.y / 2 - 3);
    this.addChild(bitmapText);
  }
  static SHIFTS = new Point(20, 10);
  static SIZES = new Point(350, 112);
}
