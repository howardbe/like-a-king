import { GameItemAsset } from "../../../../../../../code/game/scene/items/assets/GameItemAsset.js";
import { Collections } from "../../../../../collections/Collections.js";
import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../../GameConfig.js";
import { GameItemAssetType } from "../GameItemAssetType.js";
const Spine = PIXI.spine.Spine;
const TweenLite = gsap.TweenLite;
export class GameItemBuilderHover extends GameItemAsset {
  constructor(instance, type, item, callback) {
    super(type, item);
    this.instance = instance;
    this.callback = callback;
  }
  async init() {
    let race = Collections.races.getById(this.item.owner.race);
    this.animation = new Spine(StaticStore.getResource(race.hover).spineData);
    this.animation.skeleton.setSkinByName(GameConfig.COLORS[this.item.getColor()]);
    this.animation.autoUpdate = true;
    this.animation.state.setAnimation(0, this.instance, true);
    this.item.addChild(this.animation);
    TweenLite.to(this.animation, 0.3, {
      delay: this.item.structure.timeToBuild / 1000,
      y: 0,
      alpha: 0,
      onComplete: this.callback,
      onCompleteParams: [GameItemAssetType.BUILDER],
    });
  }
  destroy() {
    TweenLite.killTweensOf(this.animation);
    this.item.removeChild(this.animation);
    this.animation.autoUpdate = false;
    super.destroy();
  }
}
