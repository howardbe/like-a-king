import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { SceneEvent } from "../../../../../../code/game/events/SceneEvent.js";
export class AddWayBehavior extends BaseBehavior {
  async startAction() {
    SoundManager.playSound(["snd_pathAdded"], SoundMode.SOUND, false);
    let list = [];
    for (let wayItem of this.data.getParam("way")) {
      list.push(ProcessManager.game.scene.grid.getTile(wayItem.x, wayItem.y));
    }
    await ProcessManager.game.waysManager.addWay(this.item.getOwnerUID(), list);
    await this.item.setState(GameItemState.ACTION);
    ProcessManager.game.emit(SceneEvent.WAY_ADDED, this.item);
    await this.finishAction();
  }
}
