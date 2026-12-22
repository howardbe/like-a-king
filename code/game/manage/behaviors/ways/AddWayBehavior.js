import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { SceneEvent } from "../../../events/SceneEvent.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
export class AddWayBehavior extends BaseBehavior {
  async startAction() {
    await super.startAction();
    SoundManager.playSound(["snd_pathAdded"], SoundMode.SOUND, false);
    let list = [];
    for (let wayItem of this.data.getParam("way")) {
      list.push(ProcessManager.game.scene.grid.getTile(wayItem.x, wayItem.y));
    }
    await ProcessManager.game.waysManager.addWay(this.item.getOwnerUID(), list);
    if (!this.item.state.equals(GameItemState.BUILD)) {
      let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.RESPAWN, this.data.params);
      await this.item.onAction(gameActionData);
    }
    ProcessManager.game.emit(SceneEvent.WAY_ADDED, this.item);
    await this.finishAction();
  }
}
