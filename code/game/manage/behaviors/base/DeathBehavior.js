import { GameItemState } from "../../../scene/items/GameItemState.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { BaseBehavior } from "../BaseBehavior.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { SceneEvent } from "../../../events/SceneEvent.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { GameItemExplosionEffect } from "../../../scene/effects/GameItemExplosionEffect.js";
import { SceneConfig } from "../../../scene/SceneConfig.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { Ability } from "../../special/Ability.js";
import { GameActionMode } from "../../GameActionMode.js";
import { GameActionData } from "../../GameActionData.js";
export class DeathBehavior extends BaseBehavior {
  async startAction() {
    if (
      this.item.isBuild() &&
      ProcessManager.game.localMode &&
      ProcessManager.game.waysManager.getWayByKey(this.item.owner.uid, this.item.guide.key)
    ) {
      await ProcessManager.game.onAction(
        new GameActionData(this.item.owner.uid, GameActionMode.REMOVE_WAY, {
          from: 0,
          id: this.item.id,
        }),
      );
    }
    let from = this.data.getParam("from");
    let item = ProcessManager.game.scene.getItemById(from);
    await ProcessManager.game.abilityOperator.makeRevenge(item, this.item, this.data.params);
    await ProcessManager.game.abilityOperator.makeMineDestroyer(this.item, this.data.params);
    if (!this.data.getParam("way")) {
      await ProcessManager.game.abilityOperator.makeDeathSpawn(
        this.item,
        Ability.DEATH_SPAWN_KNIGHT.id,
        this.data.params,
      );
      await ProcessManager.game.abilityOperator.makeDeathSpawn(
        this.item,
        Ability.DEATH_SPAWN_SPIDER.id,
        this.data.params,
      );
    }
    if (this.item.isBuild()) {
      await ProcessManager.game.waysManager.cancelManageWay(this.item);
    }
    this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.DEATH);
    if (this.item.isBuild()) {
      let gameItemExplosionEffect = new GameItemExplosionEffect(this.item, this.item.view);
      await gameItemExplosionEffect.showByItem(this.item, SceneConfig.EXPLOSION_LAYER);
      await ProcessManager.game.removeItem(this.item).catch((error) => {
        Logger.warn("Remove item error:", error, this.item.id, this.item.structure.id);
      });
      ProcessManager.game.emit(SceneEvent.DEATH_ITEM, this.item.guide);
      if (!this.item.structure.cardType.equals(CardType.DECOR)) {
        ProcessManager.game.scene.camera.shake();
      }
    }
  }
  async finishAction() {
    if (this.item.structure.cardType.equals(CardType.TOWER)) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_9, {});
    }
    await ProcessManager.game.abilityOperator.makeDeathSplash(this.item, this.item, this.data.params);
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.UNDEFINED);
    await ProcessManager.game.removeItem(this.item).catch((error) => {
      Logger.warn("Remove death item error:", error);
    });
  }
}
