import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
const Spine = PIXI.spine.Spine;
const Container = PIXI.Container;
export class Goblin extends Container {
  constructor() {
    super();
    this.skin = new Spine(StaticStore.getResource("goblin").spineData);
    this.addChild(this.skin);
  }
  setState(state) {
    if (this.state == state) {
      return;
    }
    this.state = state;
    this.showAnim().catch((error) => {
      Logger.warn("Show goblin anim error:", error);
    });
  }
  async showAnim() {
    if (!this.state) {
      Logger.warn("Goblin does't have state yet.");
      return;
    }
    let random = ArrayUtils.getRandom(this.state.states);
    if (this.anim) {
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
  }
  async destroy() {
    await this.hide();
    this.skin.destroy();
    this.skin.state.clearListeners();
  }
}
