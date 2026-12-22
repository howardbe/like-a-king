import { PlaceItem } from "../../../../../code/game/scene/place/PlaceItem.js";
import { GameConfig } from "../../GameConfig.js";
import { SceneEvent } from "../../../../../code/game/events/SceneEvent.js";
import { SceneConfig } from "../SceneConfig.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Collections } from "../../../collections/Collections.js";
import { CastlePlaceItem } from "../../../../../code/game/scene/place/CastlePlaceItem.js";
export class PlacesManager {
  init(view, unnamed) {
    this.view = view;
    this.maps = [];
    this.castleCells = [];
    this.structures = [];
    for (let unnamed2 in unnamed) {
      this.maps[unnamed2] = [];
      this.structures[unnamed2] = Collections.races.getById(unnamed[unnamed2].race);
    }
  }
  createUnderCastle(castleItem, tile) {
    let castlePlaceItem = new CastlePlaceItem(this.view, castleItem.getColor());
    this.castleCells[castleItem.getOwnerUID()] = castlePlaceItem;
    this.view.addObject(castlePlaceItem, tile, SceneConfig.PLACE_CASTLE_LAYER);
  }
  removeUnderCastle(ownerUID) {
    let castleCell = this.castleCells[ownerUID];
    if (!castleCell) {
      throw new Error("Remove under cell error by uid: " + ownerUID);
    }
    this.view.removeObject(castleCell);
    delete this.castleCells[ownerUID];
  }
  updateByUser(ownerUID, userItems) {
    if (ownerUID == GameConfig.NEUTRAL_UID) {
      return;
    }
    let map = this.maps[ownerUID];
    let list = [];
    for (let userItemKey in userItems) {
      if (userItems[userItemKey].id > 0 && userItems[userItemKey].structure.areaDistance) {
        this.createMap(ownerUID, userItems[userItemKey].guide, list, userItems[userItemKey].structure.areaDistance);
      }
    }
    let list2 = [];
    let list3 = [];
    let list4 = [];
    for (let unnamed of list) {
      if (!map[unnamed.key]) {
        list2.push(unnamed);
      }
    }
    let mapItem;
    for (let mapItemKey in map) {
      mapItem = map[mapItemKey];
      if (list.indexOf(mapItem.guide) == -1) {
        list3.push(mapItem.guide);
      }
    }
    for (let unnamed2 of list3) {
      this.remove(ownerUID, unnamed2, list4, list3);
    }
    for (let unnamed3 of list2) {
      this.add(ownerUID, unnamed3, list4, list3);
    }
    for (let point of list4) {
      map[point.key].refreshGraph(this.getNeighborMap(ownerUID, this.view.grid.get8Neighbors(point.x, point.y, true)));
    }
    let playersToUpdate;
    let list5 = [];
    for (let unnamed4 of list3) {
      playersToUpdate = this.getPlayersToUpdate(ownerUID, unnamed4);
      if (playersToUpdate && list5.indexOf(playersToUpdate) == -1) {
        list5.push(playersToUpdate);
      }
    }
    if (list5.length) {
      for (ownerUID of list5) {
        this.updateByUser(ownerUID, ProcessManager.game.scene.getUserItems(ownerUID));
      }
      return;
    }
    if (list2.length || list3.length) {
      this.view.emit(SceneEvent.REFRESH_USER_PLACES, list2.concat(list3));
    }
  }
  getPlayersToUpdate(ownerUID, point) {
    let list = this.view.grid.get8Neighbors(point.x, point.y);
    let owner;
    for (point of list) {
      owner = this.getOwner(point);
      if (owner != GameConfig.NEUTRAL_UID && owner != ownerUID) {
        return owner;
      }
    }
    return undefined;
  }
  add(uid, guide, list, list2) {
    let map = this.getMapByUid(uid);
    if (map[guide.key]) {
      throw new Error(this + " add the new place by point error! " + guide.key);
    }
    let player = ProcessManager.game.getPlayer(uid);
    let placeItem = new PlaceItem(this.structures[uid], this.view, player.color);
    this.view.addObject(placeItem, guide, SceneConfig.PLACE_FULL_LAYER);
    map[guide.key] = placeItem;
    let list3 = this.view.grid.get8Neighbors(guide.x, guide.y, true);
    if (list.indexOf(guide) == -1) {
      list.push(guide);
    } else {
      undefined;
    }
    for (let unnamed of list3) {
      if (unnamed && map[unnamed.key] && list.indexOf(unnamed) == -1 && list2.indexOf(unnamed) == -1) {
        list.push(unnamed);
      }
    }
  }
  remove(ownerUID, point, list, list2) {
    let map = this.getMapByUid(ownerUID);
    if (!map[point.key]) {
      throw new Error(this + " remove the place by point error! " + point.key);
    }
    let mapItem = map[point.key];
    this.view.removeObject(mapItem);
    delete map[point.key];
    let list3 = this.view.grid.get8Neighbors(point.x, point.y, true);
    for (let unnamed of list3) {
      if (unnamed && map[unnamed.key] && list.indexOf(unnamed) == -1 && list2.indexOf(unnamed) == -1) {
        list.push(unnamed);
      }
    }
  }
  getNeighborMap(ownerUID, list) {
    let result = [];
    for (let unnamed of list) {
      if (unnamed && this.maps[ownerUID][unnamed.key]) {
        result.push(1);
      } else {
        result.push(0);
      }
    }
    return result;
  }
  createMap(unnamed, point, list, unnamed2) {
    if (!this.isAvailableTileForPlayer(unnamed, point)) {
      return;
    }
    if (list.indexOf(point) != -1) {
      if (!unnamed2) {
        return;
      }
    } else {
      list.push(point);
    }
    unnamed2--;
    if (unnamed2 <= 0) {
      return;
    }
    let list2 = this.view.grid.get8Neighbors(point.x, point.y);
    for (let unnamed3 of list2) {
      this.createMap(unnamed, unnamed3, list, unnamed2);
    }
  }
  isAvailableTileForPlayer(unnamed, unnamed2) {
    for (let mapKey in this.maps) {
      if (mapKey == unnamed) {
        continue;
      }
      if (this.maps[mapKey][unnamed2.key]) {
        return false;
      }
    }
    return true;
  }
  getMapByUid(unnamed) {
    return this.maps[unnamed];
  }
  isBuildAvailableOnPoint(uid, unnamed) {
    return this.maps[uid][unnamed.key];
  }
  getOwner(unnamed) {
    for (let mapKey in this.maps) {
      if (this.maps[mapKey][unnamed.key]) {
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
        this.view.removeObject(map[mapItemKey]);
      }
    }
    delete this.maps;
    delete this.structures;
    delete this.view;
  }
}
