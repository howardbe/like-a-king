import { PlaceItem } from "./PlaceItem.js";
import { GameConfig } from "../../GameConfig.js";
import { SceneEvent } from "../../events/SceneEvent.js";
import { SceneConfig } from "../SceneConfig.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Collections } from "../../../collections/Collections.js";
import { CastlePlaceItem } from "./CastlePlaceItem.js";
import { GameActionData } from "../../manage/GameActionData.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { GameActionMode } from "../../manage/GameActionMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
export class PlacesManager {
  init(view, t) {
    this.view = view;
    this.maps = [];
    this.castleCells = [];
    this.structures = [];
    for (let e in t) {
      this.maps[e] = [];
      this.structures[e] = Collections.races.getById(t[e].race);
    }
  }
  createUnderCastle(castleItem, tile) {
    let castlePlaceItem = new CastlePlaceItem(this.view, castleItem.getColor());
    this.castleCells[castleItem.getOwnerUID()] = castlePlaceItem;
    this.view.addObject(castlePlaceItem, tile, SceneConfig.PLACE_CASTLE_LAYER).catch();
  }
  removeUnderCastle(ownerUID) {
    let castleCell = this.castleCells[ownerUID];
    if (!castleCell) {
      throw new Error("Remove under cell error by uid: " + ownerUID);
    }
    this.view.removeObject(castleCell).catch();
    delete this.castleCells[ownerUID];
  }
  async updateByUser(ownerUID, userItems) {
    if (ownerUID == GameConfig.NEUTRAL_UID) {
      return;
    }
    let map = this.maps[ownerUID];
    let list = [];
    for (let userItemKey in userItems) {
      if (userItems[userItemKey].structure.areaDistance) {
        this.createMap(ownerUID, userItems[userItemKey].guide, list, userItems[userItemKey].structure.areaDistance);
      }
    }
    let mapItem;
    let playersToUpdate;
    let list2 = [];
    let list3 = [];
    let list4 = [];
    for (let e of list) {
      if (!map[e.key]) {
        list2.push(e);
      }
    }
    for (let mapItemKey in map) {
      mapItem = map[mapItemKey];
      if (list.indexOf(mapItem.guide) == -1) {
        list3.push(mapItem.guide);
      }
    }
    for (let t of list3) {
      await this.remove(ownerUID, t, list4, list3);
    }
    for (let t of list2) {
      await this.add(ownerUID, t, list4, list3);
    }
    for (let point of list4) {
      map[point.key].refreshGraph(this.getNeighborMap(ownerUID, this.view.grid.get8Neighbors(point.x, point.y, true)));
    }
    let list5 = [];
    for (let t of list3) {
      playersToUpdate = this.getPlayersToUpdate(ownerUID, t);
      if (playersToUpdate && list5.indexOf(playersToUpdate) == -1) {
        list5.push(playersToUpdate);
      }
    }
    if (list2.length || list3.length) {
      await this.changeDecor(list2.concat(list3)).catch((error) => {
        Logger.warn("Swap decor owner error:", error);
      });
    }
    if (list5.length) {
      for (ownerUID of list5) {
        await this.updateByUser(ownerUID, ProcessManager.game.scene.getUserItems(ownerUID));
      }
    } else if (list2.length || list3.length) {
      this.view.emit(SceneEvent.REFRESH_USER_PLACES, list2.concat(list3));
    }
  }
  async changeDecor(list) {
    let item;
    for (let i of list) {
      item = await ProcessManager.game.scene.getItemByPosition(i);
      if (item && item.structure.cardType.equals(CardType.DECOR)) {
        let gameActionData = new GameActionData(item.owner.uid, GameActionMode.SWAP, {
          id: item.id,
          target: item.id,
        });
        await ProcessManager.game.onAction(gameActionData);
      }
    }
  }
  getPlayersToUpdate(ownerUID, point) {
    let owner;
    let list = this.view.grid.get8Neighbors(point.x, point.y);
    for (point of list) {
      owner = this.getOwner(point);
      if (owner != GameConfig.NEUTRAL_UID && owner != ownerUID) {
        return owner;
      }
    }
  }
  async add(playerKey, point, list, list2) {
    let map = this.getMapByUid(playerKey);
    if (map[point.key]) {
      throw new Error(this + " add the new place by point error! " + point.key);
    }
    let player = ProcessManager.game.getPlayer(playerKey);
    let placeItem = new PlaceItem(this.structures[playerKey], this.view, player.color);
    await this.view.addObject(placeItem, point, SceneConfig.PLACE_FULL_LAYER);
    map[point.key] = placeItem;
    let list3 = this.view.grid.get8Neighbors(point.x, point.y, true);
    if (list.indexOf(point) == -1) {
      list.push(point);
    }
    for (let e of list3) {
      if (e && map[e.key] && list.indexOf(e) == -1 && list2.indexOf(e) == -1) {
        list.push(e);
      }
    }
  }
  async remove(ownerUID, point, list, list2) {
    let map = this.getMapByUid(ownerUID);
    if (!map[point.key]) {
      throw new Error(this + " remove the place by point error! " + point.key);
    }
    let mapItem = map[point.key];
    await this.view.removeObject(mapItem);
    delete map[point.key];
    let list3 = this.view.grid.get8Neighbors(point.x, point.y, true);
    for (let e of list3) {
      if (e && map[e.key] && list.indexOf(e) == -1 && list2.indexOf(e) == -1) {
        list.push(e);
      }
    }
  }
  getNeighborMap(ownerUID, list) {
    let result = [];
    for (let s of list) {
      if (s && this.maps[ownerUID][s.key]) {
        result.push(1);
      } else {
        result.push(0);
      }
    }
    return result;
  }
  createMap(e, point, list, s) {
    if (!this.isAvailableTileForPlayer(e, point)) {
      return;
    }
    if (list.indexOf(point) != -1) {
      if (!s) {
        return;
      }
    } else {
      list.push(point);
    }
    if (--s <= 0) {
      return;
    }
    let list2 = this.view.grid.get8Neighbors(point.x, point.y);
    for (let t of list2) {
      this.createMap(e, t, list, s);
    }
  }
  isAvailableTileForPlayer(e, t) {
    for (let mapKey in this.maps) {
      if (mapKey != e && this.maps[mapKey][t.key]) {
        return false;
      }
    }
    return true;
  }
  getMapByUid(e) {
    return this.maps[e];
  }
  isBuildAvailableOnPoint(uid, t) {
    return this.maps[uid][t.key];
  }
  getOwner(e) {
    for (let mapKey in this.maps) {
      if (this.maps[mapKey][e.key]) {
        return mapKey;
      }
    }
    return GameConfig.NEUTRAL_UID;
  }
  destroy() {
    let map;
    for (let mapKey in this.maps) {
      map = this.maps[mapKey];
      for (let mapItemKey in map) {
        this.view.removeObject(map[mapItemKey]).catch();
      }
    }
    delete this.maps;
    delete this.structures;
    delete this.view;
  }
}
