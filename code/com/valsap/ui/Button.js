import { Hint } from "./Hint.js";
import { Logger } from "../utils/Logger.js";
import { UIComEvent } from "./UIComEvent.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
const Container = PIXI.Container;
const EventEmitter = PIXI.utils.EventEmitter;
const TweenLite = gsap.TweenLite;
export class Button extends EventEmitter {
  constructor(upSkin, t, i, isTween = true) {
    super();
    this.isEnabled = true;
    this._view = new Container();
    this.state = ButtonState.UNDEF;
    this.data = i || {};
    this.upSkin = upSkin;
    this.isTween = isTween;
    this.disSkin = t || upSkin;
    this._view.addChild(this.upSkin);
    this.init().catch((error) => {
      Logger.warn("Init button error:", error);
    });
    this._view.on("added", this.activate, this);
    this._view.on("remove", this.deactivate, this);
    if (upSkin.width) {
      this._view.hitArea = upSkin.getBounds();
    }
  }
  async init() {
    this.disSkin.pivot.set(this.disSkin.width / 2, this.disSkin.height / 2);
    this.upSkin.pivot.set(this.upSkin.width / 2, this.upSkin.height / 2);
  }
  attachSound(sound) {
    this.sound = sound;
  }
  createHint(frontMenuContainer, t, mode = Hint.MODE_DEF) {
    this.removeHint();
    this.hint = new Hint(this._view, frontMenuContainer, t, mode);
  }
  setHintValue(value) {
    if (this.hint && this.hint.setValue) {
      this.hint.setValue(value);
    } else {
      Logger.warn("Hint has't created yet");
    }
  }
  setExternalHint(hint) {
    this.removeHint();
    this.hint = hint;
  }
  removeHint() {
    if (this.hint) {
      this.hint.hide();
      delete this.hint;
    }
  }
  set enabled(isEnabled) {
    if (this.isEnabled != isEnabled) {
      this.isEnabled = isEnabled;
      if (isEnabled) {
        this.updateState(ButtonState.UP)
          .then(this.activate.bind(this))
          .catch((error) => {
            Logger.warn("Button deactivate error:", error);
          });
      } else {
        this.updateState(ButtonState.DISABLE)
          .then(this.deactivate.bind(this))
          .catch((error2) => {
            Logger.warn("Button deactivate error:", error2);
          });
      }
    }
  }
  get enabled() {
    return this.isEnabled;
  }
  async activate() {
    if (this.state != ButtonState.DISABLE) {
      await this.updateState(ButtonState.UP);
      this._view.interactive = this._view.interactiveChildren = true;
      this._view.on("pointerdown", this.onDown, this);
      this._view.on("pointerover", this.onOver, this);
      this._view.on("pointerout", this.onOut, this);
    }
  }
  async deactivate() {
    TweenLite.killTweensOf(this._view.scale);
    this._view.interactive = this._view.interactiveChildren = false;
    this._view.removeListener("pointerdown", this.onDown, this);
    this._view.removeListener("pointerover", this.onOver, this);
    this._view.removeListener("pointerout", this.onOut, this);
    this._view.removeListener("pointerup", this.onUp, this);
    this._view.removeListener("pointerupoutside", this.onUpOutside, this);
  }
  async onUp() {
    this._view.removeListener("pointerup", this.onUp, this);
    this._view.removeListener("pointerupoutside", this.onUpOutside, this);
    if (this.state == ButtonState.DOWN) {
      await this.updateState(ButtonState.UP);
      if (this.hint) {
        await this.hint.show();
      }
      this.emit(UIComEvent.UP, this);
      this.emit(UIComEvent.TAP, this);
      if (this.sound) {
        SoundManager.playSound([this.sound], SoundMode.SOUND, false);
      }
    }
  }
  async onUpOutside() {
    await this.updateState(ButtonState.UP);
    this._view.removeListener("pointerup", this.onUp, this);
    this._view.removeListener("pointerupoutside", this.onUpOutside, this);
  }
  async onOver() {
    await this.updateState(ButtonState.OVER);
  }
  async onOut() {
    await this.updateState(ButtonState.UP);
  }
  async onDown() {
    if (this.state != ButtonState.DOWN) {
      await this.updateState(ButtonState.DOWN);
      this.emit(UIComEvent.DOWN, this);
      this._view.on("pointerup", this.onUp, this);
      this._view.on("pointerupoutside", this.onUpOutside, this);
    }
  }
  async updateState(state) {
    if (state != this.state && ((this.state = state), this.isTween)) {
      TweenLite.killTweensOf(this._view.scale);
      switch (this.state) {
        case ButtonState.DISABLE:
        case ButtonState.UP:
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: 1,
            y: 1,
          });
          break;
        case ButtonState.DOWN:
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: ButtonConst.ANIM_SCALE_DOWN,
            y: ButtonConst.ANIM_SCALE_DOWN,
          });
          break;
        case ButtonState.OVER:
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: ButtonConst.ANIM_SCALE_OVER,
            y: ButtonConst.ANIM_SCALE_OVER,
          });
      }
    }
  }
  destroy() {
    TweenLite.killTweensOf(this._view.scale);
    this._view.interactive = false;
    this._view.removeAllListeners();
  }
  get view() {
    return this._view;
  }
}
export class ButtonState {
  static UNDEF = 0;
  static UP = 1;
  static DOWN = 2;
  static OVER = 3;
  static DISABLE = 4;
}
export class ButtonConst {
  static ANIM_TIME = 0.3;
  static ANIM_SCALE_DOWN = 0.95;
  static ANIM_SCALE_OVER = 1.05;
}
