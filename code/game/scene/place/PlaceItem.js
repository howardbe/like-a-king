import { PlaceItemSkin } from "./PlaceItemSkin.js";
import { Object2D } from "../../../com/valsap/platform2D/objects/Object2D.js";
export class PlaceItem extends Object2D {
  constructor(structure, view, color) {
    super(view);
    this.interactive = false;
    this.skin = new PlaceItemSkin(this, structure, color);
  }
  setGuide(guide, layer) {
    super.setGuide(guide, layer);
    this.skin.initCell();
  }
  refreshGraph(e) {
    this.skin.refreshGraph(e);
  }
  destroy() {
    this.skin.destroy();
    delete this.skin;
    super.destroy();
  }
}
