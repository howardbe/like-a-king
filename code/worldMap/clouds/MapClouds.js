import { MapCloud } from "./MapCloud.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
const Texture = PIXI.Texture;
export class MapClouds extends Container {
  constructor(container) {
    super();
    this.container = container;
    this.animate = this.animate.bind(this);
    this.interactive = this.interactiveChildren = false;
  }
  init(borders) {
    this.topItems = [];
    this.bottomItems = [];
    this.borders = borders;
  }
  async animateList(list) {
    let t;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      t = list[lastIndex];
      t.move();
      if (t.x < -MapClouds.CLOUDS_BORDER_SHIFT) {
        list.splice(lastIndex, 1);
        t.clean();
        this.removeChild(t);
      }
    }
  }
  async animate() {
    let mapCloud;
    let mapCloud2;
    let speed;
    await this.animateList(this.topItems);
    await this.animateList(this.bottomItems);
    this.topItems.sort(MapClouds.sortX);
    for (
      let a = (this.topItems.length ? this.topItems[this.topItems.length - 1].x : 0) + MapClouds.CLOUDS_ZONE;
      a < this.borders.x + MapClouds.CLOUDS_BORDER_SHIFT;
      a += MapClouds.CLOUDS_ZONE
    ) {
      speed = MapClouds.CLOUDS_MIN_SPEED + Math.random() * MapClouds.CLOUDS_DELTA_SPEED;
      mapCloud = new MapCloud(Texture.fromImage("mapCloud_1.png"), speed);
      mapCloud.position.set(a, Math.random() * this.borders.y);
      mapCloud.animate();
      this.addChild(mapCloud);
      this.topItems.push(mapCloud);
      mapCloud2 = new MapCloud(Texture.fromImage("mapCloud_2.png"), speed, false);
      mapCloud2.position.set(
        mapCloud.x + (this.borders.x * MapClouds.CLOUDS_PARALLAX_COEF) / 2,
        mapCloud.y + MapClouds.CLOUDS_BOTTOM_SHIFT_Y,
      );
      mapCloud2.animate();
      this.addChildAt(mapCloud2, 0);
      this.bottomItems.push(mapCloud2);
    }
    this.animator = requestAnimationFrame(this.animate);
  }
  onDrag(e, t) {
    for (let topItem of this.topItems) {
      topItem.position.set(
        topItem.x - e * MapClouds.CLOUDS_PARALLAX_COEF,
        topItem.y - t * MapClouds.CLOUDS_PARALLAX_COEF,
      );
    }
  }
  static sortX(e, t) {
    if (e.x < t.x) {
      return -1;
    } else if (e.x > t.x) {
      return 1;
    } else {
      return 0;
    }
  }
  showList(list) {
    for (let t of list) {
      t.animate();
    }
  }
  hideList(list) {
    for (let t of list) {
      t.clean();
    }
  }
  show() {
    this.animate().catch((error) => Logger.warn("Error animate clouds:", error));
    this.showList(this.bottomItems);
    this.showList(this.topItems);
  }
  hide() {
    cancelAnimationFrame(this.animator);
    this.hideList(this.bottomItems);
    this.hideList(this.topItems);
  }
  static CLOUDS_ZONE = 150;
  static CLOUDS_BOTTOM_SHIFT_Y = 100;
  static CLOUDS_PARALLAX_COEF = 0.3;
  static CLOUDS_BORDER_SHIFT = 600;
  static CLOUDS_MIN_SPEED = -2;
  static CLOUDS_DELTA_SPEED = -1;
}
