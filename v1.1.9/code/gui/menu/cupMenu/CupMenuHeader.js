import * as sprintf from "sprintf";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { CupMenuHeaderBase } from "./CupMenuHeaderBase.js";
import { ChestState } from "../../assets/chest/ChestState.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class CupMenuHeader extends CupMenuHeaderBase {
  constructor(from, loot2, loot) {
    super(3, from, loot2, loot);
  }
  async init() {
    let container = new Container();
    this.addChild(container);
    let sprite = new Sprite(Texture.fromImage("cupMenu_lineHeader.png"));
    sprite.position.set(-629, -sprite.height / 2);
    container.addChild(sprite);
    let bitmapText = new BitmapText(
      sprintf.sprintf(Locale.getByKey(LocaleMap.CUP_MENU_HEADER), this.from + "-" + this.to),
      Fonts.RATING_HEADER_POSITION,
    );
    bitmapText.position.set(-575, -38);
    this.addChild(bitmapText);
    await this.makeChest();
  }
  async makeChest() {
    await super.makeChest();
    this.chest.scale.set(0.5);
    this.btn.view.position.set(0, -10);
    this.chest.setState(ChestState.LOCKED);
  }
}
