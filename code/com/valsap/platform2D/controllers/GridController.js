import { Tile } from "../objects/Tile.js";
const Point = PIXI.Point;
export class GridController {
  constructor(view) {
    this.view = view;
    this.tiles = [];
  }
  create(e, t) {
    let tile;
    let cartX;
    this.tiles = [];
    this.n8Cache = {};
    this.n8CacheAll = {};
    this.n4Cache = {};
    this.n4CacheAll = {};
    this.cartDimension = new Point(this.view.cSize * e, this.view.cSize * t);
    this.dimension = new Point(e, t);
    for (let index = 0; index < e; index++) {
      cartX = index * this.view.cSize;
      for (let index2 = 0; index2 < t; index2++) {
        tile = new Tile(
          index,
          index2,
          cartX,
          index2 * this.view.cSize,
          GridController.getKeyByPositions(index, index2),
        );
        this.tiles[tile.key] = tile;
      }
    }
  }
  addObject(item) {
    this.getTile(item.guide.x, item.guide.y).addObject(item);
  }
  removeObject(item) {
    this.getTile(item.guide.x, item.guide.y).removeObject(item);
  }
  getTile(e, t) {
    return this.tiles[e + "_" + t];
  }
  getTileByCartPosition(e, t) {
    return this.getTile(
      Math.floor((e - this.view.cHalfSize) / this.view.cSize),
      Math.floor((t - this.view.cHalfSize) / this.view.cSize),
    );
  }
  get8Neighbors(e, t, i) {
    let key = GridController.getKeyByPositions(e, t);
    let n8Cache = i ? this.n8CacheAll[key] : this.n8Cache[key];
    if (!n8Cache) {
      n8Cache = [
        this.getTile(e - 1, t - 1),
        this.getTile(e, t - 1),
        this.getTile(e + 1, t - 1),
        this.getTile(e - 1, t),
        this.getTile(e + 1, t),
        this.getTile(e - 1, t + 1),
        this.getTile(e, t + 1),
        this.getTile(e + 1, t + 1),
      ];
      for (let lastIndex = n8Cache.length - 1; lastIndex >= 0; lastIndex--) {
        if (!i && !n8Cache[lastIndex]) {
          n8Cache.splice(lastIndex, 1);
        }
      }
      if (i) {
        this.n8CacheAll[key] = n8Cache;
      } else {
        this.n8Cache[key] = n8Cache;
      }
    }
    return n8Cache;
  }
  get4Neighbors(e, t, i) {
    let key = GridController.getKeyByPositions(e, t);
    let n4Cache = i ? this.n4CacheAll[key] : this.n4Cache[key];
    if (!n4Cache) {
      n4Cache = [this.getTile(e, t - 1), this.getTile(e - 1, t), this.getTile(e + 1, t), this.getTile(e, t + 1)];
      for (let lastIndex = n4Cache.length - 1; lastIndex >= 0; lastIndex--) {
        if (!i && !n4Cache[lastIndex]) {
          n4Cache.splice(lastIndex, 1);
        }
      }
      if (i) {
        this.n4CacheAll[key] = n4Cache;
      } else {
        this.n4Cache[key] = n4Cache;
      }
    }
    return n4Cache;
  }
  validTile(e, t) {
    return this.getTile(e, t) != null;
  }
  getTileByKey(key) {
    return this.tiles[key];
  }
  static getKeyByPositions(e, t) {
    return e + "_" + t;
  }
}
