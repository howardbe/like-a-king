import { View } from "../../com/valsap/platform2D/View.js";
import { SceneBackground } from "./SceneBackground.js";
import { AppScene } from "../../main/scene/AppScene.js";
import { PlacesManager } from "./place/PlacesManager.js";
import { SceneCamera } from "./SceneCamera.js";
import { SceneStack } from "./SceneStack.js";
import { SceneConfig } from "./SceneConfig.js";
import { GameItem } from "./items/GameItem.js";
import { DecorItem } from "./items/DecorItem.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { UnitItem } from "./items/UnitItem.js";
import { TowerItem } from "./items/TowerItem.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { CastleItem } from "./items/CastleItem.js";
import { BarracksItem } from "./items/BarracksItem.js";
import { BulletGameItem } from "./items/BulletGameItem.js";
import { MineItem } from "./items/MineItem.js";
import { GameItemState } from "./items/GameItemState.js";
const Container = PIXI.Container;
export class Scene extends View {
  constructor() {
    super(new Container(), AppScene.instance.gameContainer);
    this.autoStackInc = 0;
    this.background = new SceneBackground(AppScene.instance.backContainer);
    this.placesManager = new PlacesManager();
    this.camera = new SceneCamera(AppScene.instance.gameContainer);
    this.stack = new SceneStack();
  }
  init(structure, container) {
    this.structure = structure;
    this.background.init(structure);
    this.create(structure.dimension.x, structure.dimension.y, SceneConfig.CELL_SIZE);
    this.stack.init(container);
    this.placesManager.init(this, container);
  }
  async createItem(card, t, i, owner, container) {
    let castleItem;
    let sceneItemsLayer;
    let o = !container;
    if (!container) {
      this.autoStackInc++;
      container = "l" + this.autoStackInc;
    }
    let tile = this.grid.getTile(t, i);
    switch (card.cardType) {
      case CardType.CASTLE:
        castleItem = new CastleItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
        owner.castle = container;
        break;
      case CardType.DECOR:
        castleItem = new DecorItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
        break;
      case CardType.MINE:
        castleItem = new MineItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
        break;
      case CardType.UNIT:
        castleItem = new UnitItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
        break;
      case CardType.TOWER:
        castleItem = new TowerItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
        break;
      case CardType.RANGE:
      case CardType.MELEE:
        castleItem = new BarracksItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
        break;
      case CardType.BULLET:
        castleItem = new BulletGameItem(this, card);
        sceneItemsLayer = SceneConfig.BULLETS_LAYER;
        break;
      default:
        castleItem = new GameItem(this, card);
    }
    await this.addObject(castleItem, tile, sceneItemsLayer);
    await castleItem.skin.createSkin();
    await castleItem.setOwner(owner);
    await castleItem.init(container);
    await this.stack.addItem(owner.uid, castleItem, container);
    if (!castleItem.isDynamic()) {
      if (!o) {
        await this.placesManager.updateByUser(owner.uid, this.getUserItems(castleItem.getOwnerUID()));
      }
      if (castleItem.structure.cardType.equals(CardType.CASTLE)) {
        this.placesManager.createUnderCastle(castleItem, tile);
      }
    }
    return castleItem;
  }
  async destroyItem(item, item2) {
    if (item.isDynamic()) {
      this.stack.removeItem(item.getOwnerUID(), item);
      await super.removeObject(item);
    } else if (item2 || item.state.equals(GameItemState.DEATH)) {
      if (item.structure.cardType.equals(CardType.CASTLE)) {
        this.placesManager.removeUnderCastle(item.getOwnerUID());
      }
      this.stack.removeItem(item.getOwnerUID(), item);
      await this.placesManager.updateByUser(item.getOwnerUID(), this.getUserItems(item.getOwnerUID()));
      if (item2) {
        await super.removeObject(item);
      }
    } else {
      await super.removeObject(item);
    }
  }
  async swapOwnerByItem(e, playerKey) {
    this.stack.swapOwnerByItem(e, playerKey);
    await e.setOwner(ProcessManager.game.getPlayer(playerKey));
  }
  destroy() {
    this.stack.destroy();
    this.background.clear();
    this.placesManager.destroy();
    this.camera.destroy();
    delete this.structure;
    super.destroy();
  }
  getUserItems(ownerUID) {
    return this.stack.getUserItems(ownerUID);
  }
  getUserItemByPosition(uid, t) {
    return this.stack.getUserItemByPosition(uid, t);
  }
  getOpponentItemByPosition(owner, t) {
    return this.stack.getOpponentItemByPosition(owner, t);
  }
  getOpponentItems(uid) {
    return this.stack.getOpponentItems(uid);
  }
  getUserItemsByType(uid, castle) {
    return this.stack.getUserItemsByType(uid, castle);
  }
  isBuildAvailableOnPoint(uid, t) {
    return !this.stack.getItemByPosition(t) && this.placesManager.isBuildAvailableOnPoint(uid, t);
  }
  getIsWayManagePossible(playerKey, t) {
    return this.stack.getIsWayManagePossible(playerKey, t);
  }
  getItemById(from) {
    return this.stack.getItemById(from);
  }
  getItemByPosition(e) {
    return this.stack.getItemByPosition(e);
  }
  async getOwnerByTile(e) {
    return this.placesManager.getOwner(e);
  }
  getStack() {
    return this.stack.current;
  }
  getOpponentItemsByType(type, t) {
    return this.stack.getOpponentItemsByType(type, t);
  }
}
