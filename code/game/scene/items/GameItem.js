import { Object2D } from "../../../com/valsap/platform2D/objects/Object2D.js";
import { GameItemState } from "./GameItemState.js";
import { GameItemSkin } from "./GameItemSkin.js";
import { GameItemAI } from "../../manage/GameItemAI.js";
import { GameItemDirection } from "./GameItemDirection.js";
import { GameItemAssets } from "./assets/GameItemAssets.js";
import { GameItemAssetType } from "./assets/GameItemAssetType.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
export class GameItem extends Object2D {
  constructor(view, structure, scale = 1) {
    super(view);
    this.state = GameItemState.UNDEFINED;
    this.shiftX = 0;
    this.shiftY = 0;
    this.structure = structure;
    this.hp = structure.hp;
    this.progress = 100;
    this.skin = new GameItemSkin(this, scale);
    this.ai = new GameItemAI(this);
    this.ui = new GameItemAssets(this);
    this.abilities = {};
    if (this.structure.special) {
      for (let specialItem of this.structure.special) {
        this.abilities[specialItem.t] = specialItem;
      }
    }
  }
  async init(id) {
    this.id = id;
  }
  setStructure(structure) {
    this.structure = structure;
    this.skin.onChangeStructure().catch((error) => {
      Logger.warn("Swap structure error:", error);
    });
  }
  onProgress(progress) {
    if (this.progress != progress) {
      this.progress = progress;
      this.ui.refresh(GameItemAssetType.HP).catch((error) => {
        Logger.warn(error);
      });
    }
  }
  onDamage(e) {
    this.hp = this.hp < e ? 0 : this.hp - e;
    this.ui.refresh(GameItemAssetType.HP).catch((error) => {
      Logger.warn(error);
    });
  }
  onHeal(e) {
    this.hp = this.hp + e > this.structure.hp ? this.structure.hp : this.hp + e;
    this.ui.refresh(GameItemAssetType.HP).catch((error) => {
      Logger.warn(error);
    });
  }
  onTick(deltaMs, gameplayFrames, clientSession) {
    return this.ai.onTick(deltaMs, gameplayFrames, clientSession);
  }
  onAction(gameActionData) {
    return this.ai.setAction(gameActionData);
  }
  removeBehavior(e) {
    return this.ai.removeBehavior(e);
  }
  updateDirection(dx) {
    if (dx > 0) {
      return this.skin.setDirection(GameItemDirection.RIGHT);
    } else if (dx < 0) {
      return this.skin.setDirection(GameItemDirection.LEFT);
    } else {
      return undefined;
    }
  }
  setGuide(tile, layer, i = true) {
    super.setGuide(tile, layer);
    if (i) {
      this.x = tile.cartX;
      this.y = tile.cartY;
    }
  }
  checkGuide() {
    let e = Math.floor((this.x + this.view.cHalfSize) / this.view.cSize);
    let t = Math.floor((this.y + this.view.cHalfSize) / this.view.cSize);
    return (
      (e != this.guide.x || t != this.guide.y) && (this.setGuide(this.view.grid.getTile(e, t), this.layer, false), true)
    );
  }
  setCartPosition(cartX, cartY) {}
  activateItem() {
    return this.skin.activate();
  }
  deactivateItem() {
    if (this.skin) {
      return this.skin.deactivate();
    }
  }
  async setOwner(owner) {
    this.owner = owner;
    await this.skin.refreshOwner();
  }
  getOwnerUID() {
    return this.owner.uid;
  }
  async setState(state, t) {
    if (this.state.equals(state)) {
      return;
    }
    if (state.equals(GameItemState.DEATH)) {
      await this.ui.destroy();
    }
    let state2 = this.state;
    this.state = state;
    await this.skin.updateSkin(state2, t);
  }
  showAsset(type, t) {
    return this.ui.append(type, t);
  }
  removeAsset(ownerUID) {
    return this.ui.remove(ownerUID);
  }
  destroy() {
    this.destroyed = true;
    this.ai.destroy().catch((error) => {
      Logger.warn("Destroy item AI error:", error);
    });
    this.state = GameItemState.UNDEFINED;
    this.skin.destroy().catch((error2) => {
      Logger.warn("Destroy skin error:", error2);
    });
    this.ui.destroy().catch((error3) => {
      Logger.warn("Destroy ui error:", error3);
    });
    super.destroy();
  }
  getAbility(id) {
    return this.abilities[id];
  }
  changeAbility(e, t) {
    if (t) {
      this.abilities[e] = t;
    } else {
      delete this.abilities[e];
    }
  }
  isDynamic() {
    return this.structure.cardType.equals(CardType.UNIT) || this.structure.cardType.equals(CardType.BULLET);
  }
  getColor() {
    return this.owner.color;
  }
  get top() {
    return this.y - this.structure.height;
  }
  get center() {
    return this.y - this.structure.height / 2;
  }
  isBuild() {
    return !this.structure.moveSpeed;
  }
}
