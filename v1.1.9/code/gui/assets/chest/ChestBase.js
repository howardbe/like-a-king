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
    this.boxSkin = new Spine(StaticStore.getResource(this.structure.pack).spineData);
    this.boxSkin.skeleton.setSkinByName(this.structure.img);
    this.addChild(this.boxSkin);
  }
  setState(state) {
    this.setStateAsync(state).catch((error) => {
      Logger.warn("Change box state error:", error);
    });
  }
  async setStateAsync(stateAsync) {
    switch (stateAsync) {
      case ChestState.APPEAR:
        this.boxSkin.state.setAnimation(0, "appear", false);
        this.boxSkin.state.addAnimation(0, "idle", true, 0);
        break;
      case ChestState.LOCKED:
        this.boxSkin.state.setAnimation(0, "idle", true);
        break;
      case ChestState.UNLOCKING:
        this.boxSkin.state.setAnimation(0, "lockpicking", true);
        break;
      case ChestState.READY:
        this.boxSkin.state.setAnimation(0, "ready", true);
        break;
      case ChestState.TAP_ME:
        this.boxSkin.state.setAnimation(0, "tapMe", true);
        break;
      case ChestState.POPUP:
        this.boxSkin.state.setAnimation(0, "popup1", true);
        break;
      case ChestState.CUP_TOP:
        this.boxSkin.state.setAnimation(0, "idleCup", true);
        break;
      case ChestState.UNLOCK_ME:
        if (this.boxSkin.state.getCurrent(0)) {
          this.boxSkin.state.getCurrent(0).loop = false;
          this.boxSkin.state.addAnimation(0, "unlockMe", true, 0);
        } else {
          this.boxSkin.state.setAnimation(0, "unlockMe", true);
        }
        break;
      case ChestState.GET_CARD:
        SoundManager.playSound(["snd_chestOpen"], SoundMode.SOUND);
        this.boxSkin.state.setAnimation(0, "openOnce", false);
        this.boxSkin.state.addAnimation(0, "tapMe", true, 0);
        break;
    }
  }
  pause() {
    this.boxSkin.autoUpdate = false;
  }
  play() {
    this.boxSkin.autoUpdate = true;
  }
  async destroy() {
    this.pause();
    this.removeChildren();
  }
}
