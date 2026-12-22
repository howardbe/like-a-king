import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameActionData } from "../../GameActionData.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { GameActionMode } from "../../GameActionMode.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { CampaignsCollection } from "../../../../collections/campaigns/CampaignsCollection.js";
export class BuildBehavior extends BaseProcessBehavior {
  async initTime() {
    this.time = this.startTime + this.item.structure.timeToBuild - BaseProcessBehavior.getShiftTime(this.startTime);
  }
  async startAction() {
    await super.startAction();
    await this.item.setState(GameItemState.BUILD);
    await this.item.showAsset(GameItemAssetType.LEVEL);
    await this.item.showAsset(GameItemAssetType.BUILDER);
    this.item.onProgress(0);
    if (!this.item.owner.isOwner) {
      let e = await ProcessManager.game.getByTypeCount(this.item.getOwnerUID(), this.item.structure.cardType);
      this.item.owner.spendCoins(this.item.structure.buildPrice * e);
    }
    if (this.item.structure.cardType.equals(CardType.MELEE)) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_6);
    } else if (
      ProcessManager.game.isTutorial(CampaignsCollection.TUTORIAL_2) &&
      this.item.structure.cardType.equals(CardType.RANGE)
    ) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_6);
    }
  }
  async onTick(deltaMs, gameplayFrames) {
    this.item.onProgress(
      Math.round(((ProcessManager.game.clientSession - this.startTime) / (this.time - this.startTime)) * 100),
    );
    return super.onTick(deltaMs, gameplayFrames);
  }
  async finishAction() {
    let gameActionData;
    await super.finishAction();
    this.item.onProgress(100);
    await this.item.removeAsset(GameItemAssetType.BUILDER);
    switch (this.item.structure.cardType) {
      case CardType.TOWER:
        gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.TOWER, {});
        await this.item.onAction(gameActionData);
        break;
      case CardType.MINE:
        if (ProcessManager.game.localMode) {
          await ProcessManager.game
            .makeAction(this.item.owner.uid, GameActionMode.MINE_START, {
              id: this.item.id,
            })
            .catch((error) => Logger.warn("Error run user action:", error));
        }
        break;
      case CardType.MELEE:
      case CardType.RANGE:
        if (ProcessManager.game.waysManager.getWayByKey(this.item.owner.uid, this.item.guide.key)) {
          gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.RESPAWN, {
            s_t: this.time,
          });
          await this.item.onAction(gameActionData);
        } else {
          await this.item.setState(GameItemState.BASE);
        }
        break;
      default:
        await this.item.setState(GameItemState.BASE);
    }
  }
}
