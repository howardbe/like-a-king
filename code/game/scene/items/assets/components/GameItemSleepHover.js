import { GameItemAsset } from "../GameItemAsset.js";
import { Collections } from "../../../../../collections/Collections.js";
import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../../GameConfig.js";
const Spine = PIXI.spine.Spine;
const TweenLite = gsap.TweenLite;
export class GameItemSleepHover extends GameItemAsset {
  async init() {
    let race = Collections.races.getById(this.item.owner.race);
    this.animation = new Spine(StaticStore.getResource(race.hover).spineData);
    this.animation.skeleton.setSkinByName(GameConfig.COLORS[this.item.getColor()]);
    this.animation.autoUpdate = true;
    this.animation.state.setAnimation(0, "sleep", true);
    this.animation.y = -this.item.structure.height * 2;
    this.item.addChild(this.animation);
  }
  destroy() {
    TweenLite.killTweensOf(this.animation);
    this.item.removeChild(this.animation);
    this.animation.autoUpdate = false;
    super.destroy();
  }
}
