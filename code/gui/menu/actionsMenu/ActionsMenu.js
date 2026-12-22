import { BaseMenu } from "../BaseMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SceneEvent } from "../../../game/events/SceneEvent.js";
import { ActionsMenuCell } from "./ActionsMenuCell.js";
import { ActionsMenuPriceCell } from "./ActionsMenuPriceCell.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { CampaignsCollection } from "../../../collections/campaigns/CampaignsCollection.js";
const Point = PIXI.Point;
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ActionsMenu extends BaseMenu {
  async init() {
    await super.init();
    this.currentCells = [];
    this.assetsContainer = new Container();
    let sprite = new Sprite(Texture.fromImage("gameActionsMenuBackAsset.png"));
    sprite.anchor.set(0.5, 0.5);
    this.assetsContainer.addChild(sprite);
    this.cellSelectImg = new Sprite(Texture.fromImage("gameActionsMenu_selectedCell.png"));
    this.cellSelectImg.anchor.set(0.5, 0.5);
  }
  async showCells(playerData, list, targetTile) {
    let actionsMenuPriceCell;
    await this.removeCells();
    let config;
    let point = ProcessManager.game.scene.container.toGlobal(new Point(targetTile.cartX, targetTile.cartY));
    point = this.container.toLocal(point);
    for (let index = 0; index < list.length; index++) {
      config = list[index];
      if (
        !ProcessManager.game.isTutorial(CampaignsCollection.TUTORIAL_1) ||
        (!config.structure.cardType.equals(CardType.TOWER) &&
          !config.structure.cardType.equals(CardType.RANGE) &&
          !config.action.equals(GameActionMode.REMOVE_WAY))
      ) {
        switch (config.action) {
          case GameActionMode.BUILD:
          case GameActionMode.DESTROY:
          case GameActionMode.DESTROY_STONE:
          case GameActionMode.DESTROY_TREE:
            actionsMenuPriceCell = new ActionsMenuPriceCell(playerData, config, targetTile, ActionsMenu.onAction);
            break;
          default:
            actionsMenuPriceCell = new ActionsMenuCell(playerData, config, targetTile, ActionsMenu.onAction);
        }
        this.currentCells.push(actionsMenuPriceCell);
      }
    }
    if (!this.currentCells.length) {
      return;
    }
    this.assetsContainer.position.set(point.x, point.y);
    this.container.addChild(this.assetsContainer);
    this.cellSelectImg.position.set(point.x, point.y);
    this.container.addChild(this.cellSelectImg);
    const value = 200;
    let _ = ((1 - this.currentCells.length) * value) / 2 + point.x;
    if (_ < 100 - AppScene.centerX) {
      _ = 100 - AppScene.centerX;
    } else if (_ > AppScene.centerX - this.currentCells.length * value + 100) {
      _ = AppScene.centerX - this.currentCells.length * value + 100;
    }
    let value2 = point.y - 180;
    if (value2 < 125 - AppScene.centerY) {
      value2 = point.y + 180;
    }
    for (actionsMenuPriceCell of this.currentCells) {
      actionsMenuPriceCell.position.set(_, value2);
      _ += value;
      actionsMenuPriceCell.show();
      this.container.addChild(actionsMenuPriceCell);
    }
    this.assetsContainer.scale.set(0.5, 0.5);
    TweenLite.to(this.assetsContainer.scale, ActionsMenu.SHOW_ANIMATION_TIME, {
      x: 1,
      y: 1,
    });
  }
  static onAction(gameActionData) {
    ProcessManager.game.controlsManager.push(gameActionData).catch((error) => {
      Logger.warn("Actions menu on action error:", error);
    });
  }
  async removeCells() {
    if (this.currentCells.length) {
      TweenLite.killTweensOf(this.assetsContainer.scale);
      for (let currentCell of this.currentCells) {
        currentCell.parent.removeChild(currentCell);
        currentCell.destroy();
      }
      this.container.removeChild(this.assetsContainer);
      this.container.removeChild(this.cellSelectImg);
      this.currentCells = [];
    }
  }
  async show() {
    await super.show();
    ProcessManager.game.controlsManager.addListener(SceneEvent.SHOW_ACTIONS_MENU, this.showCells, this);
    ProcessManager.game.controlsManager.addListener(SceneEvent.HIDE_ACTIONS_MENU, this.removeCells, this);
  }
  async hide() {
    await super.hide();
    await this.removeCells();
    ProcessManager.game.controlsManager.removeListener(SceneEvent.SHOW_ACTIONS_MENU, this.showCells, this);
    ProcessManager.game.controlsManager.removeListener(SceneEvent.HIDE_ACTIONS_MENU, this.removeCells, this);
  }
  getDisplay() {
    return this.container;
  }
  static SHOW_ANIMATION_TIME = 0.1;
}
