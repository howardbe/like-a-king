const Point = PIXI.Point;
export class Tile extends Point {
  constructor(e, t, cartX, cartY, key) {
    super(e, t);
    this.cartX = cartX;
    this.cartY = cartY;
    this.items = [];
    this.key = key;
  }
  addObject(e) {
    if (this.items.indexOf(e) != -1) {
      throw new Error(this + " add Object2D is not available");
    }
    this.items.push(e);
  }
  removeObject(e) {
    let index = this.items.indexOf(e);
    if (index == -1) {
      throw new Error(this + " remove Object2D is not available");
    }
    this.items.splice(index, 1);
  }
  toString() {
    return this.x + "_" + this.y;
  }
}
