import { BaseMenu } from "../BaseMenu.js";
import { EmojiMenuItem } from "./EmojiMenuItem.js";
import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SceneEvent } from "../../../../../code/game/events/SceneEvent.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { MainConnection } from "../../../connect/MainConnection.js";
export class EmojiMenu extends BaseMenu {
  async make() {
    this.cells = [];
    let player = ProcessManager.game.getPlayer(ProcessManager.user.uid);
    let pack = Collections.emoji.getPack(player.race);
    let packItem;
    let emojiMenuItem;
    const value = 250;
    for (let itemKey in pack.items) {
      packItem = pack.getById(itemKey);
      emojiMenuItem = new EmojiMenuItem(this.container, packItem, this.apply.bind(this));
      this.cells.push(emojiMenuItem);
    }
    let value2 = (value - value * this.cells.length) / 2;
    for (let index = 0; index < this.cells.length; index++) {
      this.cells[index].getDisplay().x = index * value + value2;
    }
  }
  apply(unnamed) {
    ProcessManager.game.controlsManager.deselect().catch((error) => {
      Logger.warn("Apply emo error:", error);
    });
    MainConnection.instance.send(ActionMode.INGAME, {
      mode: GameActionMode.EMO.key,
      id: this.selectedItem.id,
      emo: unnamed.id,
      pack: unnamed.pack,
      gid: ProcessManager.game.id,
    });
  }
  clear() {
    if (this.cells) {
      for (let cell of this.cells) {
        cell.destroy();
      }
      delete this.cells;
    }
  }
  async showCells(selectedItem) {
    this.selectedItem = selectedItem;
    for (let cell of this.cells) {
      await cell.show();
    }
  }
  async hideCells() {
    for (let cell of this.cells) {
      await cell.hide();
    }
  }
  async show(unnamed) {
    await super.show(unnamed);
    this.make().catch((error) => {
      Logger.warn("Make emo menu error:", error);
    });
    ProcessManager.game.controlsManager.addListener(SceneEvent.CASTLE_ACTIVATED, this.showCells, this);
    ProcessManager.game.controlsManager.addListener(SceneEvent.HIDE_ACTIONS_MENU, this.hideCells, this);
  }
  async hide() {
    await super.hide();
    this.clear();
    ProcessManager.game.controlsManager.removeListener(SceneEvent.CASTLE_ACTIVATED, this.showCells, this);
    ProcessManager.game.controlsManager.removeListener(SceneEvent.HIDE_ACTIONS_MENU, this.hideCells, this);
  }
}
