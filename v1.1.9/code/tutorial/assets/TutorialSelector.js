const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
const Texture = PIXI.Texture;
export class TutorialSelector {
  constructor(container) {
    this.container = container;
    this.skin = new Sprite(Texture.fromImage("tutorialBorder.png"));
    this.skin.anchor.set(0.5, 0.5);
    this.skin.alpha = 0;
  }
  showLoop(point) {
    this.skin.scale.set(1.2);
    this.skin.position.set(point.x, point.y);
    this.show();
    this.animate();
  }
  animate() {
    let unnamed = this.skin.scale.x == 1.2 ? 1.4 : 1.2;
    TweenLite.to(this.skin.scale, TutorialSelector.ANIM_TIME, {
      x: unnamed,
      y: unnamed,
      onComplete: this.animate.bind(this),
    });
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.container.addChild(this.skin);
    TweenLite.to(this.skin, TutorialSelector.TIME_TO_SHOW, {
      alpha: 1,
    });
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.container.removeChild(this.skin);
  }
  destroy() {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    this.hide();
    TweenLite.killTweensOf(this.skin);
    TweenLite.killTweensOf(this.skin.scale);
    this.skin.destroy();
  }
  static TIME_TO_SHOW = 0.3;
  static ANIM_TIME = 0.5;
}
