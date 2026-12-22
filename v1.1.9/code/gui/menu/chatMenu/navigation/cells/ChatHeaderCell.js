import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ChatHeaderCell extends PaneCell {
  constructor(localeItem) {
    super(1, 3);
    let sprite = new Sprite(Texture.fromImage("chatMenuNavigationHeaderBase.png"));
    sprite.width = 450;
    sprite.position.set(-220, 55);
    this.addChild(sprite);
    let bitmapText = new BitmapText(localeItem, Fonts.CHAT_MENU_NAVI_HEAD);
    bitmapText.position.set(-190, -10);
    this.addChild(bitmapText);
  }
}
