import { StaticStore, LoaderEvent } from "../../com/valsap/net/sources/StaticStore.js";
import { ProgressBar } from "../../com/valsap/ui/ProgressBar.js";
import { GlobalScene } from "../../main/scene/GlobalScene.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { GlobalEvent } from "../../main/GlobalEvent.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { ArrayUtils } from "../../com/valsap/utils/ArrayUtils.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import { TextButton } from "../../../../code/com/valsap/ui/TextButton.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { UIComEvent } from "../../../../code/com/valsap/ui/UIComEvent.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
export class LoaderScreen {
  constructor() {
    this.container = new Container();
    this.back = new Sprite(Texture.fromImage("preloaderBack"));
    this.back.anchor.set(0.5, 0.5);
    this.messageField = new BitmapText("0%", Fonts.LOADER_PERCENT);
    this.messageField.anchor = 0.5;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("preloaderProgressBack.png"), 65, 40, 65, 40);
    nineSlicePlane.width = 697;
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("preloaderProgressFront.png"), 37, 5, 37, 5);
    nineSlicePlane2.width = 643;
    this.progressBar = new ProgressBar(nineSlicePlane2, nineSlicePlane, 0.2, 85);
    this.container.addChild(this.back);
    this.container.addChild(this.progressBar);
    this.container.addChild(this.messageField);
    this.descField = new BitmapText("", Fonts.LOADER_PERCENT_DESC);
    this.descField.anchor = 0.5;
    this.container.addChild(this.descField);
    this.progressBar.y = 285;
    this.messageField.y = 275;
    this.descField.y = 370;
  }
  onProgress(unnamed) {
    this.progressBar.value = unnamed;
    this.messageField.text = Math.floor(this.progressBar.value) + "%";
  }
  showMessage(localeItem) {
    this.messageField.text = localeItem;
  }
  showDescription() {
    if (!this.descToShow || !this.descToShow.length) {
      this.descToShow = LoaderScreen.DESC_LIST.concat();
    }
    let random = ArrayUtils.getRandom(this.descToShow);
    this.descToShow.splice(this.descToShow.indexOf(random), 1);
    this.descField.alpha = 1;
    this.descField.text = Locale.getByKey(random);
    TweenLite.to(this.descField, 0.3, {
      delay: LoaderScreen.DESC_DELAY,
      alpha: 0,
      onComplete: this.showDescription.bind(this),
    });
  }
  showAlert(unnamed, unnamed2, appPage) {
    TweenLite.killTweensOf(this.descField);
    this.progressBar.visible = this.messageField.visible = this.descField.visible = false;
    TweenLite.to(this.back, 0.3, {
      alpha: 0.2,
    });
    let bitmapText = new BitmapText(unnamed, Fonts.LOADER_PERCENT_DESC);
    bitmapText.maxWidth = 1200;
    bitmapText.anchor = 0.5;
    bitmapText.y = -80;
    this.container.addChild(bitmapText);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("preloaderButton.png"), 29, 29, 29, 29);
    nineSlicePlane.width = 350;
    nineSlicePlane.height = 120;
    this.alertBtn = new TextButton(nineSlicePlane, undefined, Fonts.LOADER_BUTTON);
    this.alertBtn.label = unnamed2;
    this.alertBtn.view.y = bitmapText.y + bitmapText.textHeight / 2 + 120;
    this.container.addChild(this.alertBtn.view);
    this.alertBtn.addListener(UIComEvent.TAP, () => {
      if (appPage) {
        window.location.href = appPage;
      } else {
        ProcessManager.onReload();
      }
    });
  }
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    GlobalScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
    await this.onResize().catch((error) => {
      Logger.warn("Resize loader screen error:", error);
    });
    this.container.alpha = 0;
    TweenLite.to(this.container, 0.3, {
      alpha: 1,
    });
    GlobalScene.instance.globalContainer.addChild(this.container);
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    TweenLite.to(this.container, 0.35, {
      alpha: 0,
      onComplete: this.hideComplete.bind(this),
    });
  }
  hideComplete() {
    GlobalScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
    GlobalScene.instance.globalContainer.removeChild(this.container);
    TweenLite.killTweensOf(this.descField);
  }
  addListeners() {
    StaticStore.instance.addListener(LoaderEvent.ON_PROGRESS, this.onProgress, this);
  }
  removeListeners() {
    StaticStore.instance.removeListener(LoaderEvent.ON_PROGRESS, this.onProgress, this);
  }
  async onResize() {
    this.back.height = GlobalScene.fsHeight;
    this.back.scale.x = this.back.scale.y;
  }
  static DESC_DELAY = 4;
  static DESC_LIST = [
    LocaleMap.LD_1,
    LocaleMap.LD_2,
    LocaleMap.LD_3,
    LocaleMap.LD_4,
    LocaleMap.LD_5,
    LocaleMap.LD_6,
    LocaleMap.LD_7,
    LocaleMap.LD_8,
    LocaleMap.LD_9,
    LocaleMap.LD_10,
  ];
}
