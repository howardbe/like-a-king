import { AIBase } from "./AIBase.js";
import { Collections } from "../../collections/Collections.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { SceneConfig } from "../scene/SceneConfig.js";
import { ArrayUtils } from "../../com/valsap/utils/ArrayUtils.js";
import { GameActionMode } from "../manage/GameActionMode.js";
import { Ability } from "../manage/special/Ability.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { GameItemState } from "../scene/items/GameItemState.js";
import { EmojiCollection } from "../../collections/emoji/EmojiCollection.js";
import { BotWaysAStar } from "../ways/BotWaysAStar.js";
import { GameConfig } from "../GameConfig.js";
import { ProcessManager } from "../../main/ProcessManager.js";
const Point = PIXI.Point;
export class TutorialBot2 extends AIBase {
  constructor(id, game) {
    let player;
    let card;
    super(id.uid, game);
    this.scenaryStep = 0;
    this.mySafeZone = [];
    this.opTowerZone = [];
    this.mirrowWays = [];
    this.opWayZone = [];
    this.dangerWays = [];
    this.userWays = [];
    this.freeBarracks = [];
    this.structures = {};
    this.queue = [];
    this.towerZonePattern = [];
    this.buildings = {};
    this.cards = {};
    for (let playerKey in game.players) {
      player = game.players[playerKey];
      if (player.isNeutral()) {
        continue;
      }
      let deckItem;
      this.buildings = {};
      for (let deckItemKey in player.deck) {
        deckItem = player.deck[deckItemKey];
        card = Collections.cards.getById(deckItemKey, deckItem.lvl);
        this.buildings[card.cardType.key] = 0;
        if (player.uid == this.player.uid) {
          this.structures[card.cardType.key] = card;
          this.cards[card.id] = deckItem;
        }
        if (card.cardType.equals(CardType.TOWER) && card.attackRange) {
          let e = Math.floor(card.attackRange / SceneConfig.CELL_SIZE);
          for (let value = -e; value < e; value++) {
            for (let value2 = -e; value2 < e; value2++) {
              this.towerZonePattern.push(new Point(value, value2));
            }
          }
        }
      }
    }
  }
  async init() {
    let player;
    this.scenary = ArrayUtils.getRandom(AIScenary.LIST);
    this.delayer = Infinity;
    this.castle = (await this.game.scene.getUserItemsByType(this.player.uid, CardType.CASTLE))[0];
    this.emoPack = Collections.emoji.getPack(this.player.race);
    this.checkScenary = true;
    for (let playerKey in this.game.players) {
      player = this.game.players[playerKey];
      if (!player.isNeutral() && !player.isFriendly(this.player)) {
        this.targets.push((await this.game.scene.getUserItemsByType(playerKey, CardType.CASTLE))[0]);
      }
    }
  }
  async onTick(deltaMs, clientSession) {
    let now = Date.now();
    if (this.delayer < now || !isFinite(this.delayer)) {
      let queueItem;
      for (let lastIndex = this.queue.length - 1; lastIndex >= 0; lastIndex--) {
        queueItem = this.queue[lastIndex];
        if (!(queueItem.time > now)) {
          if (await queueItem.method(queueItem.data)) {
            this.queue.splice(lastIndex, 1);
            if (queueItem.scenary) {
              this.scenaryStep++;
              if (this.scenaryStep >= this.scenary.list.length) {
                this.scenaryStep = -1;
              } else {
                this.checkScenary = true;
                if (this.scenaryStep == 1) {
                  await this.getAction(1, this.showEmo, TutorialBot2.SHOW_EMO_DELAY, false, {
                    emo: ArrayUtils.getRandom(TutorialBot2.EMO_FUN),
                  });
                }
              }
            }
            this.delayer += Math.floor(TutorialBot2.DELAYER_SHIFT + Math.random() * TutorialBot2.DELAYER_SHIFT);
            return;
          }
          if (!queueItem.required && !queueItem.scenary) {
            this.queue.splice(lastIndex, 1);
          }
        }
      }
      this.delayer += Math.floor(TutorialBot2.DELAYER_SHIFT + Math.random() * TutorialBot2.DELAYER_SHIFT);
      if (this.scenaryStep != -1 && this.checkScenary) {
        let listItem = this.scenary.list[this.scenaryStep];
        if (!this.getPriceByType(listItem)) {
          return;
        }
        switch (listItem) {
          case CardType.MINE:
            if (!this.isMineAble) {
              return;
            }
            await this.getAction(1, this.buildMine, TutorialBot2.BUILD_MINE_DELAY, true, null, true);
            break;
          case CardType.TOWER:
            if (!this.isTowerAble) {
              return;
            }
            await this.getAction(1, this.buildTower, TutorialBot2.BUILD_TOWER_DELAY_DELAYED, true, null, true);
            break;
          case CardType.MELEE:
          case CardType.RANGE:
            if (!this.isBarracksAble) {
              return;
            }
            await this.getAction(1, this.buildBarracks, TutorialBot2.BUILD_BARRACKS_DELAY, true, listItem, true);
        }
        this.checkScenary = false;
        return;
      }
    }
  }
  async getAction(e, method, delay, required, data, scenary = false) {
    if (Math.random() > e) {
      return;
    }
    let aiDelayed;
    method = method.bind(this);
    aiDelayed = new AIDelayed(method, delay, required, data, scenary);
    if (aiDelayed.time < this.delayer) {
      this.delayer = aiDelayed.time;
    }
    this.queue.push(aiDelayed);
  }
  async onAction(gameActionData, gameActionData2) {
    switch (gameActionData2.mode) {
      case GameActionMode.EMO:
        if (!gameActionData.owner.isFriendly(this.player)) {
          await this.getAction(0.25, this.showEmo, TutorialBot2.SHOW_EMO_DELAY, true, {
            emo: ArrayUtils.getRandom(TutorialBot2.EMO_FUN),
          });
        }
        break;
      case GameActionMode.BUILD:
        if (!gameActionData.owner.isFriendly(this.player)) {
          await this.regTarget(gameActionData);
          if (gameActionData.structure.cardType.equals(CardType.MINE)) {
            this.isMineAble = true;
          } else if (gameActionData.structure.cardType.equals(CardType.RANGE)) {
            this.isBarracksAble = true;
          }
        }
        if (this.isOwnItem(gameActionData)) {
          await this.addToFreeBarracks(gameActionData);
          this.buildings[gameActionData.structure.cardType.key]++;
        }
        break;
      case GameActionMode.DESTROY:
        if (gameActionData.owner.isFriendly(this.player)) {
          if (this.isOwnItem(gameActionData)) {
            await this.removeFromFreeBarracks(gameActionData);
            this.buildings[gameActionData.structure.cardType.key]--;
          }
        } else {
          await this.remTarget(gameActionData);
        }
        break;
      case GameActionMode.ADD_WAY:
        if (this.isOwnItem(gameActionData)) {
          await this.removeFromFreeBarracks(gameActionData);
        } else {
          this.isWayAble = true;
          this.isTowerAble = true;
        }
        break;
      case GameActionMode.REMOVE_WAY:
        if (this.isOwnItem(gameActionData)) {
          await this.addToFreeBarracks(gameActionData);
        }
        break;
      case GameActionMode.DAMAGE:
        if (
          gameActionData.structure.cardType.equals(CardType.CASTLE) &&
          this.isOwnItem(gameActionData) &&
          gameActionData.hp + gameActionData2.getParam("value") == gameActionData.structure.hp
        ) {
          await this.getAction(1, this.showEmo, TutorialBot2.SHOW_EMO_DELAY, true, {
            emo: ArrayUtils.getRandom(TutorialBot2.EMO_BAD),
          });
        }
        break;
      case GameActionMode.DEATH:
        if (this.isOwnItem(gameActionData)) {
          this.buildings[gameActionData.structure.cardType.key]--;
        }
        if (gameActionData.structure.cardType.equals(CardType.TOWER)) {
          if (this.isOwnItem(gameActionData)) {
            await this.getAction(0.3, this.showEmo, TutorialBot2.SHOW_EMO_DELAY, true, {
              emo: ArrayUtils.getRandom(TutorialBot2.EMO_BAD),
            });
          } else {
            await this.getAction(0.1, this.showEmo, TutorialBot2.SHOW_EMO_DELAY, true, {
              emo: ArrayUtils.getRandom(TutorialBot2.EMO_FUN),
            });
            await this.getAction(1, this.makePath, TutorialBot2.ADD_WAY_DELAY, false);
          }
        } else if (this.isOwnItem(gameActionData)) {
          await this.removeFromFreeBarracks(gameActionData);
        }
        if (!gameActionData.owner.isFriendly(this.player)) {
          await this.remTarget(gameActionData);
        }
    }
  }
  async regTarget(gameActionData) {
    if (!gameActionData.structure.cardType.equals(CardType.DECOR)) {
      this.targets.push(gameActionData);
    }
  }
  async remTarget(gameActionData) {
    let index = this.targets.indexOf(gameActionData);
    if (index != -1) {
      this.targets.splice(index, 1);
    }
  }
  async makeZones() {
    let player;
    let userItems;
    let isFriendly;
    let flag;
    this.mySafeZone = [];
    this.dangerWays = [];
    this.opTowerZone = [];
    for (let playerKey in this.game.players) {
      player = this.game.getPlayer(playerKey);
      if (
        !player.isNeutral() &&
        ((flag = false),
        (isFriendly = this.player.isFriendly(player)),
        (userItems = await this.game.scene.getUserItemsByType(playerKey, CardType.TOWER)),
        userItems.length)
      ) {
        let userItem = userItems[0];
        for (userItem of userItems) {
          if (userItem.space) {
            if (isFriendly) {
              this.mySafeZone = this.mySafeZone.concat(userItem.space);
            } else {
              this.opTowerZone = this.opTowerZone.concat(userItem.space);
            }
          }
        }
      }
    }
  }
  async makeWays() {
    this.dangerWays = [];
    this.opWayZone = [];
    this.mirrowWays = [];
    this.userWays = await this.game.waysManager.getUserWays(this.player);
    let opponentWayItem;
    let wayUnits;
    let owner;
    let opponentWayItem2;
    let a;
    let value;
    let list;
    let opponentWays = await this.game.waysManager.getOpponentWays(this.player);
    let list2 = [];
    for (let opponentWay of opponentWays) {
      opponentWayItem2 = opponentWay[0];
      owner = await this.game.scene.getOwnerByTile(opponentWayItem2);
      a = 0;
      list = [opponentWay[0]];
      for (
        let index = 1;
        index < opponentWay.length &&
        ((opponentWayItem = opponentWay[index]), !(await this.game.scene.getItemByPosition(opponentWayItem)));
        index++
      ) {
        this.opWayZone.push(opponentWayItem);
        list.push(opponentWayItem);
        if (await this.game.waysManager.isUserCovered(this.player.uid, opponentWayItem)) {
          a++;
        }
        if (this.mySafeZone.indexOf(opponentWayItem) != -1) {
          a++;
        }
      }
      wayUnits = await this.game.waysManager.getWayUnits(owner, opponentWayItem2.key);
      if (wayUnits && ((wayUnits.length && list.indexOf(wayUnits[0].guide) > list.length / 2) || wayUnits.length > 3)) {
        a -= wayUnits.length;
      }
      this.mirrowWays = this.mirrowWays.concat(list);
      value = a / list.length;
      if (!(a / list.length > 0.5)) {
        list2.push({
          pts: list,
          list: list,
        });
      }
    }
    list2.sort(TutorialBot2.sortDangerWaysByCoef);
    for (let e of list2) {
      this.dangerWays.push(e.list);
    }
    for (let userWay of this.userWays) {
      this.mirrowWays = this.mirrowWays.concat(userWay);
    }
  }
  static sortDangerWaysByCoef(e, t) {
    if (e.pts < t.pts) {
      return 1;
    } else if (e.pts > t.pts) {
      return -1;
    } else {
      return 0;
    }
  }
  async buildTower(point) {
    if (!this.player.isCoinsEnough(this.getPriceByType(CardType.TOWER))) {
      return false;
    }
    await this.makeZones().catch((error) => {
      Logger.warn("Make zones error:", error);
    });
    await this.makeWays().catch((error2) => {
      Logger.warn("Make ways error:", error2);
    });
    let structure = this.structures[CardType.TOWER.key];
    if (point) {
      if (
        (await this.game.scene.isBuildAvailableOnPoint(this.player.uid, point)) &&
        !(await this.game.waysManager.isUserCovered(this.player.uid, point))
      ) {
        await this.doAction(GameActionMode.BUILD, {
          x: point.x,
          y: point.y,
          id: structure.id,
        });
      } else {
        let list = [];
        let list2 = await this.game.scene.grid.get8Neighbors(point.x, point.y);
        for (point of list2) {
          if (
            (await this.game.scene.isBuildAvailableOnPoint(this.player.uid, point)) &&
            !(await this.game.waysManager.isUserCovered(this.player.uid, point))
          ) {
            list.push(point);
          }
        }
        if (!list.length) {
          return false;
        }
        list.sort(this.sortFarFromCastle.bind(this));
        point = list[0];
        await this.doAction(GameActionMode.BUILD, {
          x: point.x,
          y: point.y,
          id: structure.id,
        });
      }
      return true;
    }
    {
      if (!this.opWayZone.length) {
        return false;
      }
      let opWayZoneItem;
      let list3;
      let opWayZone = this.opWayZone;
      let list4 = [];
      let list5 = [];
      let list6 = [];
      let list7 = [];
      for (let index = 0; index < opWayZone.length; index++) {
        opWayZoneItem = opWayZone[index];
        if (this.mySafeZone.indexOf(opWayZoneItem) == -1) {
          list3 = await this.game.scene.grid.get8Neighbors(opWayZoneItem.x, opWayZoneItem.y);
          for (opWayZoneItem of list3) {
            if (list5.indexOf(opWayZoneItem) == -1) {
              list5.push(opWayZoneItem);
              if (await this.game.scene.isBuildAvailableOnPoint(this.id, opWayZoneItem)) {
                if (!(await this.game.waysManager.isUserCovered(this.player.uid, opWayZoneItem))) {
                  if (await this.game.waysManager.isDangerous(this.player, opWayZoneItem)) {
                    list7.push(opWayZoneItem);
                  } else {
                    list6.push(opWayZoneItem);
                  }
                }
              } else {
                let item = await this.game.scene.getItemByPosition(opWayZoneItem);
                if (item && item.structure.cardType.equals(CardType.DECOR) && item.owner.uid == this.player.uid) {
                  list4.push(item);
                }
              }
            }
          }
          if (list6.length) {
            break;
          }
        }
      }
      if (!list6.length) {
        list6 = list7;
      }
      if (!list6.length) {
        return false;
      }
      list6.sort(this.sortFarFromCastle.bind(this));
      opWayZoneItem = list6[0];
      let structure2 = this.structures[CardType.TOWER.key];
      await this.doAction(GameActionMode.BUILD, {
        x: opWayZoneItem.x,
        y: opWayZoneItem.y,
        id: structure2.id,
      });
      return true;
    }
  }
  async destroyItem(item) {
    return (
      !!this.player.isCoinsEnough(item.structure.destroyPrice) &&
      !!this.isOwnItem(item) &&
      GameActionMode.DESTROY.states.indexOf(item.state) != -1 &&
      !(
        await this.doAction(GameActionMode.DESTROY, {
          id: item.id,
        }),
        0
      )
    );
  }
  sortFarFromCastle(e, t) {
    let dx = Math.abs(e.x - this.castle.guide.x);
    let dx2 = Math.abs(t.x - this.castle.guide.x);
    if (dx > dx2) {
      return -1;
    } else if (dx2 < dx) {
      return 1;
    } else {
      return 0;
    }
  }
  async showEmo(emo) {
    return (
      !!this.castle.state.isAlive() &&
      (await this.doAction(GameActionMode.EMO, {
        id: this.castle.id,
        emo: emo.emo,
        pack: this.emoPack.id,
      }),
      true)
    );
  }
  async buildMine() {
    if (!this.player.isCoinsEnough(this.getPriceByType(CardType.MINE))) {
      return;
    }
    let list;
    list =
      this.castle.guide.x < this.game.structure.dimension.x / 2
        ? TutorialBot2.MINE_POSITIONS.l
        : TutorialBot2.MINE_POSITIONS.r;
    let tile;
    let random;
    let list2 = [];
    let list3 = [];
    for (let point of list) {
      tile = this.game.scene.grid.getTile(this.castle.guide.x + point.x, this.castle.guide.y + point.y);
      if (await this.game.scene.isBuildAvailableOnPoint(this.player.uid, tile)) {
        if (await this.game.waysManager.isUserCovered(this.player.uid, tile)) {
          continue;
        }
        if ((await this.game.waysManager.isDangerous(this.player, tile)) || this.opTowerZone.indexOf(tile) != -1) {
          list3.push(tile);
        } else {
          list2.push(tile);
        }
      }
    }
    if (!list2.length) {
      list2 = list3;
    }
    if (!list2.length) {
      return;
    }
    random = ArrayUtils.getRandom(list2);
    let structure = this.structures[CardType.MINE.key];
    await this.doAction(GameActionMode.BUILD, {
      x: random.x,
      y: random.y,
      id: structure.id,
    });
    return true;
  }
  async buildBarracks(e) {
    if (!this.player.isCoinsEnough(this.getPriceByType(e))) {
      return;
    }
    let list;
    await this.makeZones().catch((error) => {
      Logger.warn("Make zones error:", error);
    });
    await this.makeWays().catch((error2) => {
      Logger.warn("Make ways error:", error2);
    });
    list =
      this.castle.guide.x < this.game.structure.dimension.x / 2
        ? TutorialBot2.BARRACKS_POSITIONS.l
        : TutorialBot2.BARRACKS_POSITIONS.r;
    let tile;
    let botWaysAStar;
    let point;
    let flag;
    let list2 = [];
    let list3 = [];
    for (let point2 of list) {
      tile = this.game.scene.grid.getTile(this.castle.guide.x + point2.x, this.castle.guide.y + point2.y);
      if (tile && (await this.game.scene.isBuildAvailableOnPoint(this.player.uid, tile))) {
        if (await this.game.waysManager.isUserCovered(this.player.uid, tile)) {
          continue;
        }
        if ((await this.game.waysManager.isDangerous(this.player, tile)) || this.opTowerZone.indexOf(tile) != -1) {
          list3.push(tile);
        } else {
          list2.unshift(tile);
        }
      }
    }
    if (!list2.length) {
      list2 = list3;
    }
    ArrayUtils.shuffle(list2);
    for (point of list2) {
      botWaysAStar = new BotWaysAStar(
        this.player,
        this.mirrowWays,
        [],
        [],
        this.game.scene.grid,
        point,
        this.targets[0].guide,
        this.game,
      );
      if (await botWaysAStar.findPath()) {
        flag = true;
        break;
      }
    }
    if (!flag) {
      await this.getAction(0.5, this.showEmo, TutorialBot2.SHOW_EMO_DELAY, true, {
        emo: ArrayUtils.getRandom(TutorialBot2.EMO_BAD),
      });
      return true;
    }
    let structure = this.structures[e.key];
    await this.doAction(GameActionMode.BUILD, {
      x: point.x,
      y: point.y,
      id: structure.id,
    });
    return true;
  }
  async addToFreeBarracks(gameActionData) {
    if (
      gameActionData.structure.unit &&
      !gameActionData.state.equals(GameItemState.DESTROY) &&
      gameActionData.state.isAlive() &&
      this.freeBarracks.indexOf(gameActionData) == -1
    ) {
      this.freeBarracks.push(gameActionData);
      await this.getAction(1, this.makePath, TutorialBot2.ADD_WAY_DELAY, true);
    }
  }
  async removeFromFreeBarracks(gameActionData) {
    if (!gameActionData.structure.unit) {
      return;
    }
    let index = this.freeBarracks.indexOf(gameActionData);
    if (index != -1) {
      this.freeBarracks.splice(index, 1);
    }
  }
  async makePath() {
    if (!this.targets.length || !this.isWayAble) {
      return !this.freeBarracks.length;
    }
    let freeBarrack2;
    let list;
    let userItem;
    let flag = false;
    function n(point, point2) {
      let value = Math.abs(point.x - freeBarrack2.x) + Math.abs(point.y - freeBarrack2.y);
      let value2 = Math.abs(point2.x - freeBarrack2.x) + Math.abs(point2.y - freeBarrack2.y);
      if (value < value2) {
        return -1;
      } else if (value > value2) {
        return 1;
      } else {
        return 0;
      }
    }
    for (let freeBarrack of this.freeBarracks) {
      if (freeBarrack.state.equals(GameItemState.BASE)) {
        let pathTo;
        let pathTo2;
        list = this.targets.concat();
        freeBarrack2 = freeBarrack;
        if (!flag) {
          await this.makeZones().catch((error) => {
            Logger.warn("Make zones error:", error);
          });
          await this.makeWays().catch((error2) => {
            Logger.warn("Make ways error:", error2);
          });
          flag = true;
        }
        if (
          (freeBarrack.structure.cardType.equals(CardType.MELEE) && Math.random() < 0.8) ||
          (freeBarrack.structure.cardType.equals(CardType.RANGE) && Math.random() < 0.2)
        ) {
          if (Math.random() < 0.6) {
            userItem = (await this.game.scene.getUserItemsByType(list[0].owner.uid, CardType.CASTLE))[0];
            pathTo = await this.makePathTo(freeBarrack.guide, userItem.guide);
            if (pathTo) {
              list.splice(list.indexOf(userItem), 1);
            }
          } else {
            list.sort(n);
            userItem = list.shift();
            if (Math.random() < 0.1) {
              pathTo = await this.makePathTo(freeBarrack.guide, userItem.guide);
            }
          }
        } else if (this.dangerWays.length) {
          function m(list3, list4) {
            let point3 = list3[list3.length - 1];
            let point4 = list4[list4.length - 1];
            let value3 = Math.abs(point3.x - freeBarrack.guide.x) + Math.abs(point3.y - freeBarrack.guide.y);
            let value4 = Math.abs(point4.x - freeBarrack.guide.x) + Math.abs(point4.y - freeBarrack.guide.y);
            if (value3 < value4) {
              return -1;
            } else if (value3 > value4) {
              return 1;
            } else {
              return 0;
            }
          }
          let dangerWay;
          let pathToItem;
          this.dangerWays.sort(m);
          for (dangerWay of this.dangerWays) {
            for (
              let lastIndex = dangerWay.length - 1;
              lastIndex >= 0 &&
              ((pathTo = await this.makePathTo(freeBarrack.guide, dangerWay[lastIndex], [], [])), !pathTo);
              lastIndex--
            );
            if (pathTo) {
              break;
            }
          }
          if (pathTo) {
            let pathToItem2;
            for (let index = 0; index < pathTo.length; index++) {
              pathToItem = pathTo[index];
              if (dangerWay.indexOf(pathToItem) != -1) {
                pathToItem2 = pathToItem;
                pathTo.splice(index, pathTo.length);
                break;
              }
            }
            for (let index3 = dangerWay.indexOf(pathToItem2); index3 >= 0; index3--) {
              pathTo.push(dangerWay[index3]);
            }
            userItem = await this.game.scene.getItemByPosition(pathTo[pathTo.length - 1]);
            if (userItem) {
              list.splice(list.indexOf(userItem), 1);
            }
          }
        }
        if (!pathTo) {
          while (!pathTo && list.length) {
            userItem = list.shift();
            if (!userItem.getAbility(Ability.RETURN.id) || Math.random() < 0.1) {
              pathTo = await this.makePathTo(freeBarrack2.guide, userItem.guide);
            }
          }
          if (!pathTo || !pathTo.length) {
            await this.getAction(1, this.destroyItem, TutorialBot2.DESTROY_DELAY, false, freeBarrack);
            return;
          }
        }
        pathTo.unshift(freeBarrack.guide);
        for (
          let index2 = 1;
          index2 < GameConfig.WAY_TARGETS_MAX &&
          list.length &&
          (!userItem.structure.cardType.equals(CardType.CASTLE) || !(Math.random() < 0.8));
          index2++
        ) {
          if (pathTo.indexOf(list[0].guide) != -1 || (userItem.getAbility(Ability.RETURN.id) && Math.random() < 0.9)) {
            list.shift();
          } else {
            freeBarrack2 = userItem;
            list.sort(n);
            userItem = list.shift();
            pathTo2 = await this.makePathTo(freeBarrack2.guide, userItem.guide, pathTo);
            if (pathTo2) {
              if (pathTo2.length > pathTo.length / 2) {
                break;
              }
              pathTo = pathTo.concat(pathTo2);
            }
          }
        }
        let list2 = [];
        for (let pathToItem3 of pathTo) {
          await list2.push({
            x: pathToItem3.x,
            y: pathToItem3.y,
          });
        }
        await this.doAction(GameActionMode.ADD_WAY, {
          id: freeBarrack.id,
          way: list2,
        });
        return true;
      }
    }
    return false;
  }
  async makePathTo(guide, guide2, disbledPoints = [], negativePoints = []) {
    let botWaysAStar = new BotWaysAStar(
      this.player,
      this.mirrowWays,
      negativePoints,
      disbledPoints,
      this.game.scene.grid,
      guide,
      guide2,
      this.game,
    );
    await botWaysAStar.findPath().catch((error) => {
      Logger.warn("Error making AI path", error);
    });
    return botWaysAStar.path;
  }
  async doAction(build, params) {
    await ProcessManager.game
      .makeAction(this.player.uid, build, params)
      .catch((error) => Logger.warn("Error run user action:", error));
  }
  getPriceByType(type) {
    let count = this.getCountByType(type);
    return this.structures[type.key].buildPrice * (count + 1);
  }
  getCountByType(type) {
    if (type.equals(CardType.RANGE) || type.equals(CardType.MELEE)) {
      return this.buildings[CardType.RANGE.key] + this.buildings[CardType.MELEE.key];
    } else {
      return this.buildings[type.key];
    }
  }
  isOwnItem(gameActionData) {
    return this.player.uid == gameActionData.owner.uid;
  }
  static DELAYER_SHIFT = 1000;
  static EMO_BAD = [EmojiCollection.ANGRY_ID, EmojiCollection.CRY_ID];
  static EMO_FUN = [EmojiCollection.RESPECT_ID, EmojiCollection.SMILE_ID];
  static EMO_ALL = [
    EmojiCollection.ANGRY_ID,
    EmojiCollection.CRY_ID,
    EmojiCollection.RESPECT_ID,
    EmojiCollection.SMILE_ID,
  ];
  static MINE_POSITIONS = {
    l: [
      new Point(-2, -2),
      new Point(-1, -2),
      new Point(0, -2),
      new Point(1, -2),
      new Point(-2, -1),
      new Point(-1, -1),
      new Point(0, -1),
      new Point(1, -1),
      new Point(-2, 0),
      new Point(-1, 0),
      new Point(1, 0),
      new Point(-2, 1),
      new Point(-1, 1),
      new Point(0, 1),
      new Point(1, 1),
      new Point(-2, 2),
      new Point(-1, 2),
      new Point(0, 2),
      new Point(1, 2),
    ],
    r: [
      new Point(2, -2),
      new Point(1, -2),
      new Point(1, -2),
      new Point(2, -1),
      new Point(1, -1),
      new Point(1, -1),
      new Point(2, 0),
      new Point(1, 0),
      new Point(2, 1),
      new Point(1, 1),
      new Point(0, 1),
      new Point(2, 2),
      new Point(1, 2),
      new Point(0, 2),
    ],
  };
  static BARRACKS_POSITIONS = {
    l: [new Point(1, -1), new Point(1, 1), new Point(1, -2), new Point(1, 2)],
    r: [new Point(-1, -1), new Point(-1, 1), new Point(-1, -2), new Point(-1, 2)],
  };
  static BUILD_MINE_DELAY = [1000, 1000];
  static BUILD_TOWER_DELAY_DELAYED = [1000, 1000];
  static BUILD_BARRACKS_DELAY = [1000, 1000];
  static SHOW_EMO_DELAY = [2000, 4000];
  static DESTROY_DELAY = [1500, 2500];
  static ADD_WAY_DELAY = [2000, 3500];
}
export class AIScenary {
  constructor(...list) {
    this.list = list;
  }
  static LIST = [new AIScenary(CardType.MINE, CardType.MELEE, CardType.TOWER, CardType.RANGE)];
}
export class AIDelayed {
  constructor(method, delay, required, data, scenary) {
    this.method = method;
    this.delay = delay;
    this.required = required;
    this.data = data;
    this.scenary = scenary;
    this.refreshTime();
  }
  refreshTime() {
    this.time =
      ProcessManager.game.clientSession + Math.floor(this.delay[0] + Math.random() * (this.delay[1] - this.delay[0]));
  }
}
