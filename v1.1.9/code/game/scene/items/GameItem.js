import { Object2D } from "../../../../../code/com/valsap/platform2D/objects/Object2D.js";
import { GameItemState } from "./GameItemState.js";
import { GameItemSkin } from "./GameItemSkin.js";
import { GameItemAI } from "../../manage/GameItemAI.js";
import { GameItemDirection } from "../../../../../code/game/scene/items/GameItemDirection.js";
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
    this.progress = 1;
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
  onProgress(progress) {
    if (this.progress == progress) {
      return;
    }
    this.progress = progress;
    this.ui.refresh(GameItemAssetType.HP).catch((error) => {
      Logger.warn(error);
    });
  }
  onDamage(unnamed) {
    this.hp = this.hp < unnamed ? 0 : this.hp - unnamed;
    this.ui.refresh(GameItemAssetType.HP).catch((error) => {
      Logger.warn(error);
    });
  }
  onTick(deltaMs, gameplayFrames) {
    return this.ai.onTick(deltaMs, gameplayFrames);
  }
  onAction(gameActionData) {
    return this.ai.setAction(gameActionData);
  }
  removeBehavior(unnamed) {
    return this.ai.removeBehavior(unnamed);
  }
  updateDirection(unnamed) {
    if (unnamed > 0) {
      return this.skin.setDirection(GameItemDirection.RIGHT);
    } else if (unnamed < 0) {
      return this.skin.setDirection(GameItemDirection.LEFT);
    }
  }
  setGuide(guide, layer, unnamed = true) {
    super.setGuide(guide, layer);
    if (unnamed) {
      this.x = guide.cartX;
      this.y = guide.cartY;
    }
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
  async setState(state) {
    if (this.state.equals(state)) {
      return;
    }
    if (state.equals(GameItemState.DEATH)) {
      await this.ui.destroy();
    }
    this.state = state;
    await this.skin.updateSkin();
  }
  showAsset(type) {
    return this.ui.append(type);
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
  getAbility(unnamed) {
    return this.abilities[unnamed];
  }
  changeAbility(unnamed, unnamed2) {
    if (unnamed2) {
      this.abilities[unnamed] = unnamed2;
    } else {
      delete this.abilities[unnamed];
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
}
