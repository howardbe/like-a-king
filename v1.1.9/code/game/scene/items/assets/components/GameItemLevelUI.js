import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { GameItemAsset } from "../../../../../../../code/game/scene/items/assets/GameItemAsset.js";
import { GameItemAssetType } from "../GameItemAssetType.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Bounce = gsap.Bounce;
export class GameItemLevelUI extends GameItemAsset {
  constructor(type, item, callback) {
    super(type, item);
    this.callback = callback;
  }
  async init() {
    this.back = new Sprite(Texture.fromImage(GameItemLevelUI.BACKS[this.item.owner.color]));
    this.back.anchor.set(0.5, 1);
    this.field = new BitmapText(this.item.structure.level.toString(), Fonts.GAME_UI_LEVEL);
    this.field.anchor = 0.5;
    this.field.y = -32;
    this.back.addChild(this.field);
    this.item.addChild(this.back);
    this.back.position.set(-this.item.view.cHalfSize + 20, 0);
    TweenLite.to(this.back, 0.5, {
      ease: Bounce.easeOut,
      y: this.item.view.cHalfSize,
      alpha: 1,
    });
    TweenLite.to(this.back, 0.3, {
      delay: this.item.structure.timeToBuild / 1000,
      y: 0,
      alpha: 0,
      onComplete: this.callback,
      onCompleteParams: [GameItemAssetType.LEVEL],
    });
  }
  destroy() {
    TweenLite.killTweensOf(this.back);
    this.item.removeChild(this.back);
    super.destroy();
  }
  static BACKS = {
    0: "gameItemLevel_blue.png",
    1: "gameItemLevel_red.png",
    2: "gameItemLevel_red.png",
    3: "gameItemLevel_red.png",
  };
}
