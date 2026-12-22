import { WayItem } from "./WayItem.js";
import { Platform2DEvent } from "../../com/valsap/platform2D/events/Platform2DEvent.js";
import { AStar } from "./AStar.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { GameConfig } from "../GameConfig.js";
import { WaysConfig } from "./config/WaysConfig.js";
import { GameItemState } from "../scene/items/GameItemState.js";
import { GameActionMode } from "../manage/GameActionMode.js";
import { WayTargetSelector } from "./assets/WayTargetSelector.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { CampaignsCollection } from "../../collections/campaigns/CampaignsCollection.js";
export class WaysManager {
  constructor() {
    this.manageMergeIndex = 0;
  }
  async init(view, t) {
    let i;
    let playersWay;
    this.owner = ProcessManager.user.uid;
    this.view = view;
    this.mapsSkins = [];
    this.maps = [];
    this.playersSkins = [];
    this.units = [];
    let list = [];
    for (let e in t) {
      i = t[e];
      if (!i.isNeutral()) {
        this.mapsSkins[i.uid] = [];
        this.maps[i.uid] = [];
        this.units[e] = [];
        playersWay = WaysConfig.PLAYERS_WAYS[i.isOwner ? 0 : i.color + 1];
        this.playersSkins[i.uid] = playersWay;
        list.push(playersWay);
      }
    }
    for (let index = 0; index < list.length; index++) {
      list[index].calculate(index, list.length);
    }
    WaysConfig.BUILDER_SKIN.calculate(0, 1);
    this.playersSkins[WaysManager.M_UID] = WaysConfig.BUILDER_SKIN;
    this.mapsSkins[WaysManager.M_UID] = [];
    this.maps[WaysManager.M_UID] = [];
    this.waySelector = new WayTargetSelector();
  }
  onDown(point) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner, point);
    if (userItem && userItem.structure.unit && WaysManager.ADD_STATES.indexOf(userItem.state) != -1) {
      this.maps[WaysManager.M_UID][point.key] = [];
      this.manageWayFrom = this.view.grid.getTile(point.x, point.y);
      this.view.addListener(Platform2DEvent.UP, this.onUp, this);
      if (this.maps[this.owner][point.key]) {
        this.view.addListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
      } else {
        this.view.addListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
      }
    }
  }
  async onExpressMove(goalPoint) {
    if (ProcessManager.game.scene.getIsWayManagePossible(this.owner, goalPoint)) {
      if (!ProcessManager.game.isTutorial(CampaignsCollection.TUTORIAL_1)) {
        this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
        this.view.addListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
        await this.onMove(goalPoint);
      }
    }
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
    if (manageWay && manageWay.length) {
      if (manageWay.length == 1) {
        await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key);
      } else {
        await this.connectManageWayToBuildings(manageWay);
        await this.connectManageWayToOthers(manageWay, true);
        if (manageWay.length > 1) {
          if (await this.isManageWayValid(manageWay)) {
            await this.sendToAddWay(manageWay.concat());
          }
          await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key);
        } else if (this.getWayByKey(this.owner, this.manageWayFrom.key)) {
          await this.sendToRemoveWay(this.manageWayFrom);
        }
      }
    }
    this.stopManage();
  }
  stopManage() {
    delete this.manageWayFrom;
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onMove, this);
    this.view.removeListener(Platform2DEvent.DELAYED_MOVE, this.onExpressMove, this);
    this.view.removeListener(Platform2DEvent.UP, this.onUp, this);
  }
  async cancelManageWay(item) {
    if (this.manageWayFrom && this.manageWayFrom.equals(item.guide) && this.getManageWay().length) {
      await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key);
      this.stopManage();
    }
  }
  async isManageWayValid(manageWay) {
    let way = this.getWayByKey(this.owner, manageWay[0].key);
    if (way && way.length == manageWay.length) {
      let flag = true;
      for (let index = 0; index < manageWay.length; index++) {
        if (!way[index].equals(manageWay[index])) {
          flag = false;
          break;
        }
      }
      if (flag) {
        return false;
      }
    }
    return true;
  }
  async connectManageWayToBuildings(manageWay) {
    let targets = this.getTargetsByWay(this.owner, manageWay);
    if (targets.length >= GameConfig.WAY_TARGETS_MAX) {
      return;
    }
    let manageWayItem = manageWay[manageWay.length - 1];
    let opponentItem = ProcessManager.game.scene.getOpponentItemByPosition(this.owner, manageWayItem);
    if (opponentItem) {
      return;
    }
    let dx;
    let dy;
    let list = ProcessManager.game.scene.grid.get4Neighbors(manageWayItem.x, manageWayItem.y);
    let list2 = [];
    for (let e of list) {
      if (ProcessManager.game.scene.getIsWayManagePossible(this.owner, e)) {
        opponentItem = ProcessManager.game.scene.getOpponentItemByPosition(this.owner, e);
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
    if (list2.length) {
      list2.sort(WaysManager.sortByDistance);
      opponentItem = list2[0].item;
      manageWay.push(opponentItem.guide);
    }
  }
  static sortByDistance(e, t) {
    if (e.d > t.d) {
      return 1;
    } else if (e.d < t.d) {
      return -1;
    } else {
      return 0;
    }
  }
  async connectManageWayToOthers(manageWay, t) {
    let manageWayItem;
    let map;
    let targets = this.getTargetsByWay(this.owner, manageWay);
    let result = 0;
    if (targets.length > GameConfig.WAY_TARGETS_MAX) {
      targets.splice(GameConfig.WAY_TARGETS_MAX, targets.length - 1);
    }
    for (let from = manageWay.length - 1; from >= 0; from--) {
      manageWayItem = manageWay[from];
      if (targets.length) {
        if (targets[targets.length - 1].guide.equals(manageWayItem)) {
          if (t) {
            await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, from);
          }
          result = from;
          return result;
        }
      } else {
        map = this.maps[this.owner];
        for (let mapItemKey in map) {
          let o = map[mapItemKey].indexOf(manageWayItem);
          if (o != -1 && this.manageWayFrom != manageWayItem) {
            if (t) {
              await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, from);
              from = o;
              for (; from < map[mapItemKey].length; from++) {
                await this.drawManageWayTo(map[mapItemKey][from]);
              }
            }
            let index;
            for (
              ;
              from >= 0 &&
              ((index = map[mapItemKey].indexOf(manageWay[from])), index != -1 && !(Math.abs(index - o) > 1));
              from--
            ) {
              o = index;
            }
            result = from + 1;
            this.manageMergeWayKey = mapItemKey;
            return result;
          }
        }
      }
    }
    if (t) {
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
            await this.drawWayPoint(
              WaysManager.M_UID,
              this.manageWayFrom.key,
              manageWay2,
              manageWay[manageWay.length - 2],
              false,
            );
          }
        }
        for (let pathItem of aStar.path) {
          manageWay.push(pathItem);
          if (manageWay.length > 1) {
            await this.drawWayPoint(
              WaysManager.M_UID,
              this.manageWayFrom.key,
              pathItem,
              manageWay[manageWay.length - 2],
              false,
            );
          }
        }
      }
    }
    let manageMergeWayKey = this.manageMergeWayKey;
    delete this.manageMergeWayKey;
    let manageMergeIndex = await this.connectManageWayToOthers(manageWay, false);
    if (
      manageMergeIndex != this.manageMergeIndex &&
      (manageMergeWayKey && (await this.animateWay(this.owner, manageMergeWayKey, false, true)),
      (this.manageMergeIndex = manageMergeIndex),
      await this.removeWay(WaysManager.M_UID, this.manageWayFrom.key, 0, false, false),
      manageWay.length > 1)
    ) {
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
  async addWay(ownerUID, list) {
    let key = list[0].key;
    if (this.maps[ownerUID][key]) {
      throw new Error(this + "Add a new way by user " + ownerUID + " and to point " + key + " IS NOT AVAILABLE");
    }
    if (ownerUID != WaysManager.M_UID) {
      this.units[ownerUID][key] = [];
    }
    await this.parseMerges(ownerUID, key, list);
    let list2 = (this.maps[ownerUID][key] = []);
    for (let a of list) {
      if (list2.length) {
        await this.drawWayPoint(ownerUID, key, a, list2[list2.length - 1]);
      }
      list2.push(a);
    }
    await this.animateWay(ownerUID, key, true, false, true);
    await this.animateWay(ownerUID, key, false);
  }
  async drawWayPoint(mUid, key, s, manageWayItem, n = true) {
    let graphicsKey = WaysManager.getGraphicsKey(s, manageWayItem);
    let mapsSkin = this.mapsSkins[mUid];
    if (mapsSkin[graphicsKey]) {
      mapsSkin[graphicsKey].pushWay(key);
      return;
    }
    let wayItem;
    let graphicsKey2 = manageWayItem ? WaysManager.getGraphicsKey(manageWayItem, s) : "";
    if (mapsSkin[graphicsKey2]) {
      mapsSkin[graphicsKey2].pushWay(key);
      return;
    }
    wayItem = new WayItem(this.view);
    let playersSkin = this.playersSkins[mUid];
    await this.view.addObject(wayItem, s, n ? playersSkin.layer : playersSkin.layerInactive);
    mapsSkin[graphicsKey] = wayItem;
    wayItem.pushWay(key);
    wayItem.draw(playersSkin, n, manageWayItem);
  }
  async removeWay(mUid, key, from = -1, s = true, a = true) {
    from = from > 0 ? from + 1 : 0;
    let mapItem = this.maps[mUid][key];
    if (mapItem) {
      if (ProcessManager.game.localMode && mUid != WaysManager.M_UID) {
        let unitItemItem;
        let unitItem = this.units[mUid][key];
        let mapItem2 = this.maps[mUid][key];
        for (let lastIndex = unitItem.length - 1; lastIndex >= 0; lastIndex--) {
          unitItemItem = unitItem[lastIndex];
          if (unitItemItem.state.isAlive() && mapItem2.indexOf(unitItemItem.guide) >= from) {
            await this.removeUnit(unitItemItem);
          }
        }
      }
      await this.animateWay(mUid, key, false, true);
      for (let lastIndex2 = mapItem.length - 1; lastIndex2 >= from; lastIndex2--) {
        if (lastIndex2) {
          await this.removeWayPoint(mUid, key, mapItem[lastIndex2], mapItem[lastIndex2 - 1]);
          await this.removeWayPoint(mUid, key, mapItem[lastIndex2 - 1], mapItem[lastIndex2]);
          await this.removeMerge(mUid, key, mapItem[lastIndex2]);
          if (a) {
            mapItem.splice(lastIndex2, 1);
          }
        }
      }
      if (!from && s) {
        if (mUid != WaysManager.M_UID) {
          delete this.units[mUid][key];
        }
        delete this.maps[mUid][key];
      }
    }
  }
  async removeWayPoint(mUid, mUid2, mapItemItem, mapItemItem2) {
    let mapsSkin = this.mapsSkins[mUid];
    let graphicsKey = WaysManager.getGraphicsKey(mapItemItem, mapItemItem2);
    let mapsSkinItem = mapsSkin[graphicsKey];
    if (mapsSkinItem) {
      mapsSkinItem.removeWay(mUid2);
      if (mapsSkinItem.isClean()) {
        await this.view.removeObject(mapsSkinItem).catch((error) => {
          Logger.warn("Error remove way point:", mapItemItem.key, mapItemItem2.key, error);
        });
        delete mapsSkin[graphicsKey];
      }
    }
  }
  async parseMerges(mUid, key, list) {
    let mapItem;
    let a;
    let map = this.maps[mUid];
    for (let index = 0; index < list.length - 1; index++) {
      a = list[index];
      for (let mapItemKey in map) {
        mapItem = map[mapItemKey];
        let index3 = mapItem.indexOf(a);
        if (
          index3 != -1 &&
          list.indexOf(mapItem[index3 - 1]) == -1 &&
          (index3 == mapItem.length - 1 || list.indexOf(mapItem[index3 + 1]) != -1) &&
          (list.indexOf(mapItem[mapItem.length - 1]) != -1 || mapItem.indexOf(list[list.length - 1]) != -1)
        ) {
          let flag = true;
          for (let index2 = index; index2 < list.length && index3 != mapItem.length - 1; index2++) {
            if (index3 == -1) {
              flag = false;
              break;
            }
            index3 = mapItem.indexOf(list[index2]);
          }
          if (flag) {
            await this.drawWayPoint(mUid, key, a);
            await this.drawWayPoint(mUid, mapItem[0].key, a);
          }
        }
      }
    }
  }
  async removeMerge(uid, mUid, mapItemItem) {
    let mapsSkinItem;
    let mapsSkin = this.mapsSkins[uid];
    let graphicsKey = WaysManager.getGraphicsKey(mapItemItem);
    mapsSkinItem = mapsSkin[graphicsKey];
    if (mapsSkinItem) {
      mapsSkinItem.removeWay(mUid);
      if (mapsSkinItem.getWays().length == 1) {
        await this.view.removeObject(mapsSkinItem);
        delete mapsSkin[graphicsKey];
      } else {
        for (let way of mapsSkinItem.getWays()) {
          let way2 = this.getWayByKey(uid, way);
          for (let way3 of mapsSkinItem.getWays()) {
            let way4 = this.getWayByKey(uid, way3);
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
  async animateWay(uid, key, i = true, s = false, a = false) {
    let wayItem;
    let way = this.getWayByKey(uid, key);
    if (!way) {
      return;
    }
    function callback(e) {
      return !!e && (i ? e.select() : e.deselect(s), true);
    }
    let mapsSkin = this.mapsSkins[uid];
    for (let index = 0; index < way.length; index++) {
      wayItem = way[index];
      if (index != 0) {
        if (!callback(mapsSkin[(key = WaysManager.getGraphicsKey(wayItem, way[index - 1]))])) {
          callback(mapsSkin[(key = WaysManager.getGraphicsKey(way[index - 1], wayItem))]);
        }
        callback(mapsSkin[(key = WaysManager.getGraphicsKey(wayItem))]);
      }
    }
    if (this.owner == uid && a) {
      let targets = this.getTargetsByWay(this.owner, way);
      for (let target of targets) {
        this.waySelector.showByTarget(target, true);
      }
    }
  }
  async sendToRemoveWay(manageWayFrom) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner, manageWayFrom);
    await ProcessManager.game
      .makeAction(ProcessManager.user.uid, GameActionMode.REMOVE_WAY, {
        id: userItem.id,
      })
      .catch((error) => Logger.warn("Error run user action:", error));
  }
  async sendToAddWay(list) {
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.owner, list[0]);
    if (!userItem) {
      throw new Error(this + " send to add way method error");
    }
    let list2 = [];
    for (let point of list) {
      list2.push({
        x: point.x,
        y: point.y,
      });
    }
    if (ProcessManager.game.localMode && this.getWayByKey(ProcessManager.user.uid, userItem.guide.key)) {
      await ProcessManager.game
        .makeAction(ProcessManager.user.uid, GameActionMode.REMOVE_WAY, {
          id: userItem.id,
        })
        .catch((error) => Logger.warn("Error run user action:", error));
    }
    await ProcessManager.game
      .makeAction(ProcessManager.user.uid, GameActionMode.ADD_WAY, {
        id: userItem.id,
        way: list2,
      })
      .catch((error2) => Logger.warn("Error run user action:", error2));
  }
  async addUnit(key, item) {
    this.units[item.owner.uid][key].push(item);
  }
  async removeUnit(unitItemItem) {
    if (!unitItemItem.destroyed) {
      await ProcessManager.game
        .makeAction(unitItemItem.owner.uid, GameActionMode.DEATH, {
          id: unitItemItem.id,
          way: true,
        })
        .catch((error) => Logger.warn("Error run user action:", error));
    }
  }
  async removeAllUserWays(mUid) {
    let map = this.maps[mUid];
    let list = [];
    for (let mapItemKey in map) {
      list.push(map[mapItemKey][0].key);
    }
    for (let t of list) {
      await this.removeWay(mUid, t);
    }
  }
  async removeAlliesWaysWithPosition(item) {
    let map = this.maps[item.owner.uid];
    for (let mapItemKey in map) {
      if (map[mapItemKey].indexOf(item.guide) != -1) {
        let userItem = ProcessManager.game.scene.getUserItemByPosition(item.owner.uid, map[mapItemKey][0]);
        ProcessManager.game
          .makeAction(item.owner.uid, GameActionMode.REMOVE_WAY, {
            id: userItem.id,
            from: 0,
          })
          .catch((error) => Logger.warn("Error run user action:", error));
      }
    }
  }
  async optimizeWaysWithPosition(uid, guide) {
    let map;
    for (let mapKey in this.maps) {
      if (mapKey == uid) {
        continue;
      }
      if (mapKey == WaysManager.M_UID) {
        if (this.manageWayFrom) {
          let manageWay = this.getManageWay();
          if (manageWay && manageWay.length) {
            await this.drawManageWayTo(manageWay[manageWay.length - 1]).catch((error) =>
              Logger.warn("Error optimize managed way:", error),
            );
          }
        }
        continue;
      }
      let a;
      let mapItem;
      let userItem;
      map = this.maps[mapKey];
      for (let mapItemKey in map) {
        mapItem = map[mapItemKey];
        if (mapItem.indexOf(guide) != -1) {
          let targets = this.getTargetsByWay(mapKey, mapItem);
          a = targets.length ? mapItem.indexOf(targets[targets.length - 1].guide) : 0;
          if (a != mapItem.length - 1) {
            userItem = ProcessManager.game.scene.getUserItemByPosition(mapKey, mapItem[0]);
            await ProcessManager.game
              .makeAction(mapKey, GameActionMode.REMOVE_WAY, {
                id: userItem.id,
                from: a,
              })
              .catch((error2) => Logger.warn("Error run user action:", error2));
          }
        }
      }
    }
  }
  getTargetsByWay(owner, list) {
    let opponentItem;
    let result = [];
    for (let a of list) {
      opponentItem = ProcessManager.game.scene.getOpponentItemByPosition(owner, a);
      if (opponentItem && (result.push(opponentItem), result.length >= GameConfig.WAY_TARGETS_MAX)) {
        break;
      }
    }
    return result;
  }
  static getGraphicsKey(e, t) {
    if (t) {
      return e + "_" + t;
    } else {
      return e.key + "_m";
    }
  }
  getWayByKey(uid, key) {
    return this.maps[uid][key];
  }
  async getUserWays(player) {
    let result = [];
    for (let mapKey in this.maps) {
      if (mapKey == player.uid) {
        for (let mapItemKey in this.maps[mapKey]) {
          result.push(this.maps[mapKey][mapItemKey]);
        }
      }
    }
    return result;
  }
  async getOpponentWays(player) {
    let result = [];
    for (let mapKey in this.maps) {
      if (mapKey != WaysManager.M_UID && !player.isFriendly(ProcessManager.game.getPlayer(mapKey))) {
        for (let mapItemKey in this.maps[mapKey]) {
          result.push(this.maps[mapKey][mapItemKey]);
        }
      }
    }
    return result;
  }
  async isUserCovered(uid, t) {
    let mapItem;
    for (let mapItemKey in this.maps[uid]) {
      mapItem = this.maps[uid][mapItemKey];
      if (mapItem.indexOf(t) != -1) {
        return true;
      }
    }
  }
  async getWayUnits(owner, key) {
    return this.units[owner][key];
  }
  async isDangerous(player, tile) {
    let mapItem;
    for (let mapKey in this.maps) {
      if (mapKey != WaysManager.M_UID && !player.isFriendly(ProcessManager.game.getPlayer(mapKey))) {
        for (let mapItemKey in this.maps[mapKey]) {
          mapItem = this.maps[mapKey][mapItemKey];
          if (mapItem.indexOf(tile) != -1) {
            return true;
          }
        }
      }
    }
    return false;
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
  static ADD_STATES = [GameItemState.BUILD, GameItemState.ACTION, GameItemState.BASE];
}
