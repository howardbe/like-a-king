const Container = PIXI.Container;
export class LoaderProgressBar extends Container {
  constructor(frontSkin, backSkin, minWidth = 0) {
    super();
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
  set value(value) {
    value = value < 1 ? 1 : value;
    value = value > 100 ? 100 : value;
    this._value = value;
    let value2 = value / 100;
    let unnamed = this.fullWidth * value2;
    if (unnamed) {
      unnamed = unnamed < this.minWidth ? this.minWidth : unnamed;
      this.frontSkin.width = unnamed;
    }
  }
  get value() {
    return this._value;
  }
}
