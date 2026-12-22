import { Fonts } from "../../../collections/fonts/Fonts.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class LootInfoCell extends Container {
  constructor(icon, localeItem, s, o, l) {
    super();
    let sprite = new Sprite(Texture.fromImage(icon));
    sprite.anchor.set(0, 0.5);
    this.addChild(sprite);
    let bitmapText = new BitmapText(localeItem, Fonts.LOOTS_MENU_LOOT_BLOCK_CELL_NAME);
    bitmapText.x = sprite.width + 5;
    bitmapText.y = -bitmapText.textHeight / 2 + 20;
    this.addChild(bitmapText);
    let bitmapText2 = new BitmapText(s, Fonts.LOOTS_MENU_LOOT_BLOCK_CELL_COUNT);
    bitmapText2.x = sprite.width + 5;
    bitmapText2.y = -bitmapText2.textHeight / 2 - 20;
    this.addChild(bitmapText2);
    if (o) {
      bitmapText.tint = o;
    }
    if (l) {
      bitmapText2.tint = l;
    }
  }
}
