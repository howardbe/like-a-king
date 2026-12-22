import { Fonts } from "../../collections/fonts/Fonts.js";
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
export class PopupTitle extends Container {
  constructor(e) {
    super();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("popupHeader.png"), 105, 1, 105, 1);
    nineSlicePlane.width = e;
    nineSlicePlane.position.set(-nineSlicePlane.width / 2, -nineSlicePlane.height / 2);
    this.addChild(nineSlicePlane);
    this.titleBack = new NineSlicePlane(Texture.fromImage("popupTitleBack.png"), 34, 1, 34, 1);
    this.titleBack.y = -80;
    this.addChild(this.titleBack);
    this.titleField = new BitmapText("", Fonts.POPUP_TITLE);
    this.titleField.anchor = 0.5;
    this.titleField.y = -20;
    this.addChild(this.titleField);
  }
  setTitle(title) {
    this.titleField.text = title;
    this.titleBack.width = this.titleField.textWidth + 160;
    this.titleBack.x = -this.titleBack.width / 2;
  }
}
