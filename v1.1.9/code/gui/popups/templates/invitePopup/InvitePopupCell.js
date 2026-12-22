import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Waiter } from "../../../../../../code/gui/assets/Waiter.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class InvitePopupCell extends Container {
  constructor(quest) {
    super();
    this.quest = quest;
    let sprite = new Sprite(Texture.fromImage("blackPopupHBorder.png"));
    sprite.x = -sprite.width / 2;
    this.addChild(sprite);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane.width = 250;
    nineSlicePlane.height = 100;
    this.button = new TextButton(nineSlicePlane, null, Fonts.INVITE_POPUP_INVITE_BTN);
    this.button.attachSound("snd_clickBase");
    this.button.view.position.set(sprite.width / 2 - this.button.view.width / 2 - 5, InvitePopupCell.HEIGHT / 2);
    this.addChild(this.button.view);
    this.waiter = new Waiter(this);
    this.waiter.scale.set(0.6);
    this.waiter.position = this.button.view.position;
    this.doneIcon = new Sprite(Texture.fromImage("questDoneIcon.png"));
    this.doneIcon.anchor.set(0.5);
    this.doneIcon.position = this.button.view.position;
    this.addChild(this.doneIcon);
    this.titleField = new BitmapText("", Fonts.INVITE_POPUP_CELL_MESSAGE);
    this.titleField.maxWidth = 600;
    this.titleField.position.set(-sprite.width / 2 + 20, 5);
    this.addChild(this.titleField);
    this.descField = new BitmapText("", Fonts.INVITE_POPUP_CELL_DESC);
    this.descField.maxWidth = 600;
    this.descField.position.set(this.titleField.x, this.titleField.y + this.titleField.textHeight + 5);
    this.addChild(this.descField);
    sprite = new Sprite(Texture.fromImage("blackPopupHBorder.png"));
    sprite.position.set(-sprite.width / 2, InvitePopupCell.HEIGHT);
    this.addChild(sprite);
  }
  actualize(unnamed) {}
  action() {}
  activate() {
    this.button.addListener(UIComEvent.TAP, this.action, this);
  }
  deactivate() {
    this.button.removeListener(UIComEvent.TAP, this.action, this);
  }
  setIsDone(isDone) {
    this.doneIcon.visible = isDone;
    this.isDone = isDone;
  }
  static HEIGHT = 120;
}
