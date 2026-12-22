import { CardBase } from "./CardBase.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class LootCard extends CardBase {
  async createShirt(unnamed) {
    this.shirt = new Sprite(Texture.fromImage(unnamed));
    this.addChild(this.shirt);
    this.showBack();
  }
  showFace() {
    this.shirt.visible = false;
    this.container.visible = true;
  }
  showBack() {
    this.shirt.visible = true;
    this.container.visible = false;
  }
}
