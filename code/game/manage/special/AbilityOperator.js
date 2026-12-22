import { GameActionMode } from "../GameActionMode.js";
import { GameConfig } from "../../GameConfig.js";
import { GameItemState } from "../../scene/items/GameItemState.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { Ability } from "./Ability.js";
import { SceneConfig } from "../../scene/SceneConfig.js";
export class AbilityOperator {
  constructor(game) {
    this.game = game;
  }
  async makeCritical(item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.CRITICAL.id];
    if (!abilityItem || Math.random() > abilityItem.ch) {
      return value;
    }
    let a = this.prepareData(params);
    value = Math.floor(value * abilityItem.val);
    a[abilityItem.t] = {
      from: item.id,
      val: abilityItem.val,
    };
    return value;
  }
  async makeSplashAttack(item2, item, value, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item2 || !item) {
      return;
    }
    let abilityItem = item2.structure.ability[Ability.SPLASH.id];
    if (abilityItem) {
      return this.makeSplash(abilityItem.t, item2, item, value, abilityItem.dist, params);
    } else {
      return undefined;
    }
  }
  async makeDeathSplash(item, item2, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item || !item2) {
      return;
    }
    let abilityItem = item2.structure.ability[Ability.DEATH_SPLASH.id];
    if (abilityItem) {
      return this.makeSplash(abilityItem.t, item, item2, abilityItem.damage, abilityItem.dist, params);
    } else {
      return undefined;
    }
  }
  async makeSplash(e, item2, item, s, dist, params) {
    if (!this.game.localMode) {
      return;
    }
    let itemsToSplash;
    let list = [item2, item];
    let list2 = await this.game.scene.grid.get8Neighbors(item.guide.x, item.guide.y);
    itemsToSplash = await this.checkItemsToSplash(item.guide, s, dist, item2, item, list);
    for (let e of list2) {
      if (itemsToSplash) {
        await this.checkItemsToSplash(e, s, dist, item2, item, list);
      } else {
        itemsToSplash = await this.checkItemsToSplash(e, s, dist, item2, item, list);
      }
    }
    if (itemsToSplash) {
      this.prepareData(params)[e] = 1;
    }
  }
  async checkItemsToSplash(tile, t, dist, item4, item3, list) {
    if (!this.game.localMode) {
      return false;
    }
    let item2;
    let dx;
    let dy;
    let flag;
    for (let item of tile.items) {
      if (item.owner) {
        item2 = item;
        if (list.indexOf(item2) != -1) {
          continue;
        }
        list.push(item2);
        if (!item2.owner.isFriendly(item4.owner) && item2.state.isAlive() && isFinite(item2.hp)) {
          dx = item3.x - item2.x;
          dy = item3.y - item2.y;
          if (Math.sqrt(dx * dx + dy * dy) < dist) {
            await this.game.makeAction(item4.owner.uid, GameActionMode.DAMAGE, {
              id: item2.id,
              value: t,
              from: item3.id,
            });
            flag = true;
          }
        }
      }
    }
    return flag;
  }
  async makeBerserk(item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.BERSERK.id];
    if (abilityItem) {
      if (item.hp < item.structure.hp * abilityItem.hp) {
        value += Math.floor(value * abilityItem.val) - value;
        this.prepareData(params)[abilityItem.t] = {
          from: item.id,
          val: abilityItem.val,
        };
      }
      return value;
    } else {
      return value;
    }
  }
  async makeMarauder(item2, item, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item2 || !item || !item.isBuild()) {
      return;
    }
    let abilityItem = item2.structure.ability[Ability.MARADEUR.id];
    if (!abilityItem) {
      return;
    }
    let a = item.owner.getCoins() > abilityItem.val ? abilityItem.val : item.owner.getCoins();
    if (a) {
      item.owner.spendCoins(a);
      item2.owner.appendCoins(a);
      this.prepareData(params)[abilityItem.t] = {
        from: item2.id,
        uid: item2.owner.uid,
        val: a,
      };
    }
  }
  async makeVampire(item2, item, value, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item2 || !item) {
      return;
    }
    let abilityItem = item2.structure.ability[Ability.VAMPIRE.id];
    if (abilityItem && !item.isBuild() && item.hp - value <= 0) {
      let t = Math.floor((item2.structure.hp * abilityItem.val) / 100);
      item2.onHeal(t);
      this.prepareData(params)[abilityItem.t] = {
        from: item2.id,
        uid: item2.owner.uid,
        val: t,
      };
    }
  }
  async makeReturn(item2, item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item2 || !item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.RETURN.id];
    if (!abilityItem) {
      return value;
    }
    if (item2 && item2.state.isAlive()) {
      let r = Math.floor(value * abilityItem.val);
      value = value > r ? value - r : 0;
      await this.game.makeAction(item.owner.uid, GameActionMode.DAMAGE, {
        id: item2.id,
        value: r,
        from: item,
        target: item2,
      });
      this.prepareData(params)[abilityItem.t] = r;
    }
    return value;
  }
  async makeAllyDef(item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.ALLYDEF.id];
    if (abilityItem) {
      if ((await this.game.scene.getOwnerByTile(item.guide)) == item.owner.uid) {
        value -= Math.floor(value * abilityItem.val);
        this.prepareData(params)[abilityItem.t] = abilityItem.val;
      }
      return value;
    } else {
      return value;
    }
  }
  async makeEnemyDef(item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.ENEMYDEF.id];
    if (!abilityItem) {
      return value;
    }
    let owner = await this.game.scene.getOwnerByTile(item.guide);
    if (owner != item.owner.uid && owner != GameConfig.NEUTRAL_UID) {
      value -= Math.floor(value * abilityItem.val);
      this.prepareData(params)[abilityItem.t] = abilityItem.val;
    }
    return value;
  }
  async makeMoveDef(item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.MOVEDEF.id];
    if (abilityItem) {
      if (item.state.equals(GameItemState.MOVE)) {
        value -= Math.floor(value * abilityItem.val);
        this.prepareData(params)[abilityItem.t] = abilityItem.val;
      }
      return value;
    } else {
      return value;
    }
  }
  async makeMiss(item2, item, value, params) {
    if (!this.game.localMode) {
      return value;
    }
    if (!item2 || !item) {
      return value;
    }
    let abilityItem = item.structure.ability[Ability.MISS.id];
    if (abilityItem) {
      if (Math.random() < abilityItem.ch) {
        if (item2) {
          this.prepareData(params)[abilityItem.t] = {
            from: item2.id,
          };
        }
        value = 0;
      }
      return value;
    } else {
      return value;
    }
  }
  async makeMineDestroyer(item, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item || !item.isBuild()) {
      return;
    }
    let abilityItem;
    let opponentItems = await this.game.scene.getOpponentItemsByType(item.owner.uid, CardType.MINE);
    for (let opponentItem of opponentItems) {
      if (
        opponentItem.state.isAlive() &&
        ((abilityItem = opponentItem.structure.ability[Ability.MINE_DESTROYER.id]), abilityItem)
      ) {
        opponentItem.owner.appendCoins(abilityItem.val);
        let s = this.prepareData(params);
        s[abilityItem.t] ||= [];
        s[abilityItem.t].push({
          uid: opponentItem.owner.uid,
          id: opponentItem.id,
          val: abilityItem.val,
        });
      }
    }
  }
  async makeMineDecor(item, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item || !item.structure.cardType.equals(CardType.DECOR)) {
      return;
    }
    let i;
    let abilityItem;
    let userItems = await this.game.scene.getUserItemsByType(item.owner.uid, CardType.MINE);
    for (let userItem of userItems) {
      if (userItem.state.isAlive()) {
        abilityItem = userItem.structure.ability[Ability.MINE_DECOR.id];
        if (abilityItem) {
          i = this.prepareData(params);
          i[abilityItem.t] ||= {};
          i[abilityItem.t][userItem.id] = abilityItem.val;
        }
      }
    }
  }
  async makeRevenge(item2, item, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item2 || !item) {
      return;
    }
    let abilityItem = item.structure.ability[Ability.UNIT_REVENGE.id];
    if (abilityItem && item2 && !item2.isBuild() && item2.state.isAlive()) {
      let val = abilityItem.val;
      await this.game.makeAction(item.owner.uid, GameActionMode.DAMAGE, {
        id: item2.id,
        value: val,
        from: item,
        target: item2,
      });
      this.prepareData(params)[abilityItem.t] = val;
    }
  }
  async makeDeathSpawn(item, id, params) {
    if (!this.game.localMode) {
      return;
    }
    if (!item) {
      return;
    }
    let abilityItem = item.structure.ability[id];
    if (!abilityItem) {
      return;
    }
    let way = this.game.waysManager.getWayByKey(item.owner.uid, item.from.key);
    if (!way) {
      return;
    }
    let index = way.indexOf(item.guide);
    if (index != -1) {
      for (let unit of abilityItem.units) {
        await this.game.makeAction(item.owner.uid, GameActionMode.BORN, {
          id: unit,
          uid: item.owner.uid,
          lvl: item.structure.level,
          x: item.guide.x,
          y: item.guide.y,
          way: way[0].key,
          fX: item.x,
          fY: item.y,
          pt: index,
          sX: Math.round(Math.random() * SceneConfig.UNITS_SHIFT - Math.random() * SceneConfig.UNITS_SHIFT),
          sY: Math.round(Math.random() * SceneConfig.UNITS_SHIFT - Math.random() * SceneConfig.UNITS_SHIFT),
          from: item,
        });
      }
    }
  }
  prepareData(params) {
    if (!params[AbilityOperator.SPECIAL_KEY]) {
      params[AbilityOperator.SPECIAL_KEY] = {};
    }
    return params[AbilityOperator.SPECIAL_KEY];
  }
  static SPECIAL_KEY = "ability";
}
