import { WayItem } from "../../../../code/game/ways/WayItem.js";
import { Platform2DEvent } from "../../../../code/com/valsap/platform2D/events/Platform2DEvent.js";
import { AStar } from "../../../../code/game/ways/AStar.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { GameConfig } from "../GameConfig.js";
import { WaysConfig } from "../../../../code/game/ways/config/WaysConfig.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { GameActionData } from "../manage/GameActionData.js";
import { GameItemState } from "../scene/items/GameItemState.js";
import { GameActionMode } from "../manage/GameActionMode.js";
import { ActionMode } from "../../connect/ActionMode.js";
import { WayTargetSelector } from "../../../../code/game/ways/assets/WayTargetSelector.js";
import { LocationMode } from "../../collections/world/locations/LocationMode.js";
import { MainConnection } from "../../connect/MainConnection.js";
export class WaysManager {
  constructor() {
    this.manageMergeIndex = 0;
  }
  async init(view, unnamed) {
    this.owner = ProcessManager.user.uid;
    this.view = view;
    this.mapsSkins = [];
    this.maps = [];
    this.playersSkins = [];
    let count = 0;
    let unnamed2;
    for (let unnamed3 in unnamed) {
      count++;
      unnamed2 = unnamed[unnamed3];
      this.mapsSkins[unnamed2.uid] = [];
      this.maps[unnamed2.uid] = [];
      this.playersSkins[unnamed2.uid] = WaysConfig.PLAYERS_WAYS[unnamed2.isOwner ? unnamed2.color : unnamed2.color + 1];
    }
    for (let index = 0; index < count; index++) {
      WaysConfig.PLAYERS_WAYS[index].calculate(index, count);
    }
    WaysConfig.BUILDER_SKIN.calculate(0, 1);
    this.playersSkins[WaysManager.M_UID] = WaysConfig.BUILDER_SKIN;
    this.mapsSkins[WaysManager.M_UID] = [];
    this.maps[WaysManager.M_UID] = [];
    this.waySelector = new WayTargetSelector();
  }
  onDown(point) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner, point);
    if (
      !userItem ||
      (!userItem.structure.cardType.equals(CardType.MELEE) && !userItem.structure.cardType.equals(CardType.RANGE)) ||
      (!userItem.state.equals(GameItemState.BASE) && !userItem.state.equals(GameItemState.ACTION))
    ) {
      return;
    }
    this.maps[WaysManager.M_UID][point.key] = [];
    this.manageWayFrom = this.view.grid.getTile(point.x, point.y);
    this.view.addListener(Platform2DEvent.UP, this.onUp, this);
    if (this.maps[this.owner][point.key]) {
      this.view.addListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
      return;
    }
    this.view.addListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
  }
  async onExpressMove(goalPoint) {
    if (!ProcessManager.game.scene.getIsWayManagePossible(this.owner, goalPoint)) {
      return;
    }
    if (ProcessManager.game.scene.structure.mode.equals(LocationMode.TUTORIAL1)) {
      return;
    }
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
    this.view.addListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
    await this.onMove(goalPoint);
  }
  async onMove(goalPoint) {
    if (!this.getManageWay()) {
      let tile = this.view.grid.getTile(this.view.touch.prevCoordinates.x, this.view.touch.prevCoordinates.y);
      if (!ProcessManager.game.scene.getIsWayManagePossible(this.owner, goalPoint)) {
        return;
      }
      await this.drawManageWayTo(tile);
    }
    await this.drawManageWayTo(goalPoint);
  }
  async onUp() {
    let manageWay = this.getManageWay();
    if (manageWay.length) {
      await this.connectManageWayToBuildings(manageWay);
      await this.connectManageWayToOthers(manageWay, true);
      if (manageWay.length > 1) {
        await this.sendToAddWay(manageWay.concat());
        await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key);
      } else if (this.getWayByKey(this.owner, this.manageWayFrom.key)) {
        await this.sendToRemoveWay(this.manageWayFrom);
      }
    }
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
    this.view.removeListener(Platform2DEvent.UP, this.onUp, this);
    delete this.manageWayFrom;
  }
  async cancelManageWay(item) {
    if (this.manageWayFrom && this.manageWayFrom.equals(item.guide)) {
      let manageWay = this.getManageWay();
      if (manageWay.length && manageWay[0].equals(item.guide)) {
        await this.onUp();
      }
    }
  }
  async connectManageWayToBuildings(manageWay) {
    let targets = this.getTargetsByWay(manageWay);
    if (targets.length >= GameConfig.WAY_TARGETS_MAX) {
      return;
    }
    let manageWayItem = manageWay[manageWay.length - 1];
    let opponentItem = ProcessManager.game.scene.getOpponentItemByPosition(this.owner, manageWayItem);
    if (opponentItem) {
      return;
    }
    let list = ProcessManager.game.scene.grid.get4Neighbors(manageWayItem.x, manageWayItem.y);
    let list2 = [];
    let dx;
    let dy;
    for (let unnamed of list) {
      if (ProcessManager.game.scene.getIsWayManagePossible(this.owner, unnamed)) {
        opponentItem = ProcessManager.game.scene.getOpponentItemByPosition(this.owner, unnamed);
        if (opponentItem && targets.indexOf(opponentItem) == -1) {
          dx = ProcessManager.game.scene.touch.decCoordinates.x - opponentItem.x;
          dy = ProcessManager.game.scene.touch.decCoordinates.y - opponentItem.y;
          list2.push({
            item: opponentItem,
            d: Math.sqrt(dx * dx + dy * dy),
          });
        }
      }
    }
    if (!list2.length) {
      return;
    }
    list2.sort(WaysManager.sortByDistance);
    opponentItem = list2[0].item;
    manageWay.push(opponentItem.guide);
  }
  static sortByDistance(unnamed, unnamed2) {
    if (unnamed.d > unnamed2.d) {
      return 1;
    } else if (unnamed.d < unnamed2.d) {
      return -1;
    }
    return 0;
  }
  async connectManageWayToOthers(manageWay, unnamed) {
    let targets = this.getTargetsByWay(manageWay);
    let result = 0;
    if (targets.length > GameConfig.WAY_TARGETS_MAX) {
      targets.splice(GameConfig.WAY_TARGETS_MAX, targets.length - 1);
    }
    let manageWayItem;
    let map;
    for (let from = manageWay.length - 1; from >= 0; from--) {
      manageWayItem = manageWay[from];
      if (targets.length) {
        if (targets[targets.length - 1].guide.equals(manageWayItem)) {
          if (unnamed) {
            await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, from);
          }
          result = from;
          return result;
        }
      } else {
        map = this.maps[this.owner];
        for (let mapItemKey in map) {
          let unnamed2 = map[mapItemKey].indexOf(manageWayItem);
          if (unnamed2 != -1 && this.manageWayFrom != manageWayItem) {
            if (unnamed) {
              await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, from);
              for (from = unnamed2; from < map[mapItemKey].length; from++) {
                await this.drawManageWayTo(map[mapItemKey][from]);
              }
            }
            let index;
            for (from; from >= 0; from--) {
              index = map[mapItemKey].indexOf(manageWay[from]);
              if (index == -1 || Math.abs(index - unnamed2) > 1) {
                break;
              } else {
                unnamed2 = index;
              }
            }
            result = from + 1;
            this.manageMergeWayKey = mapItemKey;
            return result;
          }
        }
      }
    }
    if (unnamed) {
      await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key);
    }
    return result;
  }
  async drawManageWayTo(goalPoint) {
    let manageWay = this.getManageWay();
    let from = manageWay.indexOf(goalPoint);
    if (from != -1) {
      await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, from, false);
    } else {
      let manageWay2 = manageWay.length ? manageWay[manageWay.length - 1] : this.manageWayFrom;
      let aStar = new AStar(this.owner, this.view.grid, manageWay2, goalPoint);
      if (aStar.findPath()) {
        let flag = false;
        for (let lastIndex = aStar.path.length - 1; lastIndex >= 0; lastIndex--) {
          from = manageWay.indexOf(aStar.path[lastIndex]);
          if (from != -1) {
            await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, from);
            aStar.path.splice(lastIndex, 1);
            flag = true;
          }
        }
        if (flag) {
          await this.drawManageWayTo(goalPoint);
          return;
        }
        if (manageWay2.equals(this.manageWayFrom) && manageWay.indexOf(manageWay2) == -1) {
          manageWay.push(manageWay2);
          if (manageWay.length > 1) {
            this.drawWayPoint(
              WaysManager.M_UID,
              this.manageWayFrom.key,
              manageWay2,
              manageWay[manageWay.length - 2],
              false,
            );
          } else {
            0;
          }
        }
        for (let pathItem of aStar.path) {
          manageWay.push(pathItem);
          if (manageWay.length > 1) {
            this.drawWayPoint(
              WaysManager.M_UID,
              this.manageWayFrom.key,
              pathItem,
              manageWay[manageWay.length - 2],
              false,
            );
          } else {
            0;
          }
        }
      }
    }
    let manageMergeWayKey = this.manageMergeWayKey;
    delete this.manageMergeWayKey;
    let manageMergeIndex = await this.connectManageWayToOthers(manageWay, false);
    if (manageMergeIndex != this.manageMergeIndex) {
      if (manageMergeWayKey) {
        await this.animateWay(this.owner, manageMergeWayKey, false, true);
      }
      this.manageMergeIndex = manageMergeIndex;
      await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, 0, false, false);
      if (manageWay.length > 1) {
        for (let index = 0; index < manageWay.length; index++) {
          if (index) {
            await this.drawWayPoint(
              WaysManager.M_UID,
              this.manageWayFrom.key,
              manageWay[index],
              manageWay[index - 1],
              index <= manageMergeIndex,
            );
          }
        }
        if (
          manageMergeIndex &&
          !ProcessManager.game.scene.getOpponentItemByPosition(this.owner, manageWay[manageMergeIndex])
        ) {
          await this.drawWayPoint(
            WaysManager.M_UID,
            this.manageWayFrom.key,
            manageWay[manageMergeIndex],
            undefined,
            true,
          );
        }
        if (this.manageMergeWayKey) {
          await this.animateWay(this.owner, this.manageMergeWayKey, true, false);
        }
      }
    }
  }
  async addWay(ownerUID, list) {
    let key = list[0].key;
    if (this.maps[ownerUID][key]) {
      throw new Error(this + "Add a new way by user " + ownerUID + " and to point " + key + " IS NOT AVAILABLE");
    }
    await this.parseMerges(ownerUID, key, list);
    let list2 = (this.maps[ownerUID][key] = []);
    for (let unnamed of list) {
      if (list2.length) {
        await this.drawWayPoint(ownerUID, key, unnamed, list2[list2.length - 1]);
      }
      list2.push(unnamed);
    }
    await this.animateWay(ownerUID, key, true, false, true);
    await this.animateWay(ownerUID, key, false);
  }
  async drawWayPoint(mUid, key, guide, manageWayItem, unnamed = true) {
    let graphicsKey = WaysManager.getGraphicsKey(guide, manageWayItem);
    let mapsSkin = this.mapsSkins[mUid];
    if (mapsSkin[graphicsKey]) {
      mapsSkin[graphicsKey].pushWay(key);
      return;
    }
    let graphicsKey2 = manageWayItem ? WaysManager.getGraphicsKey(manageWayItem, guide) : "";
    if (mapsSkin[graphicsKey2]) {
      mapsSkin[graphicsKey2].pushWay(key);
      return;
    }
    let wayItem;
    wayItem = new WayItem(this.view);
    let playersSkin = this.playersSkins[mUid];
    await this.view.addObject(wayItem, guide, unnamed ? playersSkin.layer : playersSkin.layerInactive);
    mapsSkin[graphicsKey] = wayItem;
    wayItem.pushWay(key);
    wayItem.draw(playersSkin, unnamed, manageWayItem);
  }
  async removeWay(mUid, key, from = -1, unnamed = true, unnamed2 = true) {
    from = from > 0 ? from + 1 : 0;
    let mapItem = this.maps[mUid][key];
    if (!mapItem) {
      throw new Error(this + " remove way method error! UID: " + mUid + " : " + key);
    }
    await this.animateWay(mUid, key, false, true);
    for (let lastIndex = mapItem.length - 1; lastIndex >= from; lastIndex--) {
      if (!lastIndex) {
        continue;
      }
      await this.removeWayPoint(mUid, key, mapItem[lastIndex], mapItem[lastIndex - 1]);
      await this.removeWayPoint(mUid, key, mapItem[lastIndex - 1], mapItem[lastIndex]);
      await this.removeMerge(mUid, key, mapItem[lastIndex]);
      if (unnamed2) {
        mapItem.splice(lastIndex, 1);
      }
    }
    if (!from && unnamed) {
      delete this.maps[mUid][key];
    }
  }
  async removeWayPoint(mUid, mUid2, mapItemItem, mapItemItem2) {
    let mapsSkin = this.mapsSkins[mUid];
    let graphicsKey = WaysManager.getGraphicsKey(mapItemItem, mapItemItem2);
    let mapsSkinItem = mapsSkin[graphicsKey];
    if (mapsSkinItem) {
      mapsSkinItem.removeWay(mUid2);
      if (mapsSkinItem.isClean()) {
        await this.view.removeObject(mapsSkinItem);
        delete mapsSkin[graphicsKey];
      }
    }
  }
  async parseMerges(mUid, key, list) {
    let map = this.maps[mUid];
    let mapItem;
    let guide;
    for (let index = 0; index < list.length - 1; index++) {
      guide = list[index];
      for (let mapItemKey in map) {
        mapItem = map[mapItemKey];
        let index3 = mapItem.indexOf(guide);
        if (index3 == -1) {
          continue;
        }
        if (list.indexOf(mapItem[index3 - 1]) != -1) {
          continue;
        }
        if (index3 != mapItem.length - 1 && list.indexOf(mapItem[index3 + 1]) == -1) {
          continue;
        }
        if (list.indexOf(mapItem[mapItem.length - 1]) != -1 || mapItem.indexOf(list[list.length - 1]) != -1) {
          let flag = true;
          for (let index2 = index; index2 < list.length; index2++) {
            if (index3 == mapItem.length - 1) {
              break;
            }
            if (index3 == -1) {
              flag = false;
              break;
            }
            index3 = mapItem.indexOf(list[index2]);
          }
          if (flag) {
            await this.drawWayPoint(mUid, key, guide);
            await this.drawWayPoint(mUid, mapItem[0].key, guide);
          }
        }
      }
    }
  }
  async removeMerge(ownerUID, mUid, mapItemItem) {
    let mapsSkinItem;
    let mapsSkin = this.mapsSkins[ownerUID];
    let graphicsKey = WaysManager.getGraphicsKey(mapItemItem);
    mapsSkinItem = mapsSkin[graphicsKey];
    if (mapsSkinItem) {
      mapsSkinItem.removeWay(mUid);
      if (mapsSkinItem.getWays().length == 1) {
        await this.view.removeObject(mapsSkinItem);
        delete mapsSkin[graphicsKey];
      } else {
        for (let way of mapsSkinItem.getWays()) {
          let way2 = this.getWayByKey(ownerUID, way);
          for (let way3 of mapsSkinItem.getWays()) {
            let way4 = this.getWayByKey(ownerUID, way3);
            let index = way2.indexOf(mapItemItem);
            let index2 = way4.indexOf(mapItemItem);
            if (
              (way2[index - 1] != way4[index2 - 1] && way2[index - 1] != way4[index2 + 1]) ||
              (way2[index + 1] != way4[index2 - 1] && way2[index + 1] != way4[index2 + 1])
            ) {
              return;
            }
          }
        }
        await this.view.removeObject(mapsSkinItem);
        delete mapsSkin[graphicsKey];
      }
    }
  }
  async animateWay(uid, key, unnamed = true, unnamed2 = false, unnamed3 = false) {
    let way = this.getWayByKey(uid, key);
    if (!way) {
      return;
    }
    function callback(unnamed4) {
      if (unnamed4) {
        if (unnamed) {
          unnamed4.select();
        } else {
          unnamed4.deselect(unnamed2);
        }
        return true;
      }
      return false;
    }
    let wayItem;
    let mapsSkin = this.mapsSkins[uid];
    for (let index = 0; index < way.length; index++) {
      wayItem = way[index];
      if (index != 0) {
        key = WaysManager.getGraphicsKey(wayItem, way[index - 1]);
        if (!callback(mapsSkin[key])) {
          key = WaysManager.getGraphicsKey(way[index - 1], wayItem);
          callback(mapsSkin[key]);
        }
        key = WaysManager.getGraphicsKey(wayItem);
        callback(mapsSkin[key]);
      }
    }
    if (this.owner == uid && unnamed3) {
      let targets = this.getTargetsByWay(way);
      for (let target of targets) {
        this.waySelector.showByTarget(target, true);
      }
    }
  }
  async sendToRemoveWay(manageWayFrom) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner, manageWayFrom);
    await ProcessManager.game.onAction(
      new GameActionData(this.owner, GameActionMode.WAIT, {
        uid: this.owner,
        id: userItem.id,
      }),
    );
    MainConnection.instance.send(ActionMode.INGAME, {
      mode: GameActionMode.REMOVE_WAY.key,
      id: userItem.id,
      gid: ProcessManager.game.id,
    });
  }
  async sendToAddWay(list) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner, list[0]);
    if (!userItem) {
      throw new Error(this + " send to add way method error");
    }
    await ProcessManager.game.onAction(
      new GameActionData(this.owner, GameActionMode.WAIT, {
        uid: this.owner,
        id: userItem.id,
      }),
    );
    let list2 = [];
    for (let point of list) {
      list2.push({
        x: point.x,
        y: point.y,
      });
    }
    MainConnection.instance.send(ActionMode.INGAME, {
      mode: GameActionMode.ADD_WAY.key,
      id: userItem.id,
      way: list2,
      gid: ProcessManager.game.id,
    });
  }
  async removeAllUserWays(mUid) {
    let map = this.maps[mUid];
    let list = [];
    for (let mapItemKey in map) {
      list.push(map[mapItemKey][0].key);
    }
    for (let unnamed of list) {
      await this.removeWay(mUid, unnamed);
    }
  }
  getTargetsByWay(manageWay) {
    let result = [];
    let opponentItem;
    for (let manageWayItem of manageWay) {
      opponentItem = ProcessManager.game.scene.getOpponentItemByPosition(this.owner, manageWayItem);
      if (opponentItem) {
        result.push(opponentItem);
        if (result.length >= GameConfig.WAY_TARGETS_MAX) {
          break;
        }
      }
    }
    return result;
  }
  static getGraphicsKey(unnamed, unnamed2) {
    if (!unnamed2) {
      return unnamed.key + "_m";
    }
    return unnamed + "_" + unnamed2;
  }
  getWayByKey(ownerUID, key) {
    return this.maps[ownerUID][key];
  }
  getManageWay() {
    return this.maps[WaysManager.M_UID][this.manageWayFrom.key];
  }
  activate() {
    this.view.addListener(Platform2DEvent.DOWN, this.onDown, this);
  }
  deactivate() {
    this.view.removeListener(Platform2DEvent.DOWN, this.onDown, this);
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
    this.view.removeListener(Platform2DEvent.UP, this.onUp, this);
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
  }
  clear() {
    this.waySelector.destroy();
    delete this.waySelector;
    delete this.view;
    delete this.mapsSkins;
    delete this.maps;
    delete this.manageWayFrom;
    delete this.playersSkins;
    delete this.manageMergeWayKey;
    this.manageMergeIndex = 0;
  }
  static M_UID = "m";
}
