import { View } from "../../../../code/com/valsap/platform2D/View.js";
import { SceneBackground } from "./SceneBackground.js";
import { GlobalScene } from "../../main/scene/GlobalScene.js";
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
import { BulletGameItem } from "../../../../code/game/scene/items/BulletGameItem.js";
import { MineItem } from "./items/MineItem.js";
import { GameItemState } from "./items/GameItemState.js";
const Container = PIXI.Container;
export class Scene extends View {
  constructor() {
    super(new Container(), GlobalScene.instance.gameContainer);
    this.background = new SceneBackground(GlobalScene.instance.backContainer);
    this.placesManager = new PlacesManager();
    this.camera = new SceneCamera(GlobalScene.instance.gameContainer);
    this.stack = new SceneStack();
  }
  init(structure, unnamed) {
    this.structure = structure;
    this.background.init(structure);
    this.create(structure.dimension.x, structure.dimension.y, SceneConfig.CELL_SIZE);
    this.stack.init(unnamed);
    this.placesManager.init(this, unnamed);
  }
  async createItem(card, unnamed, unnamed2, owner, lvl) {
    let castleItem;
    let sceneItemsLayer;
    let tile = this.grid.getTile(unnamed, unnamed2);
    switch (card.cardType) {
      case CardType.CASTLE:
        castleItem = new CastleItem(this, card);
        sceneItemsLayer = SceneConfig.SCENE_ITEMS_LAYER;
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
        break;
    }
    await this.addObject(castleItem, tile, sceneItemsLayer);
    await castleItem.skin.createSkin();
    await castleItem.setOwner(owner);
    await castleItem.init(lvl);
    await this.stack.addItem(owner.uid, castleItem, lvl);
    if (!castleItem.isDynamic()) {
      this.placesManager.updateByUser(owner.uid, this.getUserItems(castleItem.getOwnerUID()));
      if (castleItem.structure.cardType.equals(CardType.CASTLE)) {
        this.placesManager.createUnderCastle(castleItem, tile);
      }
    }
    return castleItem;
  }
  destroyItem(item, item2) {
    if (!item.isDynamic()) {
      if (item2 || item.state.equals(GameItemState.DEATH)) {
        if (item.structure.cardType.equals(CardType.CASTLE)) {
          this.placesManager.removeUnderCastle(item.getOwnerUID());
        }
        this.stack.removeItem(item.getOwnerUID(), item);
        this.placesManager.updateByUser(item.getOwnerUID(), this.getUserItems(item.getOwnerUID()));
        if (item2) {
          super.removeObject(item);
        }
      } else {
        super.removeObject(item);
      }
    } else {
      this.stack.removeItem(item.getOwnerUID(), item);
      super.removeObject(item);
    }
  }
  async swapOwnerByItem(unnamed, uid) {
    this.stack.swapOwnerByItem(unnamed, uid);
    await unnamed.setOwner(ProcessManager.game.getPlayer(uid));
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
  getUserItemByPosition(unnamed, unnamed2) {
    return this.stack.getUserItemByPosition(unnamed, unnamed2);
  }
  getOpponentItemByPosition(owner, manageWayItem) {
    return this.stack.getOpponentItemByPosition(owner, manageWayItem);
  }
  getOpponentItems(uid) {
    return this.stack.getOpponentItems(uid);
  }
  getUserItemsByType(uid, unnamed) {
    return this.stack.getUserItemsByType(uid, unnamed);
  }
  isBuildAvailableOnPoint(uid, unnamed) {
    return !this.stack.getItemByPosition(unnamed) && this.placesManager.isBuildAvailableOnPoint(uid, unnamed);
  }
  getIsWayManagePossible(owner, unnamed) {
    return this.stack.getIsWayManagePossible(owner, unnamed);
  }
  getItemById(id) {
    return this.stack.getItemById(id);
  }
  getStack() {
    return this.stack.current;
  }
}
