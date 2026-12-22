import { GameItemHPLine } from "./components/GameItemHPLine.js";
import { GameItemCoinsPane } from "./components/GameItemCoinsPane.js";
import { GameItemAssetType } from "./GameItemAssetType.js";
import { GameItemLevelUI } from "./components/GameItemLevelUI.js";
import { GameItemEmo } from "./components/GameItemEmo.js";
import { GameItemPlayerName } from "./components/GameItemPlayerName.js";
import { GameItemBuilderHover } from "./components/GameItemBuilderHover.js";
import { GameItemSleepHover } from "./components/GameItemSleepHover.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { GameItemTimer } from "./components/GameItemTimer.js";
import { GameItemMineAnim } from "./components/GameItemMineAnim.js";
import { GameItemStartHover } from "./components/GameItemStartHover.js";
import { GameItemLeaveHover } from "./components/GameItemLeaveHover.js";
export class GameItemAssets {
  constructor(item) {
    this.item = item;
    this.components = [];
  }
  async append(type, t) {
    if (this.components[type.key]) {
      Logger.warn("Append game item asset error:", type.key, this.item.structure.id);
      return;
    }
    let gameItemHPLine;
    switch (type) {
      case GameItemAssetType.HP:
        gameItemHPLine = new GameItemHPLine(type, this.item);
        break;
      case GameItemAssetType.SLEEP:
        gameItemHPLine = new GameItemSleepHover(type, this.item);
        break;
      case GameItemAssetType.COINS:
        gameItemHPLine = new GameItemCoinsPane(type, this.item);
        break;
      case GameItemAssetType.BUILDER:
        gameItemHPLine = new GameItemBuilderHover("building", type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.TREE_DESTROYER:
        gameItemHPLine = new GameItemBuilderHover("removingTree", type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.STONE_DESTROYER:
        gameItemHPLine = new GameItemBuilderHover("removingRock", type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.LEVEL:
        gameItemHPLine = new GameItemLevelUI(type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.EMO:
        gameItemHPLine = new GameItemEmo(type, this.item);
        break;
      case GameItemAssetType.NAME:
        gameItemHPLine = new GameItemPlayerName(type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.TIMER:
        gameItemHPLine = new GameItemTimer(type, this.item, t, this.remove.bind(this));
        break;
      case GameItemAssetType.MINE:
        gameItemHPLine = new GameItemMineAnim(type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.CASTLE_START:
        gameItemHPLine = new GameItemStartHover(type, this.item, this.remove.bind(this));
        break;
      case GameItemAssetType.CASTLE_LEAVE:
        gameItemHPLine = new GameItemLeaveHover(type, this.item, this.remove.bind(this));
    }
    if (!gameItemHPLine) {
      throw new Error(this + " append ui component error by type : " + type);
    }
    await gameItemHPLine.init().catch((error) => {
      Logger.warn("Init item UI error:", error, type.key);
    });
    this.components[type.key] = gameItemHPLine;
  }
  async remove(e) {
    if (this.components[e.key]) {
      await this.components[e.key].destroy();
      delete this.components[e.key];
    }
  }
  async refresh(hp2) {
    let component = this.components[hp2.key];
    if (component) {
      await component.refresh();
    }
  }
  getByType(emo) {
    return this.components[emo.key];
  }
  async destroy() {
    if (this.components) {
      for (let componentKey in this.components) {
        await this.components[componentKey].destroy();
      }
      this.components = [];
    }
  }
}
