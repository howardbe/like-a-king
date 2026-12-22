import { BaseBehavior } from "../BaseBehavior.js";
import { Ability } from "../../special/Ability.js";
import { PopupImgAnimated } from "../../../../../../code/gui/assets/PopupImgAnimated.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ArrayUtils } from "../../../../com/valsap/utils/ArrayUtils.js";
const Point = PIXI.Point;
export class DamageBehavior extends BaseBehavior {
  async startAction() {
    let special = this.data.getParam("special");
    if (special) {
      let unnamed;
      let item;
      for (let specialItemKey in special) {
        switch (specialItemKey) {
          case Ability.SPLASH.id:
            unnamed = GlobalScene.instance.gameContainer.toLocal(new Point(0, -this.item.structure.height), this.item);
            new PopupImgAnimated(
              ArrayUtils.getRandom(["game_popup_splash_1.png", "game_popup_splash_2.png", "game_popup_splash_3.png"]),
              unnamed,
              GlobalScene.instance.gameContainer,
            );
            break;
          case Ability.CRITICAL.id:
            item = ProcessManager.game.scene.getItemById(special[specialItemKey].from);
            if (item) {
              unnamed = GlobalScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item);
              new PopupImgAnimated(
                ArrayUtils.getRandom(["game_popup_crit_1.png", "game_popup_crit_2.png", "game_popup_crit_3.png"]),
                unnamed,
                GlobalScene.instance.gameContainer,
              );
            }
            break;
          case Ability.MARADEUR.id:
            let val = special[specialItemKey].val;
            let player = ProcessManager.game.getPlayer(special[specialItemKey].uid);
            player.appendCoins(val);
            this.item.owner.spendCoins(val);
            item = ProcessManager.game.scene.getItemById(special[specialItemKey].from);
            if (item) {
              unnamed = GlobalScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item);
              new PopupImgAnimated(
                ArrayUtils.getRandom(["game_popup_gold_1.png", "game_popup_gold_2.png", "game_popup_gold_3.png"]),
                unnamed,
                GlobalScene.instance.gameContainer,
              );
            }
            break;
          case Ability.RETURN.id:
          case Ability.MOVEDEF.id:
          case Ability.ALLYDEF.id:
          case Ability.ENEMYDEF.id:
          case Ability.BERSERK.id:
            break;
          case Ability.MISS.id:
            item = ProcessManager.game.scene.getItemById(special[specialItemKey].from);
            if (item) {
              unnamed = GlobalScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item);
              new PopupImgAnimated("game_popup_miss.png", unnamed, GlobalScene.instance.gameContainer);
            }
            break;
        }
      }
    }
    this.item.onDamage(this.data.getParam("value"));
    await this.finishAction();
  }
}
