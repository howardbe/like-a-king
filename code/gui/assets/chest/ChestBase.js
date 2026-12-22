import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { ChestState } from "./ChestState.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
const Spine = PIXI.spine.Spine;
export class ChestBase extends Container {
  constructor(structure) {
    super();
    this.structure = structure;
  }
  async init() {
    if (!this.isInit) {
      this.isInit = true;
      this.animation = new Spine(StaticStore.getResource(this.structure.pack).spineData);
      this.animation.skeleton.setSkinByName(this.structure.img);
      this.addChild(this.animation);
      this.animation.autoUpdate = this.isPlay;
    }
  }
  setState(state) {
    this.setStateAsync(state).catch((error) => {
      Logger.warn("Change box state error:", error);
    });
  }
  async setStateAsync(stateAsync) {
    await this.init();
    switch (stateAsync) {
      case ChestState.APPEAR:
        this.animation.state.setAnimation(0, "appear", false);
        this.animation.state.addAnimation(0, "idle", true, 0);
        break;
      case ChestState.LOCKED:
        this.animation.state.setAnimation(0, "idle", true);
        break;
      case ChestState.UNLOCKING:
        this.animation.state.setAnimation(0, "lockpicking", true);
        break;
      case ChestState.READY:
        this.animation.state.setAnimation(0, "ready", true);
        break;
      case ChestState.TAP_ME:
        this.animation.state.setAnimation(0, "tapMe", true);
        break;
      case ChestState.POPUP:
        this.animation.state.setAnimation(0, "popup1", true);
        break;
      case ChestState.UNLOCK_ME:
        if (this.animation.state.getCurrent(0)) {
          this.animation.state.getCurrent(0).loop = false;
          this.animation.state.addAnimation(0, "unlockMe", true, 0);
        } else {
          this.animation.state.setAnimation(0, "unlockMe", true);
        }
        break;
      case ChestState.GET_CARD:
        SoundManager.playSound(["snd_chestOpen"], SoundMode.SOUND);
        this.animation.state.setAnimation(0, "openOnce", false);
        this.animation.state.addAnimation(0, "tapMe", true, 0);
    }
  }
  pause() {
    if (this.isPlay) {
      this.isPlay = false;
      if (this.isInit) {
        this.animation.autoUpdate = false;
      }
    }
  }
  play() {
    if (!this.isPlay) {
      this.isPlay = true;
      if (this.isInit) {
        this.animation.autoUpdate = true;
      }
    }
  }
  async destroy() {
    this.pause();
    this.removeChildren();
    super.destroy();
  }
}
