import { GameItemState } from "../scene/items/GameItemState.js";
import { WaitBehavior } from "./behaviors/base/WaitBehavior.js";
import { DestroyBehavior } from "./behaviors/build/DestroyBehavior.js";
import { BuildBehavior } from "./behaviors/build/BuildBehavior.js";
import { RespawnBehavior } from "./behaviors/respawn/RespawnBehavior.js";
import { TowerBehavior } from "./behaviors/finder/TowerBehavior.js";
import { AddWayBehavior } from "./behaviors/ways/AddWayBehavior.js";
import { RemoveWayBehavior } from "./behaviors/ways/RemoveWayBehavior.js";
import { BornBehavior } from "./behaviors/respawn/BornBehavior.js";
import { DeathBehavior } from "./behaviors/base/DeathBehavior.js";
import { AttackBehavior } from "./behaviors/attack/AttackBehavior.js";
import { ReloadAttackBehavior } from "./behaviors/attack/ReloadAttackBehavior.js";
import { PatrolBehavior } from "./behaviors/finder/PatrolBehavior.js";
import { DamageBehavior } from "./behaviors/attack/DamageBehavior.js";
import { SwapUserBehavior } from "./behaviors/base/SwapUserBehavior.js";
import { MineBehavior } from "./behaviors/mine/MineBehavior.js";
import { BulletBehavior } from "./behaviors/bullets/BulletBehavior.js";
import { MissBehavior } from "./behaviors/bullets/MissBehavior.js";
import { ShotBehavior } from "./behaviors/bullets/ShotBehavior.js";
import { CreateBehavior } from "./behaviors/base/CreateBehavior.js";
import { MineProcessBehavior } from "./behaviors/mine/MineProcessBehavior.js";
import { LeaveGameBehavior } from "./behaviors/base/LeaveGameBehavior.js";
import { DestroyStoneBehavior } from "./behaviors/build/DestroyStoneBehavior.js";
import { DestroyTreeBehavior } from "./behaviors/build/DestroyTreeBehavior.js";
import { EmoBehavior } from "./behaviors/base/EmoBehavior.js";
import { MineStartBehavior } from "./behaviors/mine/MineStartBehavior.js";
import { DestroyCompleteBehavior } from "./behaviors/build/DestroyCompleteBehavior.js";
import { StartAttackBehavior } from "./behaviors/attack/StartAttackBehavior.js";
import { EndAttackBehavior } from "./behaviors/attack/EndAttackBehavior.js";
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
    return !!this.states && this.states.indexOf(state) != -1;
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
  ]);
  static DESTROY_TREE = new GameActionMode("destroy_tree", DestroyTreeBehavior, "gameActionsMenu_treesDestroy.png", [
    GameItemState.BASE,
    GameItemState.ACTION,
    GameItemState.ATTACK,
  ]);
  static DESTROY_STONE = new GameActionMode("destroy_stone", DestroyStoneBehavior, "gameActionsMenu_stoneDestroy.png", [
    GameItemState.BASE,
    GameItemState.ACTION,
    GameItemState.ATTACK,
  ]);
  static DESTROY_COMPLETE = new GameActionMode("destroy_complete", DestroyCompleteBehavior);
  static BUILD = new GameActionMode("build", BuildBehavior);
  static EMO = new GameActionMode("emo", EmoBehavior);
  static RESPAWN = new GameActionMode("respawn", RespawnBehavior);
  static BORN = new GameActionMode("born", BornBehavior);
  static TOWER = new GameActionMode("tower", TowerBehavior);
  static PATROL = new GameActionMode("patrol", PatrolBehavior);
  static ATTACK = new GameActionMode("attack", AttackBehavior);
  static END_ATTACK = new GameActionMode("end_attack", EndAttackBehavior);
  static START_ATTACK = new GameActionMode("start_attack", StartAttackBehavior);
  static RELOAD_ATTACK = new GameActionMode("reload_attack", ReloadAttackBehavior);
  static DAMAGE = new GameActionMode("damage", DamageBehavior);
  static DEATH = new GameActionMode("death", DeathBehavior);
  static SWAP = new GameActionMode("swap", SwapUserBehavior);
  static MINE = new GameActionMode("mine", MineBehavior);
  static MINE_START = new GameActionMode("mine_start", MineStartBehavior);
  static MINE_PROCESS = new GameActionMode("mine_process", MineProcessBehavior);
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
    GameItemState.CASTLE_START,
  ]);
}
