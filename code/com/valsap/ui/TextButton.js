import { Button } from "./Button.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
const BitmapText = PIXI.extras.BitmapText;
export class TextButton extends Button {
  constructor(upSkin, t, i, isTween) {
    super(upSkin, t, isTween);
    this.style = i || Fonts.BUTTON;
  }
  set label(label) {
    if (!this.textField) {
      this.createField();
    }
    this.textField.text = label;
  }
  get label() {
    return this.textField.text;
  }
  createField() {
    this.textField = new BitmapText("", this.style);
    this.textField.anchor = 0.5;
    this.textField.y = -5;
    this.view.addChild(this.textField);
  }
}
