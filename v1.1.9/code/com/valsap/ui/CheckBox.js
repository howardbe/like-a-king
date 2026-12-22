import { ButtonState, ButtonConst } from "./Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Logger } from "../utils/Logger.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
const TweenLite = gsap.TweenLite;
const Container = PIXI.Container;
const EventEmitter = PIXI.utils.EventEmitter;
export class CheckBox extends EventEmitter {
  constructor(upChSkin, upUnSkin, disChSkin, disUnSkin, isTween = true) {
    super();
    this._view = new Container();
    this.state = ButtonState.UNDEF;
    this.isTween = isTween;
    this.upChSkin = upChSkin;
    this.upChSkin.pivot.set(this.upChSkin.width / 2, this.upChSkin.height / 2);
    this.upUnSkin = upUnSkin;
    this.upUnSkin.pivot.set(this.upUnSkin.width / 2, this.upUnSkin.height / 2);
    if (disChSkin) {
      this.disChSkin = disChSkin;
      this.disChSkin.pivot.set(this.disChSkin.width / 2, this.disChSkin.height / 2);
    } else {
      this.disChSkin = upChSkin;
    }
    if (disUnSkin) {
      this.disUnSkin = disUnSkin;
      this.disUnSkin.pivot.set(this.disUnSkin.width / 2, this.disUnSkin.height / 2);
    } else {
      this.disUnSkin = upUnSkin;
    }
    this.updateState(ButtonState.UP).catch((error) => {
      Logger.warn("Check box init error:", error);
    });
    this._view.on("added", this.activate, this);
    this._view.on("remove", this.deactivate, this);
    if (upChSkin.width) {
      this._view.hitArea = upChSkin.getBounds();
    } else {
      0;
    }
  }
  attachSound(sound) {
    this.sound = sound;
  }
  setData(data) {
    this._data = data;
  }
  set check(check) {
    if (check == this._check) {
      return;
    }
    this._check = check;
    this.updateState(this.state, true).catch((error) => {
      Logger.warn("Check box set check error:", error);
    });
    if (this._check) {
      this.emit(UIComEvent.CHECK, this);
    } else {
      this.emit(UIComEvent.UNCHECK, this);
    }
    this.emit(UIComEvent.CHANGE, this);
  }
  get check() {
    return this._check;
  }
  set enabled(enabled) {
    this._view.interactive = enabled;
    if (!enabled) {
      this.updateState(ButtonState.DISABLE).catch((error) => {
        Logger.warn("Check box deactivate error 1:", error);
      });
      this.deactivate().catch((error2) => {
        Logger.warn("Check box deactivate error 2:", error2);
      });
    } else {
      this.updateState(ButtonState.UP).catch((error3) => {
        Logger.warn("Check box activate error 1:", error3);
      });
      this.activate().catch((error4) => {
        Logger.warn("Check box activate error 2:", error4);
      });
    }
  }
  get enabled() {
    return this._view.interactive;
  }
  async activate() {
    if (this.state == ButtonState.DISABLE) {
      return;
    }
    await this.updateState(ButtonState.UP);
    this._view.interactiveChildren = false;
    this._view.interactive = true;
    this._view.on("pointerdown", this.onDown, this);
    this._view.on("pointerover", this.onOver, this);
    this._view.on("pointerout", this.onOut, this);
  }
  async deactivate() {
    this._view.interactive = false;
    this._view.removeAllListeners();
  }
  async onUp() {
    if (this.state != ButtonState.DOWN) {
      return;
    }
    if (this.sound) {
      SoundManager.playSound([this.sound], SoundMode.SOUND, false);
    }
    this.state = ButtonState.UP;
    this.emit(UIComEvent.UP, this);
    this._view.removeListener("pointerup", this.onUp, this);
    this._view.removeListener("pointerupoutside", this.onUp, this);
    await this.onTap();
  }
  async onTap() {
    this.check = !this._check;
    this.emit(UIComEvent.TAP, this);
  }
  async onOver() {
    await this.updateState(ButtonState.OVER);
  }
  async onOut() {
    await this.updateState(ButtonState.UP);
  }
  async onDown() {
    if (this.state == ButtonState.DOWN) {
      return;
    }
    await this.updateState(ButtonState.DOWN);
    this.emit(UIComEvent.DOWN, this);
    this._view.on("pointerup", this.onUp, this);
    this._view.on("pointerupoutside", this.onUp, this);
  }
  async updateState(state, unnamed = false) {
    if (!unnamed && state == this.state) {
      return;
    }
    this.state = state;
    if (this.curSkin) {
      this._view.removeChild(this.curSkin);
    }
    TweenLite.killTweensOf(this._view.scale);
    switch (this.state) {
      case ButtonState.UP:
        this.curSkin = this._check ? this.upChSkin : this.upUnSkin;
        if (this.isTween) {
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: 1,
            y: 1,
          });
        }
        break;
      case ButtonState.DOWN:
        this.curSkin = this._check ? this.upChSkin : this.upUnSkin;
        if (this.isTween) {
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: ButtonConst.ANIM_SCALE_DOWN,
            y: ButtonConst.ANIM_SCALE_DOWN,
          });
        }
        break;
      case ButtonState.DISABLE:
        this.curSkin = this._check ? this.disChSkin : this.disUnSkin;
        if (this.isTween) {
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: 1,
            y: 1,
          });
        }
        break;
      case ButtonState.OVER:
        this.curSkin = this._check ? this.upChSkin : this.upUnSkin;
        if (this.isTween) {
          TweenLite.to(this._view.scale, ButtonConst.ANIM_TIME, {
            x: ButtonConst.ANIM_SCALE_OVER,
            y: ButtonConst.ANIM_SCALE_OVER,
          });
        }
        break;
    }
    this._view.addChildAt(this.curSkin, 0);
  }
  destroy() {
    TweenLite.killTweensOf(this._view.scale);
    this._view.removeAllListeners();
  }
  get data() {
    return this._data;
  }
  get view() {
    return this._view;
  }
}
