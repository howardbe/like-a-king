import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
import { NotifyManager } from "../../../main/notify/NotifyManager.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class NotifyItem extends Container {
  constructor(mode, data) {
    super();
    this.mode = mode;
    this.data = data;
    this.closeButton = new Button(new Sprite(Texture.fromImage("notificationCloseBtn.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.addChild(this.closeButton.view);
    this.closeButton.view.position.set(130, 120);
    this.closeButton.view.visible = false;
    this.back = new NineSlicePlane(Texture.fromImage("notificationBack.png"), 129, 10, 70);
    this.baseWidth = this.back.width;
    this.addChild(this.back);
  }
  shiftToIndex(unnamed) {
    TweenLite.to(this, 0.3, {
      y: -GlobalScene.centerY + unnamed * 160 + 100,
    });
  }
  show(unnamed) {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    GlobalScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
    this.y = -GlobalScene.centerY + unnamed * 160 + 100;
    this.x = -GlobalScene.centerX - this.back.width;
    this.closeButton.view.x = this.notifyWidth - 100;
    TweenLite.to(this, 0.3, {
      x: -GlobalScene.centerX,
    });
    TweenLite.to(this.back, 0.5, {
      ease: Back.easeOut,
      width: this.notifyWidth,
      onComplete: this.showComplete.bind(this),
    });
    SoundManager.playSound(["snd_emoSplash"], SoundMode.SOUND);
    GlobalScene.frontMenuContainer.addChild(this);
  }
  showComplete() {
    this.closeButton.addListener(UIComEvent.TAP, this.onClose, this);
    this.closeButton.view.visible = true;
    TweenLite.to(this.closeButton.view, 0.3, {
      x: this.closeButton.view.x + 100,
    });
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.closeButton.view.visible = false;
    this.closeButton.removeListener(UIComEvent.TAP, this.onClose, this);
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this);
    TweenLite.to(this.back, 0.3, {
      ease: Back.easeIn,
      width: 204,
    });
    TweenLite.to(this, 0.2, {
      delay: 0.3,
      x: -GlobalScene.centerX - this.back.width,
      onComplete: this.hideComplete.bind(this),
    });
  }
  hideComplete() {
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this);
    GlobalScene.frontMenuContainer.removeChild(this);
    NotifyManager.instance.remove(this);
    this.destroy();
  }
  hideTemporary() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.closeButton.removeListener(UIComEvent.TAP, this.onClose, this);
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this);
    this.closeButton.view.visible = false;
    this.back.width = this.baseWidth;
    GlobalScene.frontMenuContainer.removeChild(this);
  }
  onClose() {
    this.hide();
  }
  onResize() {
    this.x = -GlobalScene.centerX;
  }
  destroy() {
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this);
    GlobalScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.onClose, this);
    super.destroy();
  }
}
