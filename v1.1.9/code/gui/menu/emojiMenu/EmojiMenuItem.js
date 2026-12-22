import { Button } from "../../../com/valsap/ui/Button.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const Spine = PIXI.spine.Spine;
export class EmojiMenuItem {
  constructor(container, structure, callback) {
    this.structure = structure;
    this.callback = callback;
    this.button = new Button(new Container());
    let spine = new Spine(StaticStore.getResource(this.structure.instance).spineData);
    spine.state.setAnimation(0, this.structure.menuSkin, false);
    this.button.view.addChild(spine);
    this.button.attachSound("snd_clickBase");
    this.container = container;
    this.button.view.y = GlobalScene.centerY + 200;
  }
  async show() {
    if (this.isShowed) {
      return;
    }
    TweenLite.killTweensOf(this.button.view);
    this.isShowed = true;
    this.container.addChild(this.button.view);
    TweenLite.to(this.button.view, EmojiMenuItem.TIME_TO_SHOW, {
      y: GlobalScene.centerY - 150,
      delay: Math.random() * EmojiMenuItem.TIME_TO_DELAY,
      ease: Back.easeOut,
    });
    this.button.addListener(UIComEvent.DOWN, this.showEmo, this);
  }
  showEmo() {
    this.callback(this.structure);
  }
  async hide() {
    if (!this.isShowed) {
      return;
    }
    TweenLite.killTweensOf(this.button.view);
    this.isShowed = false;
    TweenLite.to(this.button.view, EmojiMenuItem.TIME_TO_SHOW, {
      y: GlobalScene.centerY + 200,
      delay: Math.random() * EmojiMenuItem.TIME_TO_DELAY,
      ease: Back.easeIn,
      onComplete: this.hideComplete.bind(this),
    });
    this.button.removeListener(UIComEvent.DOWN, this.showEmo, this);
  }
  hideComplete() {
    this.button.removeListener(UIComEvent.DOWN, this.showEmo, this);
    this.container.removeChild(this.button.view);
  }
  getDisplay() {
    return this.button.view;
  }
  destroy() {
    this.hideComplete();
    TweenLite.killTweensOf(this.button.view);
  }
  static TIME_TO_SHOW = 0.3;
  static TIME_TO_DELAY = 0.2;
}
