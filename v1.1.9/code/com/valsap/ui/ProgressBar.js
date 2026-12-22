const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
export class ProgressBar extends Container {
  constructor(frontSkin, backSkin, unnamed = 0, minWidth = 0) {
    super();
    this.timeToTween = unnamed ? unnamed : ProgressBar.ANIMATION_TO_FULL;
    this.frontSkin = frontSkin;
    this.frontSkin.position.set(-this.frontSkin.width / 2, -this.frontSkin.height / 2);
    this.fullWidth = frontSkin.width;
    this.minWidth = minWidth;
    if (backSkin) {
      this.backSkin = backSkin;
      this.backSkin.position.set(-this.backSkin.width / 2, -this.backSkin.height / 2);
      this.addChild(this.backSkin);
    }
    this.addChild(this.frontSkin);
    this.value = 0;
  }
  resizeBar(unnamed) {
    this.fullWidth = this.frontSkin.width = unnamed;
    this.frontSkin.position.set(-this.frontSkin.width / 2, -this.frontSkin.height / 2);
  }
  set value(value) {
    value = value < 1 ? 1 : value;
    value = value > 100 ? 100 : value;
    this._value = value;
    let value2 = value / 100;
    let unnamed = this.fullWidth * value2;
    if (unnamed) {
      unnamed = unnamed < this.minWidth ? this.minWidth : unnamed;
      if (this.isTween) {
        TweenLite.killTweensOf(this.frontSkin);
        TweenLite.to(this.frontSkin, this.timeToTween * value2, {
          width: unnamed,
        });
      } else {
        this.frontSkin.width = unnamed;
      }
    }
  }
  get value() {
    return this._value;
  }
  set isTween(isTween) {
    this._isTween = isTween;
  }
  get isTween() {
    return this._isTween;
  }
  destroy(unnamed) {
    TweenLite.killTweensOf(this.frontSkin);
  }
  static ANIMATION_TO_FULL = 0.5;
}
