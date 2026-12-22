import { StaticStore, LoaderEvent } from "../com/valsap/net/sources/StaticStore.js";
import { ArrayUtils } from "../com/valsap/utils/ArrayUtils.js";
import { GlobalScene } from "../main/scene/GlobalScene.js";
import { Logger } from "../com/valsap/utils/Logger.js";
const Point = PIXI.Point;
export class SoundItem {
  constructor(sources, mode, completeCallback, container) {
    this.mode = mode;
    this.completeCallback = completeCallback;
    this.sources = sources;
    this.container = container;
  }
  async init() {
    await this.destroyCurrent();
    let resource = StaticStore.getResource(ArrayUtils.getRandom(this.sources));
    if (!resource) {
      if (this.mode.loop) {
        StaticStore.instance.addListener(LoaderEvent.ON_LOAD, this.onLoad, this);
      } else {
        Logger.log("Sound source undef:", this.sources);
      }
      return;
    }
    this.sound = resource.sound;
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
  async onComplete(unnamed) {
    this.completeCallback(this);
    if (this.mode.loop) {
      await this.init();
    }
  }
  async play() {
    if (this.isPlay) {
      return;
    }
    this.isPlay = true;
    if (this.sound) {
      if (this.container) {
        let unnamed = GlobalScene.instance.globalContainer.toLocal(new Point(this.container.x, this.container.y));
        let unnamed2 = unnamed.x / GlobalScene.centerX;
        unnamed2 = unnamed2 > 1 ? 1 : unnamed2 < -1 ? -1 : unnamed2;
        this.sound.filters = [new PIXI.sound.filters.StereoFilter(unnamed2)];
      }
      this.instance = this.sound.play(!this.mode.loop ? this.onComplete.bind(this) : undefined);
      this.instance.volume = this.mode.volume;
      this.instance.loop = this.mode.loop;
    } else if (!this.mode.loop) {
      this.completeCallback(this);
    }
  }
  async stop() {
    if (!this.isPlay) {
      return;
    }
    this.isPlay = false;
    if (this.instance) {
      this.instance.stop();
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
