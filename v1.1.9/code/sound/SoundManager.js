import { SoundItem } from "./SoundItem.js";
import { LocalStorage } from "../com/valsap/utils/LocalStorage.js";
import { Logger } from "../com/valsap/utils/Logger.js";
export class SoundManager {
  constructor() {
    if (SoundManager._instance) {
      throw new Error("Sound manager is singleton");
    }
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new SoundManager();
    }
    return this._instance;
  }
  async init() {
    this.current = [];
    this.isMute = LocalStorage.get("sound");
    this.isMute = this.isMute ? this.isMute : {};
  }
  static playSound(sources, sound, unnamed = false, item) {
    this.instance.playSoundAsync(sources, sound, unnamed, item).catch((error) => {
      Logger.warn("Play sound error:", error);
    });
  }
  async playSoundAsync(sources, mode, unnamed = false, container) {
    if (unnamed) {
      for (let currentItem of this.current) {
        if (currentItem.mode == mode) {
          return;
        }
      }
    }
    if (!mode.loop && this.isMute[mode.key]) {
      return;
    }
    let soundItem = new SoundItem(sources, mode, this.removeSound.bind(this), container);
    await soundItem.init();
    this.current.push(soundItem);
    if (this.isMute[mode.key]) {
      soundItem.mute();
    } else {
      soundItem.unmute();
    }
    await soundItem.play();
  }
  removeSound(currentItem) {
    let index = this.current.indexOf(currentItem);
    if (index == -1) {
      throw new Error("Sound manager remove sound method error");
    }
    currentItem.destroy().catch((error) => {
      Logger.warn("Destroy sound error:", error);
    });
    this.current.splice(index, 1);
  }
  async mute(unnamed, unnamed2) {
    if (this.isMute[unnamed2.key] == unnamed) {
      return;
    }
    this.isMute[unnamed2.key] = unnamed;
    for (let currentItem of this.current) {
      if (currentItem.mode.isEquals(unnamed2)) {
        if (unnamed) {
          currentItem.mute();
        } else {
          currentItem.unmute();
        }
      }
    }
    LocalStorage.add("sound", this.isMute);
  }
  removeByMode(music) {
    let currentItem;
    for (let lastIndex = this.current.length - 1; lastIndex >= 0; lastIndex--) {
      currentItem = this.current[lastIndex];
      if (currentItem.mode == music) {
        this.removeSound(currentItem);
      }
    }
  }
  getMuteByMode(mode) {
    return this.isMute[mode.key];
  }
  async muteAll(unnamed) {
    for (let currentItem of this.current) {
      if (unnamed) {
        await currentItem.mute();
      } else if (this.getMuteByMode(currentItem.mode)) {
        currentItem.mute();
      } else {
        currentItem.unmute();
      }
    }
  }
}
export class SoundMode {
  constructor(key, volume, loop) {
    this.key = key;
    this.volume = volume;
    this.loop = loop;
  }
  isEquals(other) {
    return this.key == other.key;
  }
  static SOUND = new SoundMode("sound", 0.5, false);
  static MUSIC = new SoundMode("music", 0.2, true);
}
