import { SoundItem } from "./SoundItem.js";
import { LocalStorage } from "../com/valsap/utils/LocalStorage.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { SoundGroup } from "./SoundGroup.js";
export class SoundManager {
  constructor() {
    if (SoundManager._instance) {
      throw new Error("Sound manager is singleton");
    }
    this.groups = [];
  }
  static get instance() {
    this._instance ||= new SoundManager();
    return this._instance;
  }
  async init() {
    this.current = [];
    this.isMute = LocalStorage.get("sound");
    this.isMute = this.isMute ? this.isMute : {};
  }
  registerGroupLimits(key, max) {
    if (this.groups[key]) {
      throw new Error("Error register sound group!");
    }
    this.groups[key] = new SoundGroup(key, max);
  }
  static playSound(sources, sound, i = false, item, key) {
    this.instance.playSoundAsync(sources, sound, i, item, key).catch((error) => {
      Logger.warn("Play sound error:", error);
    });
  }
  async playSoundAsync(sources, mode, s = false, container, group2) {
    if (s) {
      for (let currentItem of this.current) {
        if (currentItem.mode == mode) {
          return;
        }
      }
    }
    if (!mode.loop && this.isMute[mode.key]) {
      return;
    }
    let group;
    if (group2 && ((group = this.groups[group2]), group && group.isFull())) {
      return;
    }
    let soundItem = new SoundItem(sources, mode, this.removeSound.bind(this), container, group2);
    await soundItem.init();
    this.current.push(soundItem);
    if (this.isMute[mode.key]) {
      await soundItem.mute();
    } else {
      await soundItem.unmute();
    }
    if (group) {
      group.add(soundItem);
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
    if (currentItem.group) {
      let group = this.groups[currentItem.group];
      if (group) {
        group.remove(currentItem);
      }
    }
    this.current.splice(index, 1);
  }
  async mute(e, t) {
    if (this.isMute[t.key] != e) {
      this.isMute[t.key] = e;
      for (let currentItem of this.current) {
        if (currentItem.mode.isEquals(t)) {
          if (e) {
            currentItem.mute();
          } else {
            currentItem.unmute();
          }
        }
      }
      LocalStorage.add("sound", this.isMute);
    }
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
  async muteAll(e) {
    for (let currentItem of this.current) {
      if (e) {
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
