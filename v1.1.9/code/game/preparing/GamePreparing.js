import { ActionMode } from "../../connect/ActionMode.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { PlayerData } from "../PlayerData.js";
import { GamePreparingEvent } from "../../../../code/game/preparing/GamePreparingEvent.js";
import { MainConnection } from "../../connect/MainConnection.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class GamePreparing extends EventEmitter {
  prepare(mode, unnamed, opponent) {
    this._players = [];
    this._mode = mode;
    this.opponent = opponent;
    MainConnection.instance.send(ActionMode.GET_GAME, {
      mode: this._mode.id,
      opponent: opponent,
      loc: unnamed,
    });
  }
  refreshState(list) {
    this._players = [];
    for (let unnamed of list) {
      this._players.push(
        new PlayerData(unnamed.uid, unnamed.level, unnamed.playerName, unnamed.cards, unnamed.race, unnamed.team),
      );
    }
    this.emit(GamePreparingEvent.REFRESH, this._players);
  }
  cancel() {
    this.destroy();
    ProcessManager.setPrevMode().catch((error) => {
      Logger.warn(error);
    });
  }
  destroy() {
    delete this.opponent;
    delete this._players;
    delete this._mode;
  }
  get mode() {
    return this._mode;
  }
  get players() {
    return this._players;
  }
}
