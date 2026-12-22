import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { DestroyBehavior } from "./DestroyBehavior.js";
export class DestroyTreeBehavior extends DestroyBehavior {
  showDestroyer() {
    return this.item.showAsset(GameItemAssetType.TREE_DESTROYER);
  }
}
