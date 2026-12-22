import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { DestroyBehavior } from "./DestroyBehavior.js";
export class DestroyStoneBehavior extends DestroyBehavior {
  constructor(item, data, time) {
    super(item, data, time);
  }
  showDestroyer() {
    return this.item.showAsset(GameItemAssetType.STONE_DESTROYER);
  }
}
