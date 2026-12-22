import { Logger } from "../../com/valsap/utils/Logger.js";
export class BotWaysAStar {
  constructor(playerData, positivePoints, negativePoints, disbledPoints, grid, startPoint, goalPoint, game) {
    this.playerData = playerData;
    this.game = game;
    this.grid = grid;
    this.startPoint = startPoint;
    this.goalPoint = goalPoint;
    this.negativePoints = negativePoints;
    this.positivePoints = positivePoints;
    this.disbledPoints = disbledPoints;
  }
  async init() {
    this.openList = [];
    this.closeList = [];
    let botWaysAStarInternal = new BotWaysAStarInternal(this.startPoint);
    botWaysAStarInternal.cost = await this.manhattanHeuristic(this.startPoint);
    this.closeList[botWaysAStarInternal.point.key] = botWaysAStarInternal;
    this.openList.push(botWaysAStarInternal);
  }
  async findPath() {
    for (
      await this.init().catch((error) => {
        Logger.warn("Init AStar error", error);
      });
      this.openList.length > 0;
    ) {
      this.openList.sort(BotWaysAStar.sortToBest);
      let e = this.openList.pop();
      e.isOpen = false;
      if (this.goalPoint.equals(e.point)) {
        await this.reconstructPath().catch((error2) => {
          Logger.warn("Reconstruct AStar path error:", error2);
        });
        return this.path.length > 0;
      }
      let t;
      let list = await this.grid.get4Neighbors(e.point.x, e.point.y);
      for (let i of list) {
        let closeListItem = this.closeList[i.key];
        if (closeListItem != null) {
          continue;
        }
        closeListItem = new BotWaysAStarInternal(i);
        closeListItem.cost = Infinity;
        this.closeList[closeListItem.point.key] = closeListItem;
        let cost = await this.getCost(i);
        if (cost != Infinity) {
          if (!closeListItem.isOpen) {
            closeListItem.isOpen = true;
            this.openList.push(closeListItem);
          }
          t = await this.manhattanHeuristic(closeListItem.point);
          closeListItem.cost = t + cost;
          closeListItem.from = e.point;
        }
      }
    }
    return false;
  }
  async reconstructPath() {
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
  async manhattanHeuristic(point) {
    return Math.abs(point.x - this.goalPoint.x) + Math.abs(point.y - this.goalPoint.y);
  }
  async getCost(e) {
    let infinity;
    infinity =
      (await this.game.scene.getIsWayManagePossible(this.playerData.uid, e)) && this.disbledPoints.indexOf(e) == -1
        ? this.negativePoints.indexOf(e) != -1
          ? 5
          : this.positivePoints.indexOf(e) != -1
            ? -3
            : 0
        : Infinity;
    return infinity;
  }
}
class BotWaysAStarInternal {
  constructor(point) {
    this.isOpen = false;
    this.cost = Infinity;
    this.point = point;
  }
}
