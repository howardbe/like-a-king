import { GameItemHPLine } from "./components/GameItemHPLine.js";
import { GameItemCoinsPane } from "../../../../../../code/game/scene/items/assets/components/GameItemCoinsPane.js";
import { GameItemAssetType } from "./GameItemAssetType.js";
import { GameItemLevelUI } from "./components/GameItemLevelUI.js";
import { GameItemEmo } from "./components/GameItemEmo.js";
import { GameItemPlayerName } from "./components/GameItemPlayerName.js";
import { GameItemBuilderHover } from "./components/GameItemBuilderHover.js";
import { GameItemSleepHover } from "../../../../../../code/game/scene/items/assets/components/GameItemSleepHover.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { GameItemTimer } from "./components/GameItemTimer.js";
export class GameItemAssets {
  constructor(item) {
    this.item = item;
    this.components = [];
  }
  async append(type) {
    if (this.components[type.key]) {
      Logger.warn("Append game item asset error:", type.key);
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
        gameItemHPLine = new GameItemTimer(type, this.item, this.remove.bind(this));
        break;
    }
    if (!gameItemHPLine) {
      throw new Error(this + " append ui component error by type : " + type);
    }
    await gameItemHPLine.init().catch((error) => {
      Logger.warn("Init item UI error:", error, type.key);
    });
    this.components[type.key] = gameItemHPLine;
  }
  async remove(unnamed) {
    if (this.components[unnamed.key]) {
      await this.components[unnamed.key].destroy();
      delete this.components[unnamed.key];
    }
  }
  async refresh(hp2) {
    let component = this.components[hp2.key];
    if (component) {
      await component.refresh();
    }
  }
  getByType(type) {
    return this.components[type.key];
  }
  async destroy() {
    if (this.components) {
      for (let componentKey in this.components) {
        await this.components[componentKey].destroy();
      }
      delete this.components;
    }
  }
}
