import { StaticStore, LoaderEvent } from "../com/valsap/net/sources/StaticStore.js";
import { ArrayUtils } from "../com/valsap/utils/ArrayUtils.js";
import { AppScene } from "../main/scene/AppScene.js";
import { Logger } from "../com/valsap/utils/Logger.js";
const Point = PIXI.Point;
export class SoundItem {
  constructor(sources, mode, completeCallback, container, group) {
    this.mode = mode;
    this.group = group;
    this.completeCallback = completeCallback;
    this.sources = sources;
    this.container = container;
  }
  async init() {
    await this.destroyCurrent();
    let resource = StaticStore.getResource(ArrayUtils.getRandom(this.sources));
    if (resource) {
      this.sound = resource.sound;
    } else if (this.mode.loop) {
      StaticStore.instance.addListener(LoaderEvent.ON_LOAD, this.onLoad, this);
    } else {
      Logger.log("Sound source undef:", this.sources);
    }
  }
  async onLoad() {
    let resource = StaticStore.getResource(ArrayUtils.getRandom(this.sources));
    if (resource) {
      StaticStore.instance.removeListener(LoaderEvent.ON_LOAD, this.onLoad, this);
      this.sound = resource.sound;
      if (this.isPlay) {
        this.isPlay = false;
        await this.play();
        if (this.isMute) {
          this.mute();
        } else {
          this.unmute();
        }
      }
    }
  }
  async onComplete(e) {
    this.completeCallback(this);
    if (this.mode.loop) {
      await this.init();
    }
  }
  async play() {
    if (!this.isPlay) {
      this.isPlay = true;
      if (this.sound) {
        if (this.container) {
          let e =
            AppScene.instance.container.toLocal(new Point(this.container.x, this.container.y)).x / AppScene.centerX;
          e = e > 1 ? 1 : e < -1 ? -1 : e;
          this.sound.filters = [new PIXI.sound.filters.StereoFilter(e)];
        }
        this.instance = this.sound.play(this.mode.loop ? undefined : this.onComplete.bind(this));
        this.instance.volume = this.mode.volume;
        this.instance.loop = this.mode.loop;
      } else if (!this.mode.loop) {
        this.completeCallback(this);
      }
    }
  }
  async stop() {
    if (this.isPlay) {
      this.isPlay = false;
      if (this.instance) {
        this.instance.stop();
      }
    }
  }
  async mute() {
    this.isMute = true;
    if (this.sound) {
      this.sound.muted = true;
    }
  }
  async unmute() {
    this.isMute = false;
    if (this.sound) {
      this.sound.muted = false;
    }
  }
  async destroyCurrent() {
    if (this.sound) {
      await this.stop();
      this.instance.destroy();
      delete this.instance;
      delete this.sound;
    }
  }
  async destroy() {
    await this.destroyCurrent();
    StaticStore.instance.removeListener(LoaderEvent.ON_LOAD, this.onLoad, this);
    delete this.completeCallback;
    delete this.sources;
    delete this.container;
  }
}
