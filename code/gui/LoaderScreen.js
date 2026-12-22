import { LoaderBtn } from "./LoaderBtn.js";
import { LoaderProgressBar } from "./LoaderProgressBar.js";
import { FrameErrors } from "../FrameErrors.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TweenLite = gsap.TweenLite;
const BitmapText = PIXI.extras.BitmapText;
export class LoaderScreen extends Container {
  async init(container, unnamed) {
    this.container = container;
    let unnamed2 = 0;
    this.back = new Container();
    let sprite;
    for (let progressConfItem of LoaderScreen.PROGRESS_CONF) {
      sprite = new Sprite(Texture.fromImage(progressConfItem));
      sprite.scale.set(1 + (1 - unnamed) / unnamed);
      sprite.position.set(unnamed2, 0);
      this.back.addChild(sprite);
      unnamed2 += sprite.width;
    }
    this.back.pivot.set(unnamed2 / 2, sprite.height / 2);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("preloaderProgressBack.png"), 65, 40, 65, 40);
    nineSlicePlane.width = 697;
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("preloaderProgressFront.png"), 37, 5, 37, 5);
    nineSlicePlane2.width = 643;
    this.progressBar = new LoaderProgressBar(nineSlicePlane2, nineSlicePlane, 85);
    this.progressField = new BitmapText("0%", LoaderScreen.PERCENT_FONT);
    this.progressField.anchor = 0.5;
    this.descField = new BitmapText("", LoaderScreen.DESC_FONT);
    this.descField.anchor = 0.5;
    this.progressBar.y = 285;
    this.progressField.y = 275;
    this.descField.y = 370;
    this.addChild(this.back);
    this.addChild(this.progressBar);
    this.addChild(this.descField, this.progressField);
  }
  initDescriptions(descConfig) {
    this.descConfig = descConfig;
    this.showDescription = this.showDescription.bind(this);
    this.showDescription();
  }
  showDescription() {
    if (!this.descConfig || !this.descConfig.length) {
      return;
    }
    if (!this.descToShow || !this.descToShow.length) {
      this.descToShow = this.descConfig.concat();
    }
    let unnamed = Math.floor(Math.random() * this.descToShow.length);
    if (unnamed == this.descToShow.length) {
      unnamed--;
    }
    this.descField.alpha = 1;
    this.descField.text = this.descToShow[unnamed];
    TweenLite.to(this.descField, 0.3, {
      delay: LoaderScreen.DESC_DELAY,
      alpha: 0,
      onComplete: this.showDescription,
    });
    this.descToShow.splice(unnamed, 1);
  }
  showPercent(unnamed) {
    this.progressBar.value = unnamed;
    this.progressField.text = Math.floor(this.progressBar.value) + "%";
  }
  showMessage(localeItem) {
    this.progressBar.visible = true;
    this.progressField.visible = true;
    this.progressField.text = localeItem;
  }
  showAlert(base, unnamed, unnamed2) {
    base = base ? base : FrameErrors.getBase();
    TweenLite.killTweensOf(this.descField);
    this.progressBar.visible = this.progressField.visible = this.descField.visible = false;
    TweenLite.to(this.back, 0.3, {
      alpha: 0.2,
    });
    let bitmapText = new BitmapText(base, LoaderScreen.ALERT_FONT);
    bitmapText.maxWidth = 1200;
    bitmapText.anchor = 0.5;
    bitmapText.y = -80;
    this.addChild(bitmapText);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("preloaderButton.png"), 29, 29, 29, 29);
    nineSlicePlane.width = 350;
    nineSlicePlane.height = 120;
    this.alertBtn = new LoaderBtn(unnamed ? unnamed : "OK", LoaderScreen.BTN_FONT, unnamed2);
    this.alertBtn.y = bitmapText.y + bitmapText.textHeight / 2 + 120;
    this.addChild(this.alertBtn);
  }
  hideInfo() {
    this.progressBar.visible = false;
    this.progressField.visible = false;
    this.descField.visible = false;
    TweenLite.killTweensOf(this.descField);
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.container.addChild(this);
  }
  destroy() {
    if (!this.isShow) {
      return;
    }
    TweenLite.killTweensOf(this.descField);
    this.isShow = false;
    this.container.removeChild(this);
    super.destroy();
  }
  static PERCENT_FONT = {
    font: "70px yanone",
    align: "center",
    tint: 16777215,
  };
  static ALERT_FONT = {
    font: "70px yanone",
    align: "center",
    tint: 16777215,
  };
  static DESC_FONT = {
    font: "60px yanone-stroke",
    align: "center",
    tint: 16777215,
  };
  static BTN_FONT = {
    font: "50px yanone",
    align: "center",
    tint: 16777215,
  };
  static PROGRESS_CONF = ["loaderBack_0", "loaderBack_1"];
  static DESC_DELAY = 4;
}
