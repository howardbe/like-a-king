import { CheckBox } from "./CheckBox.js";
import { UIComEvent } from "./UIComEvent.js";
export class RadioButton extends CheckBox {
  setRadioGroup(radioGroup) {
    this.radioGroup = radioGroup;
  }
  async onTap() {
    if (this.radioGroup) {
      this.radioGroup.setCheck(this);
    }
    this.emit(UIComEvent.TAP, this);
  }
}
