import { GameItemDirection } from "../../../../../code/game/scene/items/GameItemDirection.js";
import { SceneConfig } from "../SceneConfig.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../GameConfig.js";
import { GameItemState } from "./GameItemState.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { SceneEvent } from "../../../../../code/game/events/SceneEvent.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const TweenLite = gsap.TweenLite;
const EventEmitter = PIXI.utils.EventEmitter;
const Spine = PIXI.spine.Spine;
export class GameItemSkin extends EventEmitter {
  constructor(item, scale = 1) {
    super();
    this.direction = GameItemDirection.LEFT;
    this._z = 1;
    this.item = item;
    this.scale = scale;
  }
  async refreshOwner() {
    let color = this.item.getColor();
    if (color != -1) {
      let color2 = GameConfig.COLORS[color];
      if (color2) {
        this.skin.skeleton.setSkinByName(color2);
      } else {
        null;
      }
    }
  }
  async setDirection(direction) {
    let value = this.direction != direction;
    this.direction = direction;
    await this.setOptScale(this.direction);
    if (value) {
      await this.updateSkin();
    }
  }
  async onSwapStructure() {
    await this.destroySkin();
    await this.createSkin();
    await this.updateSkin();
    await this.refreshOwner();
  }
  async createSkin() {
    if (this.skin) {
      throw new Error(this + " skin is created");
    }
    this.skin = new Spine(StaticStore.getResource(this.item.structure.skin).spineData);
    this.skin.autoUpdate = true;
    await this.setOptScale(this.direction);
    this.item.addChildAt(this.skin, 0);
    await this.setDirection(this.direction);
  }
  async updateSkin() {
    await this.clearCurrent();
    this.item.alpha = 1;
    let flag = true;
    let random;
    let attackSpeed;
    let fr2;
    switch (this.item.state) {
      case GameItemState.CREATE:
        random = ArrayUtils.getRandom(this.item.structure.baseState);
        this.item.alpha = 0.3;
        break;
      case GameItemState.WAIT:
        random = this.item.structure.baseState[0];
        break;
      case GameItemState.BASE:
        if (this.item.structure.rMode == 1 && this.item.structure.baseStateR) {
          if (this.direction == GameItemDirection.LEFT) {
            random = ArrayUtils.getRandom(this.item.structure.baseState);
          } else {
            random = ArrayUtils.getRandom(this.item.structure.baseStateR);
          }
        } else {
          random = ArrayUtils.getRandom(this.item.structure.baseState);
        }
        break;
      case GameItemState.BUILD:
        random = this.item.structure.buildState[0];
        break;
      case GameItemState.ACTION:
        if (this.item.structure.actionState.length) {
          random = ArrayUtils.getRandom(this.item.structure.actionState);
        } else {
          return;
        }
        break;
      case GameItemState.DESTROY:
        random = this.item.structure.destroyState[0];
        break;
      case GameItemState.DEATH:
        random = this.item.structure.deathState[0];
        flag = false;
        break;
      case GameItemState.HIT:
        if (this.item.structure.hitState) {
          random = this.item.structure.hitState[0];
          flag = false;
        }
        break;
      case GameItemState.MISS:
        if (this.item.structure.missState) {
          random = this.item.structure.missState[0];
          flag = false;
        }
        break;
      case GameItemState.CASTLE_START:
        random = this.item.structure.startState[0];
        flag = false;
        break;
      case GameItemState.LEAVE:
        random = this.item.structure.leaveState[0];
        flag = false;
        break;
      case GameItemState.MINE:
        random = this.item.structure.mineState[0];
        flag = false;
        break;
      case GameItemState.MOVE:
        random = this.item.structure.moveState[0];
        break;
      case GameItemState.ATTACK:
        if (this.item.structure.rMode == 1 && this.item.structure.attackStateR) {
          if (this.direction == GameItemDirection.LEFT) {
            random = ArrayUtils.getRandom(this.item.structure.attackState);
          } else {
            random = ArrayUtils.getRandom(this.item.structure.attackStateR);
          }
        } else {
          random = ArrayUtils.getRandom(this.item.structure.attackState);
        }
        flag = false;
        attackSpeed = this.item.structure.attackSpeed;
        fr2 = random.fr ? random.fr : 0;
        break;
      default:
        random = ArrayUtils.getRandom(this.item.structure.baseState);
        break;
    }
    if (this.lastAnimationName) {
      this.skin.state.clearListeners();
      this.skin.stateData.setMix(this.lastAnimationName, random.skn, 0.2);
    }
    if (!flag) {
      this.skin.state.clearTrack(0);
      this.skin.skeleton.setToSetupPose();
      this.skin.state.addListener({
        complete: this.onAnimationComplete.bind(this),
      });
    }
    let unnamed = this.skin.state.setAnimation(0, random.skn, flag);
    if (attackSpeed) {
      this.skin.state.timeScale = (unnamed.animation.duration * (fr2 ? fr2 : 1)) / (attackSpeed / 1000);
    } else {
      this.skin.state.timeScale = 1;
    }
    this.lastAnimationName = random.skn;
    if (random.snd) {
      SoundManager.playSound(random.snd, SoundMode.SOUND, false, this.item);
    } else {
      null;
    }
  }
  async onAnimationComplete() {
    this.skin.state.clearListeners();
    this.emit(SceneEvent.STATE_COMPLETE);
  }
  async activate() {
    TweenLite.to(this, GameItemSkin.RAISE_ANIMATION_TIME, {
      bezier: {
        values: [
          {
            z: GameItemSkin.RAISE_ANIMATION_SHIFT,
          },
          {
            z: 0,
          },
        ],
      },
    });
  }
  async deactivate() {
    TweenLite.killTweensOf(this);
    this.z = 0;
    this.setOptScale(this.direction).catch((error) => {
      Logger.warn("Deactivate item error:", error);
    });
  }
  async clearCurrent() {
    if (this.skin) {
      this.skin.state.clearListeners();
      TweenLite.killTweensOf(this);
      TweenLite.killTweensOf(this.skin);
    }
  }
  async destroySkin() {
    this.clearCurrent().catch((error) => {
      Logger.warn("Destroy item skin error:", error);
    });
    this.skin.state.clearListeners();
    this.skin.autoUpdate = false;
    this.item.removeChild(this.skin);
    delete this.skin;
    if (this.castleCell) {
      this.item.removeChild(this.castleCell);
      delete this.castleCell;
    }
  }
  async destroy() {
    this.destroySkin().catch((error) => {
      Logger.warn("Destroy item error:", error);
    });
  }
  async setOptScale(direction) {
    if (this.skin) {
      let value = this.scale * (SceneConfig.Z_SCALE * this._z);
      let value2 = this.scale + value;
      if (!this.item.structure.rMode) {
        this.skin.scale.set(value2 * this.direction, value2);
      } else {
        this.skin.scale.set(value2);
      }
    }
  }
  get z() {
    return this._z;
  }
  set z(unnamed) {
    if (this.skin) {
      this._z = unnamed > 0 ? unnamed : 0;
      this.skin.y = -unnamed;
      this.setOptScale(this.direction).catch((error) => {
        Logger.warn("Upd Z layer error:", error);
      });
    }
  }
  set rotation(rotation) {
    if (this.skin) {
      this.skin.rotation = rotation;
    }
  }
  get rotation() {
    if (this.skin) {
      return this.skin.rotation;
    } else {
      return 0;
    }
  }
  static RAISE_ANIMATION_TIME = 0.3;
  static RAISE_ANIMATION_SHIFT = 20;
}
