import { GameItemAsset } from "../../../../../../../code/game/scene/items/assets/GameItemAsset.js";
import { GameItemAssetType } from "../GameItemAssetType.js";
const AnimatedSprite = PIXI.extras.AnimatedSprite;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const Power0 = gsap.Power0;
export class GameItemTimer extends GameItemAsset {
  constructor(type, item, callback) {
    super(type, item);
    this.callback = callback;
  }
  async init() {
    this.anim = AnimatedSprite.fromFrames(GameItemTimer.SPRITES);
    this.anim.anchor.set(0.5);
    this.anim.y = -this.item.structure.height;
    this.frame = this.anim.totalFrames - 1;
    this.item.addChild(this.anim);
    this.anim.alpha = 0;
    TweenLite.to(this.anim, 0.3, {
      ease: Back.easeOut,
      alpha: 1,
      y: -this.item.structure.height - 70,
    });
    let timeToRespawnItem = this.item.structure.timeToRespawn[0];
    TweenLite.to(this, timeToRespawnItem / 1000, {
      frame: 1,
      ease: Power0.easeNone,
      onComplete: this.callback,
      onCompleteParams: [GameItemAssetType.TIMER],
    });
  }
  set frame(frame) {
    this.anim.gotoAndStop(frame);
  }
  get frame() {
    return this.anim.currentFrame;
  }
  destroy() {
    this.item.removeChild(this.anim);
    TweenLite.killTweensOf(this.anim);
    TweenLite.killTweensOf(this);
    super.destroy();
  }
  static SPRITES = [
    "timeAnim00.png",
    "timeAnim01.png",
    "timeAnim02.png",
    "timeAnim03.png",
    "timeAnim04.png",
    "timeAnim05.png",
    "timeAnim06.png",
    "timeAnim07.png",
    "timeAnim08.png",
    "timeAnim09.png",
    "timeAnim10.png",
    "timeAnim11.png",
    "timeAnim12.png",
  ];
}
