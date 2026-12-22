import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseCycleBahavior } from "../BaseCycleBahavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { SceneConfig } from "../../../scene/SceneConfig.js";
export class RespawnBehavior extends BaseCycleBahavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
    this.first = true;
    this.timeConf = this.item.structure.timeToRespawn;
  }
  async initTime() {
    if (this.time) {
      this.time =
        ProcessManager.game.clientSession + (this.timeConf[0] + Math.random() * (this.timeConf[1] - this.timeConf[0]));
    } else {
      this.time = ProcessManager.game.clientSession + this.timeConf[0];
    }
  }
  async startAction() {
    if (this.first) {
      await this.item.setState(GameItemState.ACTION);
      await this.item.showAsset(GameItemAssetType.TIMER, {
        time: this.item.structure.timeToRespawn[0] - BaseProcessBehavior.getShiftTime(this.data.time),
      });
    }
    this.first = false;
    return super.startAction();
  }
  async finishAction() {
    if (ProcessManager.game.localMode) {
      this.data.getParam("way");
      let e = this.item.x;
      let t = this.item.y;
      const value = 1;
      let wayItem = ProcessManager.game.waysManager.getWayByKey(this.item.owner.uid, this.item.guide.key)[value];
      if (wayItem.x < this.item.guide.x) {
        e -= this.item.structure.radius;
      } else if (wayItem.x > this.item.guide.x) {
        e += this.item.structure.radius;
      } else if (wayItem.y < this.item.guide.y) {
        t -= this.item.structure.radius;
      } else {
        t += this.item.structure.radius;
      }
      await ProcessManager.game
        .makeAction(this.item.owner.uid, GameActionMode.BORN, {
          id: this.item.structure.unit,
          uid: this.item.owner.uid,
          lvl: this.item.structure.level,
          x: this.item.guide.x,
          y: this.item.guide.y,
          way: this.item.guide.key,
          sX: Math.round(Math.random() * SceneConfig.UNITS_SHIFT - Math.random() * SceneConfig.UNITS_SHIFT),
          sY: Math.round(Math.random() * SceneConfig.UNITS_SHIFT - Math.random() * SceneConfig.UNITS_SHIFT),
          fX: e,
          fY: t,
          pt: value,
          from: this.item,
        })
        .catch((error) => Logger.warn("Error run user action:", error));
    }
    return super.finishAction();
  }
}
