import { SceneConfig } from "./SceneConfig.js";
import { GlobalScene } from "../../main/scene/GlobalScene.js";
const TweenLite = gsap.TweenLite;
export class SceneCamera {
  constructor(container) {
    this.container = container;
    this.gameSize = GlobalScene.fsHeight / SceneConfig.FIELD_GAME_BACK_Y;
    if (SceneConfig.FIELD_GAME_BACK_X * this.gameSize > GlobalScene.fsWidth) {
      this.gameSize = GlobalScene.fsWidth / SceneConfig.FIELD_GAME_BACK_X;
    }
    this.zoomSize = GlobalScene.fsHeight / SceneConfig.FIELD_FULL_BACK_Y;
    if (SceneConfig.FIELD_FULL_BACK_X * this.zoomSize < GlobalScene.fsWidth) {
      this.zoomSize = GlobalScene.fsWidth / SceneConfig.FIELD_FULL_BACK_X;
    }
  }
  showStart(unnamed) {
    this.isActive = false;
    this.container.scale.set(this.zoomSize);
    TweenLite.to(this.container.scale, SceneConfig.TIME_TO_SHOW_START, {
      x: this.gameSize,
      y: this.gameSize,
      onComplete: this.showStartComplete.bind(this),
      onCompleteParams: [unnamed],
    });
  }
  showStartComplete(callback) {
    this.isActive = true;
    callback();
  }
  getOver(unnamed) {
    setTimeout(this.showOver.bind(this), unnamed);
  }
  showOver() {
    this.isActive = false;
    TweenLite.killTweensOf(this.container);
    TweenLite.killTweensOf(this.container.scale);
    this.container.position.set(0, 0);
    TweenLite.to(this.container.scale, SceneConfig.TIME_TO_SHOW_OVER, {
      x: this.zoomSize,
      y: this.zoomSize,
    });
  }
  shake() {
    if (!this.isActive) {
      return;
    }
    TweenLite.to(this.container, 0.3, {
      bezier: {
        values: [
          {
            x: -18,
            y: 18,
          },
          {
            x: 15,
            y: -15,
          },
          {
            x: -10,
            y: 10,
          },
          {
            x: 5,
            y: -5,
          },
          {
            x: 0,
            y: 0,
          },
        ],
      },
    });
    TweenLite.to(this.container.scale, 0.3, {
      bezier: {
        values: [
          {
            x: 1.02,
            y: 1.02,
          },
          {
            x: this.gameSize,
            y: this.gameSize,
          },
        ],
      },
    });
  }
  destroy() {
    this.isActive = false;
    TweenLite.killTweensOf(this.container);
    TweenLite.killTweensOf(this.container.scale);
    this.container.scale.set(1);
  }
}
