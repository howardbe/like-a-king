import { BaseMenu } from "../BaseMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SceneEvent } from "../../../../../code/game/events/SceneEvent.js";
import { ActionsMenuCell } from "./ActionsMenuCell.js";
import { ActionsMenuPriceCell } from "./ActionsMenuPriceCell.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { LocationMode } from "../../../collections/world/locations/LocationMode.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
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
    await this.removeCells();
    let actionsMenuPriceCell;
    let unnamed = 0;
    let point = ProcessManager.game.scene.container.toGlobal(new Point(targetTile.cartX, targetTile.cartY));
    point = this.container.toLocal(point);
    let config;
    for (let index = 0; index < list.length; index++) {
      config = list[index];
      if (
        ProcessManager.game.scene.structure.mode.equals(LocationMode.TUTORIAL1) &&
        (config.structure.cardType.equals(CardType.TOWER) ||
          config.structure.cardType.equals(CardType.RANGE) ||
          config.action.equals(GameActionMode.REMOVE_WAY))
      ) {
        continue;
      }
      if (await config.getPrice()) {
        actionsMenuPriceCell = new ActionsMenuPriceCell(playerData, config, targetTile, ActionsMenu.onAction);
      } else {
        actionsMenuPriceCell = new ActionsMenuCell(playerData, config, targetTile, ActionsMenu.onAction);
      }
      unnamed = await this.getPositionForCell(point, unnamed);
      if (unnamed == -1) {
        Logger.warn("Actions menu cell position is not founded");
        return;
      }
      actionsMenuPriceCell.position.set(ActionsMenu.PTS[unnamed].x, ActionsMenu.PTS[unnamed].y);
      this.currentCells.push(actionsMenuPriceCell);
      this.assetsContainer.addChild(actionsMenuPriceCell);
      unnamed++;
    }
    if (!this.currentCells.length) {
      return;
    }
    this.cellSelectImg.position.set(point.x, point.y);
    this.container.addChild(this.cellSelectImg);
    this.assetsContainer.position.set(point.x, point.y);
    this.container.addChild(this.assetsContainer);
    this.assetsContainer.scale.set(0.5, 0.5);
    TweenLite.to(this.assetsContainer.scale, ActionsMenu.SHOW_ANIMATION_TIME, {
      x: 1,
      y: 1,
    });
  }
  async getPositionForCell(point, unnamed) {
    if (unnamed >= ActionsMenu.PTS.length) {
      return -1;
    }
    let pt2 = ActionsMenu.PTS[unnamed];
    if (
      point.x + pt2.x > GlobalScene.centerX - ActionsMenu.PTS_SHIFTS ||
      point.x + pt2.x < ActionsMenu.PTS_SHIFTS - GlobalScene.centerX ||
      point.y + pt2.y > GlobalScene.centerY - ActionsMenu.PTS_SHIFTS ||
      point.y + pt2.y < ActionsMenu.PTS_SHIFTS - GlobalScene.centerY
    ) {
      return await this.getPositionForCell(point, unnamed + 1);
    } else {
      return unnamed;
    }
  }
  static onAction(gameActionData) {
    ProcessManager.game.controlsManager.push(gameActionData).catch((error) => {
      Logger.warn("Actions menu on action error:", error);
    });
  }
  async removeCells() {
    if (!this.currentCells.length) {
      return;
    }
    TweenLite.killTweensOf(this.assetsContainer.scale);
    for (let currentCell of this.currentCells) {
      this.assetsContainer.removeChild(currentCell);
      currentCell.destroy();
    }
    this.container.removeChild(this.assetsContainer);
    this.container.removeChild(this.cellSelectImg);
    this.currentCells = [];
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
  static PTS_SHIFTS = 50;
  static PTS = [
    new Point(140, 0),
    new Point(0, -140),
    new Point(-140, 0),
    new Point(0, 140),
    new Point(280, 0),
    new Point(-280, 0),
    new Point(100, -140),
    new Point(-100, -140),
    new Point(100, 140),
    new Point(-100, 140),
  ];
}
