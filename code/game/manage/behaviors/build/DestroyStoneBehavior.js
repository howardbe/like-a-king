import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { DestroyBehavior } from "./DestroyBehavior.js";
export class DestroyStoneBehavior extends DestroyBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
  }
  showDestroyer() {
    return this.item.showAsset(GameItemAssetType.STONE_DESTROYER);
  }
}
