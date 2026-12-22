import { WaysConfig } from "./config/WaysConfig.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class WayItemSkin {
  constructor(target) {
    this.target = target;
  }
  draw(config, t, point) {
    this.config = config;
    if (point) {
      this.skin = new Sprite(Texture.fromImage(t ? config.line : config.lineInactive));
      let dx = this.target.guide.x - point.x;
      let dy = this.target.guide.y - point.y;
      let angle = Math.atan2(dy, dx);
      this.skin.anchor.set(0.5, 0.5);
      this.skin.position.set(
        -Math.cos(angle) * this.target.view.cHalfSize,
        -Math.sin(angle) * this.target.view.cHalfSize,
      );
      this.skin.rotation = angle;
    } else {
      this.skin = new Sprite(Texture.fromImage(t ? config.cross : config.crossInactive));
      this.skin.anchor.set(0.5, 0.5);
    }
    this.skin.x += config.shift.x;
    this.skin.y += config.shift.y;
    this.skin.alpha = config.alpha;
    this.target.addChild(this.skin);
  }
  select() {
    if (!this.isSelected) {
      TweenLite.killTweensOf(this.skin);
      this.isSelected = true;
      this.skin.alpha = 1;
    }
  }
  deselect(e) {
    TweenLite.killTweensOf(this.skin);
    if (e) {
      this.skin.alpha = this.config.alpha;
    } else {
      if (!this.isSelected) {
        return;
      }
      TweenLite.to(this.skin, WaysConfig.DESELECT_WAY_ANIM_TIME, {
        delay: WaysConfig.DESELECT_WAY_ANIM_DELAY,
        alpha: this.config.alpha,
      });
    }
    this.isSelected = false;
  }
  clearCurrent() {
    if (this.skin) {
      TweenLite.killTweensOf(this.skin);
      this.target.removeChild(this.skin);
      this.skin.destroy();
      delete this.skin;
    }
  }
  destroy() {
    this.clearCurrent();
  }
}
