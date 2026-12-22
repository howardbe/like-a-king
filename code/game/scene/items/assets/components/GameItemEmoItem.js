import { Collections } from "../../../../../collections/Collections.js";
import { SoundManager, SoundMode } from "../../../../../sound/SoundManager.js";
import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const Spine = PIXI.spine.Spine;
export class GameItemEmoItem extends Container {
  constructor(coins, race, container) {
    super();
    this.container = container;
    let emoji = Collections.emoji.getEmoji(race, coins);
    this.back = new Sprite(Texture.fromImage("gameMenu_emojiBack.png"));
    this.back.anchor.set(0.5, 1);
    this.addChild(this.back);
    this.icon = new Spine(StaticStore.getResource(emoji.instance).spineData);
    this.icon.state.setAnimation(0, emoji.activeSkin, false);
    this.addChild(this.icon);
  }
  show(callback) {
    this.callback = callback;
    this.container.addChild(this);
    this.icon.scale.set(0.1, 0.1);
    this.back.scale.set(0.1, 0.1);
    this.alpha = 0;
    this.icon.y = 100;
    TweenLite.to(this.back.scale, GameItemEmoItem.SHOW_TIME, {
      ease: Back.easeOut,
      x: 1,
      y: 1,
    });
    TweenLite.to(this.icon.scale, GameItemEmoItem.SHOW_TIME, {
      delay: GameItemEmoItem.SHOW_ICON_DELAY,
      ease: Back.easeOut,
      x: 1,
      y: 1,
    });
    TweenLite.to(this.icon, GameItemEmoItem.ICON_SHOW_TIME, {
      delay: GameItemEmoItem.SHOW_ICON_DELAY,
      ease: Back.easeOut,
      y: -80,
    });
    TweenLite.to(this, GameItemEmoItem.SHOW_TIME, {
      alpha: 1,
      onComplete: this.showComplete.bind(this),
    });
    SoundManager.playSound(["snd_emoSplash"], SoundMode.SOUND);
  }
  showComplete() {
    this.hide();
  }
  hide() {
    SoundManager.playSound(["snd_emoRemove"], SoundMode.SOUND);
    TweenLite.to(this.back.scale, GameItemEmoItem.ICON_SHOW_TIME, {
      delay: GameItemEmoItem.SHOW_DELAY + GameItemEmoItem.SHOW_ICON_DELAY,
      x: 0.1,
      y: 0.1,
    });
    TweenLite.to(this.icon, GameItemEmoItem.SHOW_TIME, {
      delay: GameItemEmoItem.SHOW_DELAY,
      ease: Back.easeIn,
      y: 100,
    });
    TweenLite.to(this.icon.scale, GameItemEmoItem.ICON_SHOW_TIME, {
      delay: GameItemEmoItem.SHOW_DELAY + GameItemEmoItem.SHOW_ICON_DELAY,
      x: 0.1,
      y: 0.1,
    });
    TweenLite.to(this, GameItemEmoItem.SHOW_TIME, {
      delay: GameItemEmoItem.SHOW_DELAY + GameItemEmoItem.SHOW_ICON_DELAY,
      alpha: 0,
      onComplete: this.hideComplete.bind(this),
    });
  }
  hideComplete() {
    this.callback();
  }
  destroy() {
    TweenLite.killTweensOf(this.icon.scale);
    TweenLite.killTweensOf(this.back.scale);
    TweenLite.killTweensOf(this.icon);
    TweenLite.killTweensOf(this);
    this.container.removeChild(this);
  }
  static ICON_SHOW_TIME = 0.3;
  static SHOW_TIME = 0.2;
  static SHOW_ICON_DELAY = 0.1;
  static SHOW_DELAY = 1.5;
}
