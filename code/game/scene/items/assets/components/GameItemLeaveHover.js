import { GameItemAsset } from "../GameItemAsset.js";
import { GameItemAssetType } from "../GameItemAssetType.js";
import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
import { Collections } from "../../../../../collections/Collections.js";
import { GameConfig } from "../../../../GameConfig.js";
import { SoundManager, SoundMode } from "../../../../../sound/SoundManager.js";
const Spine = PIXI.spine.Spine;
export class GameItemLeaveHover extends GameItemAsset {
  constructor(type, item, callback) {
    super(type, item);
    this.callback = callback;
  }
  async init() {
    SoundManager.playSound(["snd_castleFlag"], SoundMode.SOUND, false, this.item);
    let race = Collections.races.getById(this.item.owner.race);
    this.animation = new Spine(StaticStore.getResource(race.hover).spineData);
    this.animation.skeleton.setSkinByName(GameConfig.COLORS[this.item.getColor()]);
    this.animation.autoUpdate = true;
    this.animation.state.addListener({
      complete: this.onCompleteShow.bind(this),
    });
    this.animation.state.setAnimation(0, "flagpants", false);
    this.animation.y = 20;
    this.item.addChildAt(this.animation, 0);
  }
  onCompleteShow() {
    this.callback([GameItemAssetType.CASTLE_LEAVE]);
  }
  destroy() {
    this.animation.state.clearListeners();
    this.item.removeChild(this.animation);
    super.destroy();
  }
}
