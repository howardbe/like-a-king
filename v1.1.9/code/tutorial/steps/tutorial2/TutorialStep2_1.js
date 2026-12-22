import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
const Point = PIXI.Point;
export class TutorialStep2_1 extends TutorialStep {
  constructor(data) {
    super(data);
    this.cursor = new TutorialCursor(this.container);
    this.btn = this.data.btn;
  }
  async show() {
    await super.show(false);
    this.selectObject(this.btn.view);
    let point = this.btn.view.toGlobal(new Point());
    point = this.container.toLocal(point);
    point.y -= 100;
    this.cursor.showClickTop(point);
    this.btn.addListener(UIComEvent.TAP, this.hide, this);
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.btn.removeListener(UIComEvent.TAP, this.hide, this);
  }
  async hideComplete() {
    await super.hideComplete();
    this.cursor.destroy();
  }
}
