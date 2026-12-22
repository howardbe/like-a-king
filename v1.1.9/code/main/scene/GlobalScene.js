import { GlobalEvent } from "../GlobalEvent.js";
const Container = PIXI.Container;
const Application = PIXI.Application;
const EventEmitter = PIXI.utils.EventEmitter;
const skipHello = PIXI.utils.skipHello;
export class GlobalScene extends EventEmitter {
  constructor() {
    super();
    if (GlobalScene._instance) {
      throw new Error("Global scene singleton error");
    }
  }
  static get instance() {
    if (!GlobalScene._instance) {
      GlobalScene._instance = new GlobalScene();
    }
    return GlobalScene._instance;
  }
  async init() {
    skipHello();
    PIXI.settings.GC_MAX_CHECK_COUNT = 600;
    PIXI.settings.GC_MAX_IDLE = 6200;
    let element = document.getElementById("app");
    let devicePixelRatio = window.devicePixelRatio || 1;
    this.app = new Application({
      width: element.clientWidth,
      height: element.clientHeight,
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
    element.appendChild(this.app.renderer.view);
    let element2 = document.getElementById("waiter");
    element2.parentNode.removeChild(element2);
    this.globalContainer = new Container();
    this.globalContainer.interactive = true;
    this.app.stage.addChild(this.globalContainer);
    this.gameContainer = new Container();
    this.globalContainer.addChild(this.gameContainer);
    this.gameContainer.interactive = true;
    this.backContainer = new Container();
    this.gameContainer.addChild(this.backContainer);
    this.userContainer = new Container();
    this.gameContainer.addChild(this.userContainer);
    this.frontContainer = new Container();
    this.gameContainer.addChild(this.frontContainer);
    GlobalScene.backgroundContainer = new Container();
    this.globalContainer.addChild(GlobalScene.backgroundContainer);
    GlobalScene.backMenuContainer = new Container();
    this.globalContainer.addChild(GlobalScene.backMenuContainer);
    GlobalScene.centerMenuContainer = new Container();
    this.globalContainer.addChild(GlobalScene.centerMenuContainer);
    GlobalScene.frontMenuContainer = new Container();
    this.globalContainer.addChild(GlobalScene.frontMenuContainer);
    GlobalScene.popupsContainerBack = new Container();
    this.globalContainer.addChild(GlobalScene.popupsContainerBack);
    GlobalScene.popupsContainer = new Container();
    this.globalContainer.addChild(GlobalScene.popupsContainer);
    window.onresize = this.onResize.bind(this);
    await new Promise((resolve) => {
      GlobalScene.prepare(this.app.stage, resolve);
    });
    await this.onResize();
    this.getUpdate();
  }
  update() {
    this.app.renderer.render(this.globalContainer);
    this.getUpdate();
  }
  getUpdate() {
    this.updareRequest = requestAnimationFrame(this.update.bind(this));
  }
  static prepare(unnamed, resolve) {
    this._instance.app.renderer.plugins.prepare.upload(unnamed, resolve);
  }
  onFS() {
    if (GlobalScene.isFS) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    } else {
      let element = document.getElementById("app");
      if (element.requestFullscreen) {
        element.requestFullscreen();
      } else if (element.mozRequestFullScreen) {
        element.mozRequestFullScreen();
      } else if (element.webkitRequestFullScreen) {
        element.webkitRequestFullScreen();
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen();
      }
    }
  }
  static get isFS() {
    return GlobalScene._instance._isFS;
  }
  async onResize() {
    cancelAnimationFrame(this.updareRequest);
    let element = document.getElementById("app");
    this._isFS =
      (document.fullscreenElement && document.fullscreenElement !== null) ||
      (document.webkitFullscreenElement && document.webkitFullscreenElement !== null) ||
      (document.mozFullScreenElement && document.mozFullScreenElement !== null) ||
      (document.msFullscreenElement && document.msFullscreenElement !== null);
    this.app.renderer.resolution = window.devicePixelRatio || 1;
    let clientWidth = element.clientWidth;
    let clientHeight = element.clientHeight;
    this.app.renderer.resize(clientWidth, clientHeight);
    let value = clientHeight / GlobalScene.TARGET_HEIGHT;
    this.globalContainer.scale.set(value);
    this._fsHeight = clientHeight / value;
    if (clientWidth > GlobalScene.TARGET_WIDTH * value) {
      this._fsWidth = GlobalScene.TARGET_WIDTH;
      this.globalContainer.x = clientWidth / 2;
    } else {
      this._fsWidth = clientWidth / value;
      this.globalContainer.x = (this._fsWidth / 2) * value;
    }
    this._centerX = this._fsWidth / 2;
    this._centerY = this._fsHeight / 2;
    this.globalContainer.y = this._centerY * value;
    this.emit(GlobalEvent.RESIZE);
    this.getUpdate();
  }
  static get centerX() {
    return GlobalScene.instance._centerX;
  }
  static get centerY() {
    return GlobalScene.instance._centerY;
  }
  static get fsWidth() {
    return GlobalScene.instance._fsWidth;
  }
  static get fsHeight() {
    return GlobalScene.instance._fsHeight;
  }
  static TARGET_HEIGHT = 1080;
  static TARGET_WIDTH = 2300;
}
