import { GameItem } from "./GameItem.js";
export class DecorItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.9);
  }
  swapStructure(race) {
    let structure = this.structure.getByRace(race);
    if (structure) {
      this.structure = structure;
    }
    this.skin.onSwapStructure();
  }
}
