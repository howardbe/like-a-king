import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { RadioButton } from "../../../../../../../code/com/valsap/ui/RadioButton.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ChatNavigationRadioCell extends PaneCell {
  constructor(type) {
    super(1, 2);
    this.type = type;
    this.btn = new RadioButton(
      new Sprite(Texture.fromImage("chatMenuNavigationUserSelected.png")),
      new Sprite(Texture.fromImage("chatMenuNavigationUserBase.png")),
      undefined,
      undefined,
      false,
    );
    this.btn.attachSound("snd_clickBase");
    this.btn.setData(this);
    this.addChild(this.btn.view);
  }
  changeState() {}
  async activate() {
    this.changeState();
    this.btn.addListener(UIComEvent.CHANGE, this.changeState, this);
    return super.activate();
  }
  async deactivate() {
    this.btn.removeListener(UIComEvent.CHANGE, this.changeState, this);
    return super.deactivate();
  }
}
export class ChatNavigationCellType {
  static HEADER = "header";
  static CLAN = "clan";
  static MAIN = "main";
  static SUB_CELL = "sub";
}
