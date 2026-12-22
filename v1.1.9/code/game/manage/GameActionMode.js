import { GameItemState } from "../scene/items/GameItemState.js";
import { WaitBehavior } from "../../../../code/game/manage/behaviors/base/WaitBehavior.js";
import { DestroyBehavior } from "./behaviors/buildings/DestroyBehavior.js";
import { BuildBehavior } from "./behaviors/buildings/BuildBehavior.js";
import { RespawnBehavior } from "./behaviors/buildings/RespawnBehavior.js";
import { TowerBehavior } from "./behaviors/buildings/TowerBehavior.js";
import { AddWayBehavior } from "./behaviors/ways/AddWayBehavior.js";
import { RemoveWayBehavior } from "./behaviors/ways/RemoveWayBehavior.js";
import { BornBehavior } from "./behaviors/base/BornBehavior.js";
import { DeathBehavior } from "./behaviors/base/DeathBehavior.js";
import { AttackBehavior } from "./behaviors/attack/AttackBehavior.js";
import { ReloadAttackBehavior } from "./behaviors/attack/ReloadAttackBehavior.js";
import { PatrolBehavior } from "./behaviors/attack/PatrolBehavior.js";
import { DamageBehavior } from "./behaviors/attack/DamageBehavior.js";
import { SwapUserBehavior } from "./behaviors/buildings/SwapUserBehavior.js";
import { MineBehavior } from "./behaviors/buildings/MineBehavior.js";
import { BulletBehavior } from "./behaviors/bullets/BulletBehavior.js";
import { MissBehavior } from "../../../../code/game/manage/behaviors/bullets/MissBehavior.js";
import { ShotBehavior } from "./behaviors/bullets/ShotBehavior.js";
import { CreateBehavior } from "../../../../code/game/manage/behaviors/base/CreateBehavior.js";
import { MineWorkBehavior } from "./behaviors/buildings/MineWorkAction.js";
import { LeaveGameBehavior } from "./behaviors/base/LeaveGameBehavior.js";
import { DestroyStoneBehavior } from "./behaviors/buildings/DestroyStoneBehavior.js";
import { DestroyTreeBehavior } from "./behaviors/buildings/DestroyTreeBehavior.js";
import { EmoBehavior } from "../../../../code/game/manage/behaviors/base/EmoBehavior.js";
export class GameActionMode {
  constructor(key, instance, icon, states) {
    this.key = key;
    this.icon = icon;
    this.states = states;
    this.instance = instance;
    GameActionMode.map[this.key] = this;
  }
  equals(other) {
    return this.key == other.key;
  }
  isStateAvailable(state) {
    if (this.states) {
      return this.states.indexOf(state) != -1;
    } else {
      return false;
    }
  }
  static getByKey(key) {
    return GameActionMode.map[key];
  }
  static map = [];
  static CREATE = new GameActionMode("create", CreateBehavior, "", []);
  static WAIT = new GameActionMode("wait", WaitBehavior, "", []);
  static DESTROY = new GameActionMode("destroy", DestroyBehavior, "gameActionsMenu_buildingsDestroy.png", [
    GameItemState.BASE,
    GameItemState.ACTION,
    GameItemState.ATTACK,
    GameItemState.MINE,
  ]);
  static DESTROY_TREE = new GameActionMode("destroy_tree", DestroyTreeBehavior, "gameActionsMenu_treesDestroy.png", [
    GameItemState.BASE,
    GameItemState.ACTION,
    GameItemState.ATTACK,
    GameItemState.MINE,
  ]);
  static DESTROY_STONE = new GameActionMode("destroy_stone", DestroyStoneBehavior, "gameActionsMenu_stoneDestroy.png", [
    GameItemState.BASE,
    GameItemState.ACTION,
    GameItemState.ATTACK,
    GameItemState.MINE,
  ]);
  static BUILD = new GameActionMode("build", BuildBehavior);
  static EMO = new GameActionMode("emo", EmoBehavior);
  static RESPAWN = new GameActionMode("respawn", RespawnBehavior);
  static BORN = new GameActionMode("born", BornBehavior);
  static TOWER = new GameActionMode("tower", TowerBehavior);
  static PATROL = new GameActionMode("patrol", PatrolBehavior);
  static ATTACK = new GameActionMode("attack", AttackBehavior);
  static RELOAD_ATTACK = new GameActionMode("reload_attack", ReloadAttackBehavior);
  static DAMAGE = new GameActionMode("damage", DamageBehavior);
  static DEATH = new GameActionMode("death", DeathBehavior);
  static SWAP_USER = new GameActionMode("swap", SwapUserBehavior);
  static MINE = new GameActionMode("mine", MineBehavior);
  static MINE_WORK = new GameActionMode("mine_work", MineWorkBehavior);
  static BULLET = new GameActionMode("bullet", BulletBehavior);
  static MISS = new GameActionMode("miss", MissBehavior);
  static SHOT = new GameActionMode("shot", ShotBehavior);
  static ADD_WAY = new GameActionMode("add_way", AddWayBehavior);
  static REMOVE_WAY = new GameActionMode("remove_way", RemoveWayBehavior, "gameActionsMenu_removeWay.png", [
    GameItemState.ACTION,
  ]);
  static LEAVE_GAME = new GameActionMode("leave", LeaveGameBehavior, "gameActionsMenu_leave.png", [
    GameItemState.BASE,
    GameItemState.ACTION,
    GameItemState.MINE,
  ]);
}
