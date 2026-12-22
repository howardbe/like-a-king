import { GameActionMode } from "../manage/GameActionMode.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { CardType } from "../../collections/world/cards/CardType.js";
export class ControlsData {
  constructor() {
    this.price = 0;
  }
  static createFull(action, userItem) {
    let controlsData = new ControlsData();
    controlsData.action = action;
    controlsData.item = userItem;
    controlsData.structure = userItem.structure;
    controlsData.position = userItem.guide;
    return controlsData;
  }
  static createBuild(build, tile, card) {
    let controlsData = new ControlsData();
    controlsData.action = build;
    controlsData.position = tile;
    controlsData.structure = card;
    return controlsData;
  }
  getIcon() {
    if (this.icon) {
      return this.icon;
    }
    if (this.action.icon) {
      this.icon = this.action.icon;
    } else if (this.action.equals(GameActionMode.BUILD)) {
      switch (this.structure.cardType) {
        case CardType.MINE:
          this.icon = "gameActionsMenu_buildMine.png";
          break;
        case CardType.RANGE:
          this.icon = "gameActionsMenu_buildRange.png";
          break;
        case CardType.MELEE:
          this.icon = "gameActionsMenu_buildMelee.png";
          break;
        case CardType.TOWER:
          this.icon = "gameActionsMenu_buildTower.png";
      }
    }
    return this.icon;
  }
  async getPrice(e = false) {
    if (this.price && !e) {
      return this.price;
    }
    switch (this.action) {
      case GameActionMode.BUILD:
        let value = (await ProcessManager.game.getByTypeCount(ProcessManager.user.uid, this.structure.cardType)) + 1;
        this.price = this.structure.buildPrice * value;
        break;
      case GameActionMode.DESTROY_TREE:
      case GameActionMode.DESTROY_STONE:
      case GameActionMode.DESTROY:
        this.price = this.structure.destroyPrice;
    }
    return this.price;
  }
}
