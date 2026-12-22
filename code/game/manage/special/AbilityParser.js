import { Ability } from "./Ability.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { PopupImgAnimated } from "../../../gui/assets/PopupImgAnimated.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
const Point = PIXI.Point;
export class AbilityParser {
  constructor(game) {
    this.game = game;
  }
  async run(item, ability) {
    if (ability) {
      for (let abilityItemKey in ability) {
        switch (abilityItemKey) {
          case Ability.MINE_DECOR.id:
            await this.makeMineDecor(ability[abilityItemKey]);
            break;
          case Ability.CRITICAL.id:
            await this.makeCritical(ability[abilityItemKey].from);
            break;
          case Ability.MISS.id:
            await this.makeMiss(ability[abilityItemKey].from);
            break;
          case Ability.MARADEUR.id:
            await this.makeMarauder(item, ability[abilityItemKey]);
            break;
          case Ability.VAMPIRE.id:
            await this.makeVampire(ability[abilityItemKey]);
            break;
          case Ability.UNIT_REVENGE.id:
            await this.makeUnitRevenge(item, ability[abilityItemKey]);
            break;
          case Ability.SPLASH.id:
          case Ability.DEATH_SPLASH.id:
            await this.makeSplash(item);
            break;
          case Ability.MINE_DESTROYER.id:
            await this.makeMineDestroyer(ability[abilityItemKey]);
        }
      }
    }
  }
  async makeCritical(from) {
    let item = ProcessManager.game.scene.getItemById(from);
    if (item) {
      new PopupImgAnimated(
        ArrayUtils.getRandom(["game_popup_crit_1.png", "game_popup_crit_2.png", "game_popup_crit_3.png"]),
        AppScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item),
        AppScene.instance.gameContainer,
      );
    }
  }
  async makeMineDecor(item) {
    let item2;
    for (let itemItemKey in item) {
      item2 = this.game.scene.getItemById(itemItemKey);
      if (item2) {
        item2.mineCoins += item[itemItemKey];
      }
    }
  }
  async makeMiss(from) {
    let item = ProcessManager.game.scene.getItemById(from);
    if (item) {
      new PopupImgAnimated(
        "game_popup_miss.png",
        AppScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item),
        AppScene.instance.gameContainer,
      );
    }
  }
  async makeMarauder(item3, item) {
    let val = item.val;
    ProcessManager.game.getPlayer(item.uid).appendCoins(val);
    item3.owner.spendCoins(val);
    let item2 = ProcessManager.game.scene.getItemById(item.from);
    if (item2) {
      new PopupImgAnimated(
        ArrayUtils.getRandom(["game_popup_gold_1.png", "game_popup_gold_2.png", "game_popup_gold_3.png"]),
        AppScene.instance.gameContainer.toLocal(new Point(0, -item2.structure.height), item2),
        AppScene.instance.gameContainer,
      );
    }
  }
  async makeVampire(abilityItem) {
    let item = ProcessManager.game.scene.getItemById(abilityItem.from);
    if (item) {
      item.onHeal(abilityItem.val);
      new PopupImgAnimated(
        ArrayUtils.getRandom(["game_popup_vampire_1.png", "game_popup_vampire_2.png", "game_popup_vampire_3.png"]),
        AppScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item),
        AppScene.instance.gameContainer,
      );
    }
  }
  async makeUnitRevenge(item, abilityItem) {
    new PopupImgAnimated(
      ArrayUtils.getRandom(["game_popup_splash_1.png", "game_popup_splash_1.png", "game_popup_splash_1.png"]),
      AppScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item),
      AppScene.instance.gameContainer,
    );
  }
  async makeSplash(item) {
    new PopupImgAnimated(
      ArrayUtils.getRandom(["game_popup_splash_1.png", "game_popup_splash_2.png", "game_popup_splash_3.png"]),
      AppScene.instance.gameContainer.toLocal(new Point(0, -item.structure.height), item),
      AppScene.instance.gameContainer,
    );
  }
  async makeMineDestroyer(item) {
    let item2;
    for (let itemItem of item) {
      item2 = ProcessManager.game.scene.getItemById(itemItem.id);
      if (item2) {
        new PopupImgAnimated(
          ArrayUtils.getRandom(["game_popup_gold_1.png", "game_popup_gold_2.png", "game_popup_gold_3.png"]),
          AppScene.instance.gameContainer.toLocal(new Point(0, -item2.structure.height), item2),
          AppScene.instance.gameContainer,
        );
      }
      ProcessManager.game.getPlayer(itemItem.uid).appendCoins(itemItem.val);
    }
  }
}
