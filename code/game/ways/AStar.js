import { ProcessManager } from "../../main/ProcessManager.js";
export class AStar {
  constructor(uid, grid, startPoint, goalPoint) {
    this.uid = uid;
    this.grid = grid;
    this.startPoint = startPoint;
    this.goalPoint = goalPoint;
    this.openList = [];
    this.closeList = [];
    let aStarInternal = new AStarInternal(this.grid.getTile(this.startPoint.x, this.startPoint.y));
    aStarInternal.cost = this.manhattanHeuristic(startPoint, goalPoint);
    this.closeList[aStarInternal.point.key] = aStarInternal;
    this.openList.push(aStarInternal);
  }
  findPath() {
    while (this.openList.length > 0) {
      this.openList.sort(AStar.sortToBest);
      let e = this.openList.pop();
      e.isOpen = false;
      if (this.goalPoint.equals(e.point)) {
        this.reconstructPath();
        return this.path.length > 0;
      }
      let list = this.grid.get4Neighbors(e.point.x, e.point.y);
      for (let i of list) {
        let closeListItem = this.closeList[i.key];
        if (closeListItem == null) {
          closeListItem = new AStarInternal(i);
          closeListItem.cost = Infinity;
          this.closeList[closeListItem.point.key] = closeListItem;
          if (this.simpleCost(e.point, i) != Infinity && e.cost < closeListItem.cost) {
            if (!closeListItem.isOpen) {
              closeListItem.isOpen = true;
              this.openList.push(closeListItem);
            }
            closeListItem.cost = this.manhattanHeuristic(closeListItem.point, this.goalPoint);
            closeListItem.from = e.point;
          }
        }
      }
    }
    return false;
  }
  reconstructPath() {
    this.path = [];
    let closeListItem = this.closeList[this.goalPoint.key];
    while (!closeListItem.point.equals(this.startPoint)) {
      this.path.push(closeListItem.point);
      closeListItem = this.closeList[closeListItem.from.key];
    }
    this.path.reverse();
  }
  static sortToBest(e, t) {
    if (e.cost < t.cost) {
      return 1;
    } else if (e.cost > t.cost) {
      return -1;
    } else {
      return 0;
    }
  }
  manhattanHeuristic(point, goalPoint) {
    return Math.abs(point.x - goalPoint.x) + Math.abs(point.y - goalPoint.y) + this.simpleCost(point, goalPoint);
  }
  simpleCost(point, point2) {
    let cost = this.getCost(point2);
    if (cost != Infinity && point != null && !cost) {
      if (Math.abs(point.x - point2.x) == 1 && Math.abs(point.y - point2.y) == 1) {
        cost = AStar.SQRT2;
      }
    }
    return cost;
  }
  getCost(point) {
    let tile = this.grid.getTile(point.x, point.y);
    if (ProcessManager.game.scene.getIsWayManagePossible(this.uid, tile)) {
      return 1;
    } else {
      return Infinity;
    }
  }
  static SQRT2 = 1.414;
}
class AStarInternal {
  constructor(point) {
    this.isOpen = false;
    this.cost = Infinity;
    this.point = point;
  }
}
