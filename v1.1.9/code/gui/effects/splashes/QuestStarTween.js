import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { BaseMenuEffect } from "./BaseMenuEffect.js";
import { GameMode } from "../../../main/GameMode.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const Spine = PIXI.spine.Spine;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
const Point = PIXI.Point;
export class QuestStarTween extends BaseMenuEffect {
  constructor(target, callback) {
    super([GameMode.MENU_BATTLE, GameMode.MENU_MANAGER, GameMode.MENU_LEAGUES, GameMode.MENU_RATINGS]);
    this.target = target;
    this.callback = callback;
    this.show();
  }
  show() {
    super.show();
    this.skin = new Spine(StaticStore.getResource("starGet").spineData);
    this.addChild(this.skin);
    this.skin.autoUpdate = true;
    this.listener = {
      complete: this.onShowComplete.bind(this),
    };
    this.skin.state.addListener(this.listener);
    this.skin.state.setAnimation(0, "appear", false);
    SoundManager.playSound(["snd_starJingle"], SoundMode.SOUND, false);
  }
  onShowComplete() {
    this.skin.state.removeListener(this.listener);
    this.skin.state.setAnimation(0, "twin", true);
    let point = GlobalScene.frontMenuContainer.toLocal(new Point(), this.target);
    TweenLite.to(this, 0.3, {
      ease: Power0.easeOut,
      x: point.x,
      y: point.y,
      onComplete: this.onTweenComplete.bind(this),
    });
  }
  onTweenComplete() {
    this.listener = {
      complete: this.hide.bind(this),
    };
    this.skin.state.addListener(this.listener);
    this.skin.state.setAnimation(0, "twinEnd", false);
  }
  hide() {
    this.skin.state.removeListener(this.listener);
    this.skin.autoUpdate = false;
    TweenLite.killTweensOf(this);
    this.callback();
    super.hide();
  }
  destroy() {
    super.destroy();
  }
}
