const Container = PIXI.Container;
const Application = PIXI.Application;
const EventEmitter = PIXI.utils.EventEmitter;
const skipHello = PIXI.utils.skipHello;
export class FrameScene extends EventEmitter {
  async init() {
    this.update = this.update.bind(this);
    skipHello();
    PIXI.settings.GC_MAX_CHECK_COUNT = 600;
    PIXI.settings.GC_MAX_IDLE = 6200;
    this.appElement = document.getElementById("root");
    let devicePixelRatio = window.devicePixelRatio || 1;
    this.app = new Application({
      width: this.appElement.clientWidth,
      height: this.appElement.clientHeight,
      autoStart: false,
      backgroundColor: 0,
      antialias: false,
      transparent: false,
      resolution: devicePixelRatio,
      forceCanvas: false,
      clearBeforeRender: true,
    });
    this.app.renderer.autoResize = true;
    this.app.ticker.autoStart = false;
    this.app.ticker.stop();
    this.container = new Container();
    this.container.interactive = true;
    this.app.stage.addChild(this.container);
    window.onresize = this.onResize.bind(this);
    await this.onResize();
    this.start();
  }
  show() {
    this.appElement.appendChild(this.app.renderer.view);
    let element = document.getElementById("waiter");
    element.parentNode.removeChild(element);
  }
  update() {
    this.app.renderer.render(this.container);
    this.getUpdate();
  }
  getUpdate() {
    this.updateRequest = requestAnimationFrame(this.update);
  }
  prepare(unnamed, resolve) {
    this.app.renderer.plugins.prepare.upload(unnamed, resolve);
  }
  onFS() {
    if (this._isFS) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    } else {
      let element = document.getElementById("root");
      if (element.requestFullscreen) {
        element.requestFullscreen();
      } else if (element.mozRequestFullScreen) {
        element.mozRequestFullScreen();
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen();
      }
    }
  }
  isFS() {
    return this._isFS;
  }
  async onResize() {
    this.stop();
    let element = document.getElementById("root");
    element.style.removeProperty("max-width");
    this._isFS =
      (document.fullscreenElement && document.fullscreenElement !== null) ||
      (document.mozFullScreenElement && document.mozFullScreenElement !== null) ||
      (document.msFullscreenElement && document.msFullscreenElement !== null);
    this.app.renderer.resolution = window.devicePixelRatio || 1;
    let clientWidth = element.clientWidth;
    let clientHeight = element.clientHeight;
    let value = clientHeight / FrameScene.TARGET_HEIGHT;
    if (clientWidth > FrameScene.TARGET_WIDTH * value) {
      clientWidth = FrameScene.TARGET_WIDTH * value;
      element.style.setProperty("max-width", clientWidth + "px");
    }
    this.app.renderer.resize(clientWidth, clientHeight);
    this.container.scale.set(value);
    this._fsHeight = clientHeight / value;
    if (clientWidth > FrameScene.TARGET_WIDTH * value) {
      this._fsWidth = FrameScene.TARGET_WIDTH;
      this.container.x = clientWidth / 2;
    } else {
      this._fsWidth = clientWidth / value;
      this.container.x = (this._fsWidth / 2) * value;
    }
    this._centerX = this._fsWidth / 2;
    this._centerY = this._fsHeight / 2;
    this.container.y = this._centerY * value;
    if (!this.isInit) {
      this.isInit = true;
      this.sizeKey = FrameScene.SIZE_07;
    }
    this.emit("resize");
    this.start();
  }
  stop() {
    if (!this.started) {
      return;
    }
    this.started = false;
    cancelAnimationFrame(this.updateRequest);
  }
  start() {
    if (this.started) {
      return;
    }
    this.started = true;
    this.getUpdate();
  }
  getContainer() {
    return this.container;
  }
  getCenterX() {
    return this._centerX;
  }
  getCenterY() {
    return this._centerY;
  }
  getFSWidth() {
    return this._fsWidth;
  }
  getFSHeight() {
    return this._fsHeight;
  }
  getSizeKey() {
    return this.sizeKey;
  }
  getSize() {
    return FrameScene.SIZES_COEF[this.sizeKey];
  }
  static TARGET_HEIGHT = 1080;
  static TARGET_WIDTH = 2300;
  static SIZE_1 = "1";
  static SIZE_07 = "07";
  static SIZES_COEF = {
    1: 1,
    "07": 0.7,
  };
}
