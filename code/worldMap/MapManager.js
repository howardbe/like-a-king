import { AppMode } from "../main/AppMode.js";
import { AppScene } from "../main/scene/AppScene.js";
import { DisplayUtils } from "../com/valsap/utils/DisplayUtils.js";
import { Collections } from "../collections/Collections.js";
import { MapLevel } from "./interactives/MapLevel.js";
import { MapEvent } from "./MapEvent.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { UserCampaignLevelState } from "../collections/user/userCampaigns/UserCampaignItem.js";
import { CampaignsCollection } from "../collections/campaigns/CampaignsCollection.js";
import { MapClouds } from "./clouds/MapClouds.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { LevelInfoPopup } from "../gui/popups/templates/campaignLevel/LevelInfoPopup.js";
import { PopupMode } from "../gui/popups/PopupMode.js";
const Container = PIXI.Container;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
const EventEmitter = PIXI.utils.EventEmitter;
export class MapManager extends EventEmitter {
  init(coins) {
    this.structure = Collections.campaigns.getById(coins);
  }
  async makeGraph() {
    let mapLevel;
    this.scaling = await DisplayUtils.makeMappedContainer(this.structure.skin, AppScene.getSize());
    this.container = new Container();
    this.container.addChild(this.scaling);
    this.viewer = new MapViewer(this);
    this.clouds = new MapClouds(this.scaling);
    this.clouds.init(this.viewer.borders);
    this.levels = [];
    for (let levelKey in this.structure.levels) {
      mapLevel = new MapLevel(this.structure.id, this.structure.getLevel(levelKey));
      await mapLevel.init(this.container);
      this.scaling.addChild(mapLevel);
      this.levels.push(mapLevel);
    }
    this.scaling.addChild(this.clouds);
    this.prepared = true;
    return new Promise((resolve) => {
      AppScene.prepare(this.container, resolve);
    });
  }
  async changeMode(e) {
    if (MapManager.MODES.indexOf(e) != -1) {
      await this.show();
    } else {
      await this.hide();
    }
  }
  selectLevel(id, t = true, i = true) {
    for (let level of this.levels) {
      if (level.structure.id == id) {
        this.viewer.focus(level, t, new Point()).catch((error) => Logger.warn("Error focus item:", error));
        if (i) {
          PopupsManager.add(LevelInfoPopup, PopupMode.QUEUE_PUSH, {
            level: level.structure,
          });
        }
        break;
      }
    }
  }
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    if (!this.prepared) {
      await this.makeGraph();
      this.onResize();
    }
    this.viewer.activate();
    await this.activate();
    for (let level of this.levels) {
      level.show();
    }
    AppScene.instance.backContainer.addChildAt(this.container, 0);
    let levelState;
    let campaign = ProcessManager.user.campaigns.getById(CampaignsCollection.BASE_CAMPAIGN);
    for (let level2 of this.levels) {
      levelState = campaign.getLevelState(level2.structure.id);
      if (levelState <= UserCampaignLevelState.NEW) {
        this.selectLevel(level2.structure.id, false, false);
        break;
      }
    }
    this.clouds.show();
  }
  async hide() {
    if (this.isShow) {
      this.isShow = false;
      this.viewer.deactivate();
      await this.deactivate();
      for (let level of this.levels) {
        level.hide();
      }
      AppScene.instance.backContainer.removeChild(this.container);
      this.clouds.hide();
    }
  }
  async activate() {
    for (let level of this.levels) {
      level.activate();
    }
  }
  async deactivate() {
    for (let level of this.levels) {
      level.deactivate();
    }
  }
  onResize() {
    if (this.prepared) {
      this.viewer.positionX = this.viewer.positionX;
      this.viewer.positionY = this.viewer.positionY;
    }
  }
  static MODES = [AppMode.CAMPAIGN];
}
export class MapViewer {
  constructor(map) {
    this.deltaX = 0;
    this.deltaY = 0;
    this.map = map;
    this.target = map.container;
    this.borders = new Point(this.target.width, this.target.height);
    this.target.position.set(-this.borders.x / 2, -this.borders.y / 2);
    this.onTween = this.onTween.bind(this);
  }
  async focus(point2, t = true, point = new Point()) {
    TweenLite.killTweensOf(this);
    await this.onStopDrag();
    if (t) {
      TweenLite.to(this, MapViewer.FOCUS_TIME, {
        positionX: -point2.x + point.x,
        positionY: -point2.y + point.y,
      });
    } else {
      this.positionX = -point2.x + point.x;
      this.positionY = -point2.y + point.y;
    }
  }
  cancelFocus() {
    TweenLite.killTweensOf(this);
    TweenLite.to(this, MapViewer.UNFOCUS_TIME, {
      scale: 1,
    });
  }
  activate() {
    if (!this.target.interactive) {
      this.target.interactive = true;
      this.target.on("pointerdown", this.onDown, this);
    }
  }
  deactivate() {
    this.onStopDrag().catch();
    this.target.interactive = false;
    this.target.removeListener("pointerdown", this.onDown, this);
  }
  async onDown(e) {
    TweenLite.killTweensOf(this);
    this.tapPosition = e.data.getLocalPosition(AppScene.instance.container).clone();
    this.speedX = this.speedY = 0;
    this.target.on("pointermove", this.onMove, this);
    this.target.on("pointerup", this.onStopDrag, this);
    this.target.on("pointerupoutside", this.onStopDrag, this);
  }
  async onMove(e) {
    let localPosition = e.data.getLocalPosition(AppScene.instance.container);
    let dx = this.tapPosition.x - localPosition.x;
    let dy = this.tapPosition.y - localPosition.y;
    if (Math.sqrt(dx * dx + dy * dy) > MapViewer.MOVE_DELAY_DISTANCE) {
      this.cancelFocus();
      await this.map.deactivate();
      this.map.emit(MapEvent.START_DRAG);
      this.target.removeListener("pointermove", this.onMove, this);
      this.tapPosition = localPosition.clone();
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
      this.map.emit(MapEvent.STOP_DRAG);
    }
  }
  async onDrag(e) {
    let localPosition = e.data.getLocalPosition(AppScene.instance.container);
    this.deltaX += localPosition.x - this.tapPosition.x;
    this.deltaY += localPosition.y - this.tapPosition.y;
    this.tapPosition = localPosition.clone();
  }
  async onTween() {
    cancelAnimationFrame(this.timer);
    if (this.isDrag) {
      this.positionX = this.target.x + this.deltaX;
      this.positionY = this.target.y + this.deltaY;
      this.speedX = this.deltaX;
      this.speedY = this.deltaY;
      this.deltaX = this.deltaY = 0;
    } else {
      if (Math.abs(this.speedX) < MapViewer.CAMERA_SPEED && Math.abs(this.speedY) < MapViewer.CAMERA_SPEED) {
        this.speedX = 0;
        this.speedY = 0;
        return;
      }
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
    if (positionX < -this.borders.x + AppScene.centerX) {
      positionX = -this.borders.x + AppScene.centerX;
      this.speedX = 0;
    } else if (positionX > -AppScene.centerX) {
      positionX = -AppScene.centerX;
      this.speedX = 0;
    }
    this.map.clouds.onDrag(this.target.x - positionX, 0);
    this.target.x = positionX;
  }
  get positionX() {
    return this.target.x;
  }
  set positionY(positionY) {
    if (positionY < -this.borders.y + AppScene.centerY) {
      positionY = -this.borders.y + AppScene.centerY;
      this.speedY = 0;
    } else if (positionY > -AppScene.centerY) {
      positionY = -AppScene.centerY;
      this.speedY = 0;
    }
    this.map.clouds.onDrag(0, this.target.y - positionY);
    this.target.y = positionY;
  }
  get positionY() {
    return this.target.y;
  }
  set scale(scale) {
    this.map.scaling.scale.set(scale);
    this.map.scaling.position.set(this.positionX * (scale - 1), this.positionY * (scale - 1));
  }
  get scale() {
    return this.map.scaling.scale.x;
  }
  static MOVE_DELAY_DISTANCE = 20;
  static CAMERA_SPEED = 1;
  static CAMERA_SPEED_DELTA = 0.95;
  static TWEEN_TIME = 0.05;
  static FOCUS_SCALE = 1.2;
  static FOCUS_TIME = 0.6;
  static UNFOCUS_TIME = 0.3;
}
