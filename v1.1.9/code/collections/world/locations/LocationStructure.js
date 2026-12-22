import { LocationMode } from "./LocationMode.js";
const Point = PIXI.Point;
export class LocationStructure {
  constructor(id, unnamed) {
    this.id = id;
    this.mode = LocationMode.getByKey(unnamed.mode);
    this.skin = unnamed.skin;
    this.dimension = new Point(unnamed.dimension.x, unnamed.dimension.y);
    this.playersCount = unnamed.playersCount;
    this.playerPoints = [];
    this.time = unnamed.time;
    for (let index = 0; index < unnamed.playerPoints.length; index++) {
      this.playerPoints.push(new Point(unnamed.playerPoints[index].x, unnamed.playerPoints[index].y));
    }
  }
}
