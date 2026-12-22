import { GameActionMode } from "../manage/GameActionMode.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { GameEvent } from "../../../../code/game/events/GameEvent.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { GameActionData } from "../manage/GameActionData.js";
import { ActionMode } from "../../connect/ActionMode.js";
import { GameMode } from "../../main/GameMode.js";
import { PopupsManager } from "../../gui/popups/PopupsManager.js";
import { ConfirmPopup } from "../../gui/popups/templates/ConfirmPopup.js";
import { PopupMode } from "../../../../code/gui/popups/PopupMode.js";
import { MainConnection } from "../../connect/MainConnection.js";
export class ControlsQueue {
  init(owner) {
    this.owner = owner;
    this.current = [];
  }
  add(unnamed) {
    this.current.push(unnamed);
  }
  async run() {
    let price;
    for (let currentItem of this.current) {
      switch (currentItem.action) {
        case GameActionMode.BUILD:
          price = await currentItem.getPrice();
          if (!this.isCoinsEnough(price)) {
            break;
          }
          this.owner.spendCoins(price);
          await ProcessManager.game.onAction(
            new GameActionData(this.owner.uid, GameActionMode.CREATE, {
              uid: this.owner.uid,
              x: currentItem.position.x,
              y: currentItem.position.y,
              id: currentItem.structure.id,
              price: price,
            }),
          );
          MainConnection.instance.send(ActionMode.INGAME, {
            mode: GameActionMode.BUILD.key,
            x: currentItem.position.x,
            y: currentItem.position.y,
            id: currentItem.structure.id,
            gid: ProcessManager.game.id,
          });
          break;
        case GameActionMode.DESTROY_TREE:
        case GameActionMode.DESTROY_STONE:
        case GameActionMode.DESTROY:
          if (!this.isCoinsEnough(currentItem.structure.destroyPrice)) {
            break;
          }
          if (currentItem.structure.destroyPrice > 0) {
            this.owner.spendCoins(currentItem.structure.destroyPrice);
          }
          await ProcessManager.game.onAction(
            new GameActionData(this.owner.uid, GameActionMode.WAIT, {
              uid: this.owner.uid,
              id: currentItem.item.id,
            }),
          );
          MainConnection.instance.send(ActionMode.INGAME, {
            mode: currentItem.action.key,
            id: currentItem.item.id,
            gid: ProcessManager.game.id,
          });
          break;
        case GameActionMode.REMOVE_WAY:
          await ProcessManager.game.onAction(
            new GameActionData(this.owner.uid, GameActionMode.WAIT, {
              uid: this.owner.uid,
              id: currentItem.item.id,
            }),
          );
          MainConnection.instance.send(ActionMode.INGAME, {
            mode: GameActionMode.REMOVE_WAY.key,
            id: currentItem.item.id,
            gid: ProcessManager.game.id,
          });
          break;
        case GameActionMode.LEAVE_GAME:
          function unnamed() {
            if (ProcessManager.instance.gameMode.equals(GameMode.GAME)) {
              MainConnection.instance.send(ActionMode.INGAME, {
                mode: GameActionMode.LEAVE_GAME.key,
                gid: ProcessManager.game.id,
                id: currentItem.item.id,
              });
            }
          }
          PopupsManager.addPopup(ConfirmPopup, PopupMode.QUEUE_PUSH, {
            confirmButton: Locale.getByKey(LocaleMap.OK),
            cancelButton: Locale.getByKey(LocaleMap.CANCEL),
            title: Locale.getByKey(LocaleMap.WARNING),
            message: Locale.getByKey(LocaleMap.LEAVE_GAME_MESSAGE),
            confirmCallback: unnamed.bind(this),
          });
          break;
      }
    }
    this.current = [];
  }
  isCoinsEnough(unnamed) {
    if (!this.owner.isCoinsEnough(unnamed)) {
      ProcessManager.game.emit(
        GameEvent.MESSAGE,
        Locale.getByKey(LocaleMap.INGAME_COINS_NOT_ENOUGHT),
        Fonts.GAME_MESSAGE_GOLD,
        1,
      );
      return false;
    }
    return true;
  }
  destroy() {
    delete this.owner;
    delete this.current;
  }
}
