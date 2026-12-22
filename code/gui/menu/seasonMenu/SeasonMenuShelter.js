import { AppScene } from "../../../main/scene/AppScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SeasonMenuCell } from "./SeasonMenuCell.js";
import { SeasonMenu } from "./SeasonMenu.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
export class SeasonMenuShelter extends Container {
  constructor() {
    super();
    this.shelter = Sprite.fromImage("shelter.png");
    this.shelter.height = AppScene.fsHeight;
    this.shelter.alpha = 0.6;
    this.shelter.interactive = false;
    this.addChild(this.shelter);
    let e = Sprite.fromImage("seasonsMenu_progressAsset_1.png");
    e.height = AppScene.fsHeight;
    e.anchor.set(0.5, 0);
    e.interactive = false;
    this.addChild(e);
  }
  changeState() {
    if (ProcessManager.user.season.structure.totalPoints <= ProcessManager.user.season.points) {
      this.hide();
    } else {
      let e = 0;
      for (let cell of ProcessManager.user.season.structure.cells) {
        if (cell.to > ProcessManager.user.season.points) {
          e = cell.id;
          break;
        }
      }
      this.x = (e + 1) * SeasonMenuCell.SIZES.x + SeasonMenu.PAGE_OFFSET;
      this.shelter.width = SeasonMenuCell.SIZES.x * ProcessManager.user.season.structure.cells.length - e + 3000;
      this.visible = true;
    }
  }
  show() {
    ProcessManager.user.addListener(UserEvent.SEASON_POINTS, this.changeState, this);
    this.changeState();
  }
  hide() {
    this.visible = false;
    ProcessManager.user.removeListener(UserEvent.SEASON_POINTS, this.changeState, this);
  }
}
