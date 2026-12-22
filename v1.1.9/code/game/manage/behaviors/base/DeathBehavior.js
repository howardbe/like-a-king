import { GameItemState } from "../../../scene/items/GameItemState.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { BaseBehavior } from "../BaseBehavior.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { SceneEvent } from "../../../../../../code/game/events/SceneEvent.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { GameItemExplosionEffect } from "../../../../../../code/game/scene/effects/GameItemExplosionEffect.js";
import { SceneConfig } from "../../../scene/SceneConfig.js";
import { Ability } from "../../special/Ability.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { PopupImgAnimated } from "../../../../../../code/gui/assets/PopupImgAnimated.js";
import { ArrayUtils } from "../../../../com/valsap/utils/ArrayUtils.js";
const Point = PIXI.Point;
export class DeathBehavior extends BaseBehavior {
  async startAction() {
    if (this.item.structure.unit) {
      await ProcessManager.game.waysManager.cancelManageWay(this.item);
    }
    let special = this.data.getParam("special");
    if (special) {
      let unnamed;
      for (let specialItemKey in special) {
        switch (specialItemKey) {
          case Ability.DEATH_SPLASH.id:
            unnamed = GlobalScene.instance.gameContainer.toLocal(new Point(0, -this.item.structure.height), this.item);
            new PopupImgAnimated(
              ArrayUtils.getRandom(["game_popup_splash_1.png", "game_popup_splash_2.png", "game_popup_splash_3.png"]),
              unnamed,
              GlobalScene.instance.gameContainer,
            );
            break;
          case Ability.MINE_DESTROYER.id:
            for (let specialItemItemKey in special[specialItemKey]) {
              ProcessManager.game
                .getPlayer(specialItemItemKey)
                .appendCoins(special[specialItemKey][specialItemItemKey]);
            }
            unnamed = GlobalScene.instance.gameContainer.toLocal(new Point(0, -this.item.structure.height), this.item);
            new PopupImgAnimated(
              ArrayUtils.getRandom(["game_popup_gold_1.png", "game_popup_gold_2.png", "game_popup_gold_3.png"]),
              unnamed,
              GlobalScene.instance.gameContainer,
            );
            break;
        }
      }
    }
    this.item.onDamage(this.item.hp);
    this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.DEATH);
    if (!this.item.isDynamic()) {
      let gameItemExplosionEffect = new GameItemExplosionEffect(this.item, this.item.view);
      await gameItemExplosionEffect.showByItem(this.item, SceneConfig.EXPLOSION_LAYER);
      await ProcessManager.game.removeItem(this.item);
      ProcessManager.game.emit(SceneEvent.DEATH_ITEM, this.item.guide);
      if (!this.item.structure.cardType.equals(CardType.UNIT) && !this.item.structure.cardType.equals(CardType.DECOR)) {
        ProcessManager.game.scene.camera.shake();
      }
    }
  }
  async finishAction() {
    if (this.item.structure.cardType.equals(CardType.TOWER)) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_9, {});
    }
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.UNDEFINED);
    await ProcessManager.game.removeItem(this.item);
  }
}
