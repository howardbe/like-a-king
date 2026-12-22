import { GameItem } from "./GameItem.js";
export class BulletGameItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.6);
  }
}
