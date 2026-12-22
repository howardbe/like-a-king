import { GameMode } from "../main/GameMode.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { MapConfig } from "./MapConfig.js";
import { GlobalScene } from "../main/scene/GlobalScene.js";
import { MapContent } from "./content/MapContent.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
export class MapManager {
  async init() {
    this.isInit = true;
    this.container = new Container();
    let sprite;
    for (let backItem of MapConfig.BACK) {
      sprite = new Sprite(Texture.fromImage(backItem));
      sprite.x = this.container.width;
      this.container.addChild(sprite);
    }
    this.viewer = new MapViewer(this);
    this.content = new MapContent();
    await this.content.init();
    this.container.addChild(this.content);
    return new Promise((resolve) => {
      GlobalScene.prepare(this.container, resolve);
    });
  }
  changeMode(mode) {
    if (MapManager.MODES.indexOf(mode) != -1) {
      return this.show();
    } else {
      return this.hide();
    }
  }
  async show() {
    if (this.isShow) {
      return;
    }
    if (!this.isInit) {
      await this.init().catch((error) => {
        Logger.warn("Init world map error:", error);
      });
    }
    this.isShow = true;
    this.viewer.activate();
    await this.content.refresh();
    await this.content.activate();
    await this.content.addListeners();
    GlobalScene.instance.backContainer.addChildAt(this.container, 0);
  }
  async hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.viewer.deactivate();
    await this.content.deactivate();
    await this.content.removeListeners();
    GlobalScene.instance.backContainer.removeChild(this.container);
  }
  focusQuest(questId) {
    let quest = this.content.getQuest(questId);
    if (quest) {
      this.viewer.focus(quest).catch((error) => {
        Logger.warn("Focus item error:", error);
      });
    }
  }
  async activate() {
    await this.content.activate();
  }
  async deactivate() {
    await this.content.deactivate();
  }
  onResize() {
    if (!this.isInit) {
      return;
    }
    this.viewer.positionX = this.viewer.positionX;
    this.viewer.positionY = this.viewer.positionY;
  }
  static MODES = [GameMode.WORLD_MAP];
}
export class MapViewer {
  constructor(map) {
    this.deltaX = 0;
    this.deltaY = 0;
    this.map = map;
    this.target = map.container;
    this.border = new Point(this.target.width, this.target.height);
    this.target.position.set(-this.border.x / 2, -this.border.y / 2);
    this.onTween = this.onTween.bind(this);
  }
  async focus(point, unnamed = true) {
    TweenLite.killTweensOf(this);
    await this.onStopDrag();
    let value = this.target.x + point.x;
    let value2 = this.target.y + point.y;
    let value3 = (MapViewer.TWEEN_TIME * Math.sqrt(value * value + value2 * value2)) / 100;
    TweenLite.to(this, value3, {
      positionX: -point.x,
      positionY: -point.y,
    });
  }
  activate() {
    if (this.target.interactive) {
      return;
    }
    this.target.interactive = true;
    this.target.on("pointerdown", this.onDown, this);
  }
  deactivate() {
    TweenLite.killTweensOf(this);
    this.target.interactive = false;
    this.target.removeListener("pointerdown", this.onDown, this);
  }
  async onDown(unnamed) {
    TweenLite.killTweensOf(this);
    this.tapPosition = unnamed.data.getLocalPosition(GlobalScene.instance.globalContainer).clone();
    this.speedX = this.speedY = 0;
    this.target.on("pointermove", this.onMove, this);
    this.target.on("pointerup", this.onStopDrag, this);
    this.target.on("pointerupoutside", this.onStopDrag, this);
  }
  async onMove(unnamed) {
    let localPosition = unnamed.data.getLocalPosition(GlobalScene.instance.globalContainer);
    let dx = this.tapPosition.x - localPosition.x;
    let dy = this.tapPosition.y - localPosition.y;
    let distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > MapViewer.MOVE_DELAY_DISTANCE) {
      await this.map.deactivate();
      this.target.removeListener("pointermove", this.onMove, this);
      this.tapPosition = localPosition;
      this.isDrag = true;
      this.target.on("pointermove", this.onDrag, this);
      await this.onTween();
    }
  }
  async onStopDrag() {
    this.target.removeListener("pointermove", this.onMove, this);
    this.target.removeListener("pointermove", this.onDrag, this);
    this.target.removeListener("pointerup", this.onStopDrag, this);
    this.target.removeListener("pointerupoutside", this.onStopDrag, this);
    if (this.isDrag) {
      this.isDrag = false;
      this.deltaX = this.deltaY = 0;
      await this.map.activate();
    }
  }
  async onDrag(unnamed) {
    let localPosition = unnamed.data.getLocalPosition(GlobalScene.instance.globalContainer);
    this.deltaX += localPosition.x - this.tapPosition.x;
    this.deltaY += localPosition.y - this.tapPosition.y;
    this.tapPosition = localPosition;
  }
  async onTween() {
    cancelAnimationFrame(this.timer);
    if (this.isDrag) {
      this.positionX = this.target.x + this.deltaX;
      this.positionY = this.target.y + this.deltaY;
      this.speedX = this.deltaX;
      this.speedY = this.deltaY;
      this.deltaX = this.deltaY = 0;
    } else if (Math.abs(this.speedX) < MapViewer.CAMERA_SPEED && Math.abs(this.speedY) < MapViewer.CAMERA_SPEED) {
      this.speedX = 0;
      this.speedY = 0;
      return;
    } else {
      if (this.speedX) {
        this.positionX += this.speedX;
        this.speedX *= MapViewer.CAMERA_SPEED_DELTA;
      }
      if (this.speedY) {
        this.positionY += this.speedY;
        this.speedY *= MapViewer.CAMERA_SPEED_DELTA;
      }
    }
    this.timer = requestAnimationFrame(this.onTween);
  }
  set positionX(positionX) {
    if (positionX < -this.border.x + GlobalScene.centerX) {
      this.target.x = -this.border.x + GlobalScene.centerX;
      this.speedX = 0;
    } else if (positionX > -GlobalScene.centerX) {
      this.target.x = -GlobalScene.centerX;
      this.speedX = 0;
    } else {
      this.target.x = positionX;
    }
  }
  get positionX() {
    return this.target.x;
  }
  set positionY(positionY) {
    if (positionY < -this.border.y + GlobalScene.centerY) {
      this.target.y = -this.border.y + GlobalScene.centerY;
      this.speedY = 0;
    } else if (positionY > -GlobalScene.centerY) {
      this.target.y = -GlobalScene.centerY;
      this.speedY = 0;
    } else {
      this.target.y = positionY;
    }
  }
  get positionY() {
    return this.target.y;
  }
  static MOVE_DELAY_DISTANCE = 20;
  static CAMERA_SPEED = 1;
  static CAMERA_SPEED_DELTA = 0.9;
  static TWEEN_TIME = 0.05;
}
