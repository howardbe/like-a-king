import { PopupsManager } from "./PopupsManager.js";
import { PopupEvent } from "./PopupEvent.js";
import { SoundManager, SoundMode } from "../../sound/SoundManager.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
export class Popup extends Container {
  constructor(container) {
    super();
    this.container = container;
  }
  async init(data) {
    this._data = data;
  }
  async open() {
    if (this.isShow) {
      throw new Error(this.constructor.name + " open error!");
    }
    this._isShow = true;
    await this.openAnimation();
    PopupsManager.instance.emit(PopupEvent.OPEN, this);
  }
  async openAnimation() {
    this.y = -this.height;
    this.alpha = 0;
    TweenLite.killTweensOf(this);
    TweenLite.to(this, PopupsManager.POPUP_SHOW_TIME, {
      y: 0,
      alpha: 1,
      onComplete: this.openComplete.bind(this),
    });
    SoundManager.playSound(["snd_popup"], SoundMode.SOUND);
  }
  async openComplete() {
    PopupsManager.instance.emit(PopupEvent.OPEN_COMPLETE);
  }
  async close(...e) {
    if (this.isShow) {
      this._isShow = false;
      await this.closeAnimation();
      PopupsManager.instance.emit(PopupEvent.CLOSE, this);
    }
  }
  async closeAnimation() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, PopupsManager.POPUP_HIDE_TIME, {
      alpha: 0,
      y: this.height,
      onComplete: this.closeComplete.bind(this),
    });
  }
  onResize() {}
  closeComplete() {
    PopupsManager.instance.emit(PopupEvent.CLOSE_COMPLETE, this);
  }
  hasAutoClose() {
    return true;
  }
  get isShow() {
    return this._isShow;
  }
  get data() {
    return this._data;
  }
}
