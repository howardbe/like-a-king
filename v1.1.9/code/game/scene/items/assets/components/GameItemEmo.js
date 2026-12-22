import { GameItemAsset } from "../../../../../../../code/game/scene/items/assets/GameItemAsset.js";
import { GameItemEmoItem } from "../../../../../../../code/game/scene/items/assets/components/GameItemEmoItem.js";
import { GlobalScene } from "../../../../../main/scene/GlobalScene.js";
const Container = PIXI.Container;
const Point = PIXI.Point;
export class GameItemEmo extends GameItemAsset {
  async init() {
    this.queue = [];
    this.container = new Container();
    this.container.y = -100;
    let unnamed = this.item.toGlobal(new Point());
    unnamed = GlobalScene.instance.globalContainer.toLocal(unnamed);
    if (unnamed.x < 0) {
      this.container.scale.set(-1, 1);
    }
    this.item.addChild(this.container);
  }
  add(id, race) {
    let gameItemEmoItem = new GameItemEmoItem(id, race, this.container);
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
