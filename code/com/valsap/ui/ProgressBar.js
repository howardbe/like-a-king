const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
export class ProgressBar extends Container {
  constructor(frontSkin, backSkin, i = 0, minWidth = 0) {
    super();
    this.timeToTween = i || ProgressBar.ANIMATION_TO_FULL;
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
  resizeBar(fsWidth) {
    this.fullWidth = this.frontSkin.width = fsWidth;
    this.frontSkin.position.set(-this.frontSkin.width / 2, -this.frontSkin.height / 2);
  }
  set value(value) {
    this.frontSkin.visible = value > 0;
    value = (value = value < 1 ? 1 : value) > 100 ? 100 : value;
    this._value = value;
    let value2 = value / 100;
    let i = this.fullWidth * value2;
    if (i) {
      i = i < this.minWidth ? this.minWidth : i;
      if (this.isTween) {
        TweenLite.killTweensOf(this.frontSkin);
        TweenLite.to(this.frontSkin, this.timeToTween * value2, {
          width: i,
        });
      } else {
        this.frontSkin.width = i;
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
  destroy(e) {
    TweenLite.killTweensOf(this.frontSkin);
  }
  static ANIMATION_TO_FULL = 0.5;
}
