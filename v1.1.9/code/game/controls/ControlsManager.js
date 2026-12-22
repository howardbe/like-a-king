import { ControlsData } from "../../../../code/game/controls/ControlsData.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { SceneEvent } from "../../../../code/game/events/SceneEvent.js";
import { GameActionMode } from "../manage/GameActionMode.js";
import { Collections } from "../../collections/Collections.js";
import { Platform2DEvent } from "../../../../code/com/valsap/platform2D/events/Platform2DEvent.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { ControlsQueue } from "./ControlsQueue.js";
import { GameEvent } from "../../../../code/game/events/GameEvent.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class ControlsManager extends EventEmitter {
  constructor() {
    super();
    this.queue = new ControlsQueue();
  }
  init(view, owner) {
    this.view = view;
    this.owner = owner;
    this.deck = owner.deck;
    this.queue.init(owner);
  }
  async select(position) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner.uid, position);
    if (this.position) {
      if (this.position.equals(position)) {
        await this.deselect();
        return;
      }
      await this.deselect();
    }
    if (userItem) {
      this.selectedItem = userItem;
      await this.selectedItem.activateItem();
      ProcessManager.game.waysManager.animateWay(this.owner.uid, userItem.guide.key, true).catch((error) => {
        Logger.warn("Animate way error:", error);
      });
      if (this.selectedItem.structure.cardType.equals(CardType.CASTLE)) {
        this.emit(SceneEvent.CASTLE_ACTIVATED, this.selectedItem);
      }
    }
    await this.showActions(position);
  }
  async deselect() {
    if (this.selectedItem) {
      ProcessManager.game.waysManager.animateWay(this.owner.uid, this.selectedItem.guide.key, false).catch((error) => {
        Logger.warn("Animate way error:", error);
      });
      this.selectedItem.deactivateItem().catch((error2) => {
        Logger.warn("Deactivate item error:", error2);
      });
      delete this.selectedItem;
    }
    delete this.position;
    delete this.currentKey;
    await this.hideActions();
  }
  async showActions(position) {
    let actions = await this.getActionsByPosition(position);
    let key = position.key;
    for (let action of actions) {
      key += action.action.key;
    }
    if (key == this.currentKey) {
      return;
    }
    this.position = position;
    this.currentKey = key;
    if (!actions.length) {
      await this.deselect();
      return;
    }
    this.emit(SceneEvent.SHOW_ACTIONS_MENU, this.owner, actions, this.position);
    ProcessManager.game.addListener(SceneEvent.REFRESH_SCENE, this.refreshByPosition, this);
    ProcessManager.game.addListener(SceneEvent.DEATH_ITEM, this.refreshByPosition, this);
    ProcessManager.game.addListener(SceneEvent.ACTION, this.refreshByTarget, this);
    ProcessManager.game.scene.addListener(SceneEvent.REFRESH_USER_PLACES, this.refreshBySpace, this);
  }
  async hideActions() {
    ProcessManager.game.removeListener(SceneEvent.REFRESH_SCENE, this.refreshByPosition, this);
    ProcessManager.game.removeListener(SceneEvent.DEATH_ITEM, this.refreshByPosition, this);
    ProcessManager.game.removeListener(SceneEvent.ACTION, this.refreshByTarget, this);
    ProcessManager.game.scene.removeListener(SceneEvent.REFRESH_USER_PLACES, this.refreshBySpace, this);
    this.emit(SceneEvent.HIDE_ACTIONS_MENU);
  }
  async refreshByPosition(unnamed) {
    if (this.position.equals(unnamed)) {
      await this.showActions(this.position);
    }
  }
  async refreshBySpace(list) {
    if (list.indexOf(this.position) != -1) {
      await this.showActions(this.position);
    }
  }
  async refreshByTarget(unnamed) {
    if (unnamed == this.selectedItem) {
      await this.showActions(this.selectedItem.guide);
    }
  }
  async getActionsByPosition(tile) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner.uid, tile);
    let result = [];
    let full;
    if (userItem) {
      for (let action of userItem.structure.actions) {
        if (!action.isStateAvailable(userItem.state)) {
          continue;
        }
        full = ControlsData.createFull(action, userItem);
        result.push(full);
      }
    } else if (ProcessManager.game.scene.isBuildAvailableOnPoint(this.owner.uid, tile)) {
      for (let deckItemKey in this.deck) {
        let card = Collections.cards.getById(deckItemKey, this.deck[deckItemKey]);
        if (!card.isActionModeInclude(GameActionMode.BUILD)) {
          continue;
        }
        full = ControlsData.createBuild(GameActionMode.BUILD, tile, card);
        result.push(full);
      }
    }
    return result;
  }
  async push(unnamed) {
    await this.deselect();
    if (!ProcessManager.user.isTutorialDone()) {
      switch (unnamed.action) {
        case GameActionMode.LEAVE_GAME:
          ProcessManager.game.emit(
            GameEvent.MESSAGE,
            Locale.getByKey(LocaleMap.TUT_LEAVE),
            Fonts.GAME_MESSAGE_FAKE_BUILD,
            1.5,
          );
          return;
        case GameActionMode.DESTROY:
          ProcessManager.game.emit(
            GameEvent.MESSAGE,
            Locale.getByKey(LocaleMap.TUT_DESTROY),
            Fonts.GAME_MESSAGE_FAKE_BUILD,
            1.5,
          );
          return;
      }
    }
    this.queue.add(unnamed);
  }
  run() {
    return this.queue.run();
  }
  onDown() {
    this.view.addListener(Platform2DEvent.MOVE, this.deselect, this);
    this.view.addListener(Platform2DEvent.UP, this.onUp, this);
  }
  onUp() {
    this.view.removeListener(Platform2DEvent.MOVE, this.deselect, this);
    this.view.removeListener(Platform2DEvent.UP, this.onUp, this);
  }
  async onTap(position) {
    if (this.view.touch.isOutside) {
      await this.deselect();
      return;
    }
    await this.select(position);
  }
  activate() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    this.view.addListener(Platform2DEvent.TAP, this.onTap, this);
    this.view.addListener(Platform2DEvent.DOWN, this.onDown, this);
  }
  deactivate() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    this.view.removeListener(Platform2DEvent.TAP, this.onTap, this);
    this.view.removeListener(Platform2DEvent.MOVE, this.deselect, this);
    this.view.removeListener(Platform2DEvent.DOWN, this.onDown, this);
    this.view.removeListener(Platform2DEvent.UP, this.onUp, this);
    ProcessManager.game.removeListener(SceneEvent.REFRESH_SCENE, this.refreshByPosition, this);
    ProcessManager.game.removeListener(SceneEvent.ACTION, this.refreshByTarget, this);
    ProcessManager.game.scene.removeListener(SceneEvent.REFRESH_USER_PLACES, this.refreshBySpace, this);
    this.deselect().catch((error) => {
      Logger.warn("Controls deactivate error:", error);
    });
  }
  destroy() {
    this.deactivate();
    this.queue.destroy();
    delete this.deck;
    delete this.selectedItem;
    delete this.position;
    delete this.view;
    delete this.owner;
    delete this.currentKey;
  }
}
