import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { GameItemAsset } from "../GameItemAsset.js";
import { GameItemAssetType } from "../GameItemAssetType.js";
const TweenLite = gsap.TweenLite;
const BitmapText = PIXI.extras.BitmapText;
const Power0 = gsap.Power0;
export class GameItemMineAnim extends GameItemAsset {
  constructor(type, item, callback) {
    super(type, item);
    this.callback = callback;
  }
  async init() {
    this.field = new BitmapText("" + this.item.mineCoins, Fonts.GAME_MENU_MINE_COINS);
    this.field.anchor = 0.5;
    this.field.position.set(
      Math.random() * GameItemMineAnim.SHIFT_X - Math.random() * GameItemMineAnim.SHIFT_X,
      Math.random() * GameItemMineAnim.SHIFT_Y - Math.random() * GameItemMineAnim.SHIFT_Y - this.item.structure.height,
    );
    this.item.addChild(this.field);
    TweenLite.to(this.field, GameItemMineAnim.ANIM_TIME, {
      ease: Power0.easeNone,
      y: this.field.y + GameItemMineAnim.TO_Y,
    });
    TweenLite.to(this.field, GameItemMineAnim.ANIM_TIME / 2, {
      ease: Power0.easeNone,
      delay: GameItemMineAnim.ANIM_TIME / 2,
      alpha: 0,
    });
    TweenLite.to(this.field.scale, GameItemMineAnim.ANIM_TIME, {
      ease: Power0.easeNone,
      x: 1.2,
      y: 1.2,
      onComplete: this.callback,
      onCompleteParams: [GameItemAssetType.MINE],
    });
  }
  destroy() {
    this.item.removeChild(this.field);
    TweenLite.killTweensOf(this.field);
    TweenLite.killTweensOf(this.field.scale);
    super.destroy();
  }
  static ANIM_TIME = 1;
  static TO_Y = -30;
  static SHIFT_X = 20;
  static SHIFT_Y = 20;
}
