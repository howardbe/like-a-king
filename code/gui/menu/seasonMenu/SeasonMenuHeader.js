import { Fonts } from "../../../collections/fonts/Fonts.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../main/time/TimerEvent.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { SeasonMenu } from "./SeasonMenu.js";
import * as sprintf from "sprintf";
import { TextUtility } from "../../../collections/assets/TextUtility.js";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Point = PIXI.Point;
export class SeasonMenuHeader extends Container {
  async init() {
    let sprite = new Sprite(Texture.fromImage("seasonsMenu_backgroundAsset_5.png"));
    sprite.x = SeasonMenu.LEFT_CONTENT_WIDTH - 21;
    this.addChild(sprite);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("seasonsMenu_backgroundAsset_3.png"), 1, 1, 110, 1);
    nineSlicePlane.width = 620;
    nineSlicePlane.y = 416;
    this.addChild(nineSlicePlane);
    this.nameField = new BitmapText("", Fonts.SEASON_MENU_TITLE);
    this.nameField.position.set(40, 40);
    this.nameField.maxWidth = 460;
    this.timeIcon = new Sprite(Texture.fromImage("timeIcon.png"));
    this.timeIcon.scale.set(0.6);
    this.timeIcon.x = this.nameField.x;
    this.addChild(this.timeIcon);
    this.timeField = new BitmapText("", Fonts.SEASON_MENU_TIME);
    this.timeField.x = this.timeIcon.x + this.timeIcon.width + 20;
    this.addChild(this.timeField);
    this.progressDescField = new BitmapText("", Fonts.SEASON_MENU_POINTS_DESC);
    this.progressDescField.position.set(this.nameField.x, 420);
    this.coinsIcon = new Sprite(Texture.fromImage("resourceIcon1.png"));
    this.coinsIcon.anchor.set(0, 0.5);
    this.coinsIcon.scale.set(0.9);
    this.coinsIcon.position.set(this.nameField.x, this.progressDescField.y + 85);
    this.addChild(this.coinsIcon);
    this.pointsIcon = new Sprite(Texture.fromImage("starIcon.png"));
    this.pointsIcon.anchor.set(0, 0.5);
    this.pointsIcon.position = this.coinsIcon.position;
    this.addChild(this.pointsIcon);
    this.progressField = new BitmapText("", Fonts.SEASON_MENU_POINTS);
    this.progressField.position.set(this.nameField.x + 86, this.progressDescField.y + 45);
    this.addChild(this.nameField, this.timeField, this.progressDescField, this.progressField);
    this.idContainer = new Container();
    this.idContainer.position.set(450, 480);
    this.addChild(this.idContainer);
    let sprite2 = new Sprite(Texture.fromImage("homeMenuSeasonBlock_idBack.png"));
    sprite2.scale.set(1.3);
    sprite2.anchor.set(0.5);
    this.idContainer.addChild(sprite2);
    this.idField = new BitmapText("", Fonts.SEASON_MENU_CELL_ID);
    this.idField.anchor = 0.5;
    this.idField.y = -5;
    this.idContainer.addChild(this.idField);
    let a = TextUtility.make(
      Locale.getByKey(LocaleMap.SEASON_MENU_DESCRIPTION),
      40,
      16777215,
      true,
      TextUtility.ALIGN_LEFT,
    );
    a.maxWidth = 460;
    a.position.set(40, 800 - a.textHeight / 2);
    this.addChild(a);
  }
  makeInfo() {
    this.structure = ProcessManager.user.season.structure;
    if (this.pic) {
      this.removeChild(this.pic);
    }
    const point = new Point(550, 450);
    this.pic = new Sprite(Texture.fromImage(this.structure.pic));
    this.pic.width = point.x;
    this.pic.height = point.y;
    this.addChildAt(this.pic, 0);
    this.nameField.text = sprintf.sprintf(
      Locale.getByKey(LocaleMap.SEASON_MENU_NAME),
      ProcessManager.user.season.id,
      Locale.getByKey(this.structure.name),
    );
    this.timeIcon.y = 345;
    this.timeField.y = this.timeIcon.y + (this.timeIcon.height - this.timeField.textHeight) / 2;
    this.nameField.y = this.timeField.y - this.nameField.textHeight - 10;
  }
  refreshTime() {
    let e = Math.ceil((ProcessManager.user.season.until - GlobalTimer.sTime) / 1000);
    this.timeField.text =
      e >= 86400 ? Locale.getTimeStr(e, true, true, false, false) : Locale.getTimeStr(e, false, true, true, e < 60);
  }
  onProgress() {
    let currentCell = ProcessManager.user.season.getCurrentCell();
    if (currentCell) {
      let value = ProcessManager.user.season.points - currentCell.from;
      let value2 = currentCell.to - currentCell.from;
      this.progressDescField.text = Locale.getByKey(LocaleMap.SEASON_MENU_HEADER_POINTS_DESC);
      this.progressField.text = value + "/" + value2;
      this.coinsIcon.visible = false;
      this.pointsIcon.visible = true;
      this.idField.text = (currentCell.id + 1).toString();
      this.idContainer.visible = true;
    } else {
      this.progressDescField.text = Locale.getByKey(LocaleMap.SEASON_MENU_BANK_TITLE);
      this.progressField.text = ProcessManager.user.season.getBankCoins() + "";
      this.coinsIcon.visible = true;
      this.pointsIcon.visible = false;
      this.idContainer.visible = false;
    }
  }
  activate() {
    this.makeInfo();
    this.onProgress();
    this.refreshTime();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
    ProcessManager.user.addListener(UserEvent.SEASON_CROWNS, this.onProgress, this);
    ProcessManager.user.addListener(UserEvent.SEASON_POINTS, this.onProgress, this);
  }
  deactivate() {
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    ProcessManager.user.removeListener(UserEvent.SEASON_CROWNS, this.onProgress, this);
    ProcessManager.user.removeListener(UserEvent.SEASON_POINTS, this.onProgress, this);
  }
  async onResize() {
    this.position.set(-AppScene.centerX, -AppScene.centerY);
  }
}
