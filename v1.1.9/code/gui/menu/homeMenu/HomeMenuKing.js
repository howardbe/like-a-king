import { ProcessManager } from "../../../main/ProcessManager.js";
import { Collections } from "../../../collections/Collections.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Spine = PIXI.spine.Spine;
export class HomeMenuKing {
  constructor(container) {
    this.container = container;
  }
  async refreshRace() {
    await this.clearCurrent();
    let activeRace = ProcessManager.user.decks.getActiveRace();
    let race = Collections.races.getById(activeRace);
    this.anim = new Spine(StaticStore.getResource("king").spineData);
    this.anim.skeleton.setSkinByName(race.king);
    this.anim.y = -115;
    this.changeAnimation().catch((error) => {
      Logger.warn("Change king anim error:", error);
    });
    this.anim.state.addListener({
      complete: this.changeAnimation.bind(this),
    });
    this.anim.interactiveChildren = false;
    this.container.addChild(this.anim);
  }
  async changeAnimation() {
    this.anim.state.setAnimation(0, ArrayUtils.getRandom(HomeMenuKing.ANIMATIONS), false);
  }
  async activate() {
    await this.refreshRace().catch((error) => {
      Logger.warn("Refresh king by race error:", error);
    });
    this.anim.autoUpdate = true;
    ProcessManager.user.addListener(UserEvent.CHANGE_RACE, this.refreshRace, this);
  }
  deactivate() {
    this.anim.autoUpdate = false;
    ProcessManager.user.removeListener(UserEvent.CHANGE_RACE, this.refreshRace, this);
  }
  async clearCurrent() {
    if (this.anim) {
      this.anim.state.removeListener({
        complete: this.changeAnimation.bind(this),
      });
      this.container.removeChild(this.anim);
      this.anim.autoUpdate = false;
      delete this.anim;
    }
  }
  static ANIMATIONS = [
    "idle",
    "idle",
    "idle",
    "idle",
    "idle",
    "idle",
    "idle2",
    "idle2",
    "idle2",
    "idle2",
    "idle2",
    "idle3",
    "idle4",
    "idle5",
  ];
}
