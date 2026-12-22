import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { CharacterBubble } from "./CharacterBubble.js";
const Container = PIXI.Container;
export class Character extends Container {
  constructor(skin, bubble, font, bubbleShift, bubbleWidth) {
    super();
    this.skin = skin;
    this.bubbleShift = bubbleShift;
    this.bubbleWidth = bubbleWidth;
    this.bubble = bubble;
    this.font = font;
    this.addChild(this.skin);
  }
  setSkin(skin) {
    this.skin.skeleton.setSkinByName(skin);
  }
  setState(states) {
    this.states = states;
    this.showAnim().catch((error) => {
      Logger.warn("Show goblin anim error:", error);
    });
  }
  async showAnim() {
    if (!this.states) {
      Logger.warn("Character does't have state yet.");
      return;
    }
    let random = ArrayUtils.getRandom(this.states);
    if (this.anim) {
      this.skin.state.clearTrack(0);
      this.skin.stateData.setMix(this.anim, random, 0.2);
    }
    this.skin.state.setAnimation(0, random, false);
    this.anim = random;
  }
  async show() {
    this.skin.autoUpdate = true;
    this.skin.state.addListener({
      complete: this.showAnim.bind(this),
    });
  }
  async hide() {
    this.skin.autoUpdate = false;
    this.skin.state.clearListeners();
    this.hideMessage();
  }
  async destroy() {
    await this.hide();
    this.skin.destroy();
    this.skin.state.clearListeners();
  }
  showMessage(localeItem, t = -1) {
    if (this.bubble && this.font) {
      if (this.currentBubble) {
        this.hideMessage();
      }
      this.currentBubble = new CharacterBubble(
        this,
        this.bubble,
        this.font,
        localeItem,
        0,
        this.bubbleShift ? this.bubbleShift : -this.skin.height * 0.8,
        this.bubbleWidth ? this.bubbleWidth : 450,
      );
      this.currentBubble.show(t);
    }
  }
  hideMessage() {
    if (this.currentBubble) {
      this.currentBubble.hide();
      delete this.currentBubble;
    }
  }
}
