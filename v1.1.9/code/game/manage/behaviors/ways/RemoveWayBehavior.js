import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameActionMode } from "../../GameActionMode.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
export class RemoveWayBehavior extends BaseBehavior {
  async startAction() {
    await super.startAction();
    SoundManager.playSound(["snd_pathDestroyed"], SoundMode.SOUND, false);
    await ProcessManager.game.waysManager.removeWay(
      this.item.getOwnerUID(),
      this.item.guide.key,
      this.data.getParam("from"),
    );
    if (!this.data.getParam("from")) {
      await this.item.removeBehavior(GameActionMode.RESPAWN);
      await this.item.setState(GameItemState.BASE);
    }
    if (ProcessManager.game.structure.mode.equals(LocationMode.TUTORIAL2)) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_11);
    }
  }
}
