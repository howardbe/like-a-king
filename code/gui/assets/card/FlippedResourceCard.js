import { ResourceCardBase } from "./ResourceCardBase.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class FlippedResourceCard extends ResourceCardBase {
  async createShirt() {
    this.shirt = new Sprite(Texture.fromImage("cardShirtUnknown.png"));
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
