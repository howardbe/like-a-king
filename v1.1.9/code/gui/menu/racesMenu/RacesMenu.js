import { BaseMenu } from "../BaseMenu.js";
import { Collections } from "../../../collections/Collections.js";
import { RacesMenuCell } from "./RacesMenuCell.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
export class RacesMenu extends BaseMenu {
  async init() {
    await super.init();
    this.cells = [];
    let race;
    let racesMenuCell;
    for (let allItemKey in Collections.races.getAll()) {
      race = Collections.races.getById(allItemKey);
      if (race.isNeutral()) {
        continue;
      }
      racesMenuCell = new RacesMenuCell();
      await racesMenuCell.init(race);
      this.container.addChild(racesMenuCell);
      this.cells.push(racesMenuCell);
    }
  }
  async show() {
    await super.show(GlobalScene.centerMenuContainer);
    for (let index = 0; index < this.cells.length; index++) {
      let cell = this.cells[index];
      cell.position.set(
        index * RacesMenu.CELL_WIDTH - (this.cells.length * RacesMenu.CELL_WIDTH) / 2 + RacesMenu.CELL_WIDTH / 2,
        -GlobalScene.centerY + 67,
      );
      await cell.show();
    }
    SoundManager.playSound(["snd_castleFlag"], SoundMode.SOUND, false);
  }
  async hide() {
    await super.hide();
    for (let cell of this.cells) {
      await cell.hide();
    }
  }
  static CELL_WIDTH = 320;
}
