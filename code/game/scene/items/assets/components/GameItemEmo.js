import { GameItemAsset } from "../GameItemAsset.js";
import { GameItemEmoItem } from "./GameItemEmoItem.js";
import { AppScene } from "../../../../../main/scene/AppScene.js";
const Container = PIXI.Container;
const Point = PIXI.Point;
export class GameItemEmo extends GameItemAsset {
  async init() {
    this.queue = [];
    this.container = new Container();
    this.container.y = -100;
    let e = this.item.toGlobal(new Point());
    e = AppScene.instance.container.toLocal(e);
    if (e.x < 0) {
      this.container.scale.set(-1, 1);
    }
    this.item.addChild(this.container);
  }
  add(coins, race) {
    let gameItemEmoItem = new GameItemEmoItem(coins, race, this.container);
    this.queue.push(gameItemEmoItem);
    if (!this.current) {
      this.next();
    }
  }
  next() {
    if (this.queue.length) {
      this.current = this.queue.shift();
      this.current.show(this.destroyItem.bind(this));
    }
  }
  destroyItem() {
    this.current.destroy();
    delete this.current;
    this.next();
  }
  destroy() {
    if (this.current) {
      this.current.destroy();
    }
    delete this.current;
    this.queue = [];
    super.destroy();
  }
}
