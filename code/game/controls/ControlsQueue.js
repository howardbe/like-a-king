import { GameActionMode } from "../manage/GameActionMode.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { GameEvent } from "../events/GameEvent.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { GameActionData } from "../manage/GameActionData.js";
import { AppMode } from "../../main/AppMode.js";
import { PopupsManager } from "../../gui/popups/PopupsManager.js";
import { ConfirmPopup } from "../../gui/popups/templates/ConfirmPopup.js";
import { PopupMode } from "../../gui/popups/PopupMode.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
export class ControlsQueue {
  init(owner) {
    this.owner = owner;
    this.current = [];
  }
  add(e) {
    this.current.push(e);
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
          await ProcessManager.game
            .makeAction(ProcessManager.user.uid, GameActionMode.BUILD, {
              x: currentItem.position.x,
              y: currentItem.position.y,
              id: currentItem.structure.id,
            })
            .catch((error) => Logger.warn("Error run user action:", error));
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
          await ProcessManager.game
            .makeAction(ProcessManager.user.uid, currentItem.action, {
              id: currentItem.item.id,
            })
            .catch((error2) => Logger.warn("Error run user action:", error2));
          break;
        case GameActionMode.REMOVE_WAY:
          await ProcessManager.game
            .makeAction(ProcessManager.user.uid, GameActionMode.REMOVE_WAY, {
              id: currentItem.item.id,
            })
            .catch((error3) => Logger.warn("Error run user action:", error3));
          break;
        case GameActionMode.LEAVE_GAME:
          function a() {
            if (ProcessManager.instance.mode.equals(AppMode.GAME)) {
              ProcessManager.game
                .makeAction(ProcessManager.user.uid, GameActionMode.LEAVE_GAME, {
                  id: currentItem.item.id,
                })
                .catch((error4) => Logger.warn("Error run user action:", error4));
            }
          }
          PopupsManager.add(ConfirmPopup, PopupMode.QUEUE_PUSH, {
            confirmButton: Locale.getByKey(LocaleMap.OK),
            cancelButton: Locale.getByKey(LocaleMap.CANCEL),
            title: Locale.getByKey(LocaleMap.WARNING),
            message: Locale.getByKey(LocaleMap.LEAVE_GAME_MESSAGE),
            confirmCallback: a.bind(this),
          });
      }
    }
    this.current = [];
  }
  isCoinsEnough(price) {
    return (
      !!this.owner.isCoinsEnough(price) ||
      (ProcessManager.game.emit(
        GameEvent.MESSAGE,
        Locale.getByKey(LocaleMap.INGAME_COINS_NOT_ENOUGHT),
        Fonts.GAME_MESSAGE_GOLD,
        1,
      ),
      false)
    );
  }
  destroy() {
    delete this.owner;
    delete this.current;
  }
}
