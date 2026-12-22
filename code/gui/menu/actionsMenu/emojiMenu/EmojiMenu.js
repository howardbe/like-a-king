import { BaseMenu } from "../../BaseMenu.js";
import { EmojiMenuItem } from "./EmojiMenuItem.js";
import { Collections } from "../../../../collections/Collections.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { SceneEvent } from "../../../../game/events/SceneEvent.js";
import { GameActionMode } from "../../../../game/manage/GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class EmojiMenu extends BaseMenu {
  async make() {
    this.cells = [];
    let packItem;
    let emojiMenuItem;
    let player = ProcessManager.game.getPlayer(ProcessManager.user.uid);
    let pack = Collections.emoji.getPack(player.race);
    for (let itemKey in pack.items) {
      packItem = pack.getById(itemKey);
      emojiMenuItem = new EmojiMenuItem(this.container, packItem, this.apply.bind(this));
      this.cells.push(emojiMenuItem);
    }
    let value = (250 - this.cells.length * 250) / 2;
    for (let index = 0; index < this.cells.length; index++) {
      this.cells[index].getDisplay().x = index * 250 + value;
    }
  }
  apply(e) {
    ProcessManager.game.controlsManager.deselect().catch((error) => {
      Logger.warn("Apply emo error:", error);
    });
    ProcessManager.game
      .makeAction(ProcessManager.user.uid, GameActionMode.EMO, {
        id: this.selectedItem.id,
        emo: e.id,
        pack: e.pack,
      })
      .catch((error2) => Logger.warn("Error run user action:", error2));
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
  async show(e) {
    await super.show(e);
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
