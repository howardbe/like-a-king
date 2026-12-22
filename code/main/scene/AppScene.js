import { GlobalEvent } from "../GlobalEvent.js";
const Container = PIXI.Container;
const EventEmitter = PIXI.utils.EventEmitter;
export class AppScene extends EventEmitter {
  constructor() {
    super();
    if (AppScene._instance) {
      throw new Error("Global scene singleton error");
    }
  }
  static get instance() {
    AppScene._instance ||= new AppScene();
    return AppScene._instance;
  }
  async init(scene) {
    this.scene = scene;
    this.container = this.scene.getContainer();
    this.container.interactive = true;
    this.gameContainer = new Container();
    this.container.addChild(this.gameContainer);
    this.gameContainer.interactive = true;
    this.backContainer = new Container();
    this.gameContainer.addChild(this.backContainer);
    this.userContainer = new Container();
    this.gameContainer.addChild(this.userContainer);
    this.frontContainer = new Container();
    this.gameContainer.addChild(this.frontContainer);
    AppScene.backgroundContainer = new Container();
    this.container.addChild(AppScene.backgroundContainer);
    AppScene.backMenuContainer = new Container();
    this.container.addChild(AppScene.backMenuContainer);
    AppScene.centerMenuContainer = new Container();
    this.container.addChild(AppScene.centerMenuContainer);
    AppScene.frontMenuContainer = new Container();
    this.container.addChild(AppScene.frontMenuContainer);
    AppScene.popupsContainerBack = new Container();
    this.container.addChild(AppScene.popupsContainerBack);
    AppScene.popupsContainer = new Container();
    this.container.addChild(AppScene.popupsContainer);
    this.scene.addListener("resize", this.onResize, this);
    return this.onResize();
  }
  static prepare(e, resolve) {
    this._instance.scene.prepare(e, resolve);
  }
  onFS() {
    this.scene.onFS();
  }
  static get isFS() {
    return this._instance.scene.isFS();
  }
  async onResize() {
    this.emit(GlobalEvent.RESIZE);
  }
  static get centerX() {
    return this._instance.scene.getCenterX();
  }
  static get centerY() {
    return this._instance.scene.getCenterY();
  }
  static get fsWidth() {
    return this._instance.scene.getFSWidth();
  }
  static get fsHeight() {
    return this._instance.scene.getFSHeight();
  }
  static getSizeKey() {
    return this._instance.scene.getSizeKey();
  }
  static getSize() {
    return this._instance.scene.getSize();
  }
  static SIZE_1 = "1";
  static SIZE_07 = "07";
  static TARGET_HEIGHT = 1080;
  static TARGET_WIDTH = 2300;
}
