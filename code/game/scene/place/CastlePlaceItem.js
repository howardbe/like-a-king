import { Object2D } from "../../../com/valsap/platform2D/objects/Object2D.js";
import { GameConfig } from "../../GameConfig.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class CastlePlaceItem extends Object2D {
  constructor(view, color) {
    super(view);
    this.interactive = false;
    this.skin = new Sprite(Texture.fromImage(GameConfig.COLORS_CASTLE_CELLS[color]));
    this.skin.anchor.set(0.5, 0.5);
    this.addChild(this.skin);
  }
  destroy() {
    delete this.skin;
    super.destroy();
  }
}
