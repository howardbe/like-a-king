import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameActionData } from "../../GameActionData.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { GameActionMode } from "../../GameActionMode.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
export class BuildBehavior extends BaseProcessBehavior {
  constructor(item, data, time) {
    super(item, data, item.structure.timeToBuild, time);
  }
  async startAction() {
    await this.item.setState(GameItemState.BUILD);
    await this.item.showAsset(GameItemAssetType.LEVEL);
    await this.item.showAsset(GameItemAssetType.BUILDER);
    this.item.onProgress(0);
    if (!this.item.owner.isOwner || ProcessManager.game.isReplay) {
      let unnamed = await ProcessManager.game.getByTypeCount(this.item.getOwnerUID(), this.item.structure.cardType);
      this.item.owner.spendCoins(this.item.structure.buildPrice * unnamed);
    }
    if (this.item.structure.cardType.equals(CardType.MELEE)) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_6);
    } else if (
      ProcessManager.game.structure.mode.equals(LocationMode.TUTORIAL2) &&
      this.item.structure.cardType.equals(CardType.RANGE)
    ) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_6);
    }
  }
  async onTick(deltaMs, gameplayFrames) {
    let progress = Math.round((1 - this.time / this.item.structure.timeToBuild) * 100) / 100;
    this.item.onProgress(progress);
    return super.onTick(deltaMs, gameplayFrames);
  }
  async finishAction() {
    await this.item.setState(GameItemState.BASE);
    let gameActionData;
    switch (this.item.structure.cardType) {
      case CardType.CASTLE:
      case CardType.MINE:
        SoundManager.playSound(["snd_mineReady"], SoundMode.SOUND, false, this.item);
        gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.MINE_WORK, {});
        await this.item.onAction(gameActionData);
        break;
      case CardType.TOWER:
        SoundManager.playSound(["snd_towerReady"], SoundMode.SOUND, false, this.item);
        gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.TOWER, {});
        await this.item.onAction(gameActionData);
        break;
      case CardType.MELEE:
      case CardType.RANGE:
        SoundManager.playSound(["snd_barrackReady"], SoundMode.SOUND, false, this.item);
        break;
    }
    await super.finishAction();
  }
}
