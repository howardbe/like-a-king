import { Config } from "../Config.js";
export class SoundsCollection {
  static getPack(race) {
    if (!this.isInit) {
      for (let confItemKey in this.CONF) {
        Config.modifyURLs(this.CONF[confItemKey], Config.sndURL);
      }
      this.isInit = true;
    }
    if (race) {
      return this.CONF[race];
    } else {
      return this.CONF[1].concat(this.CONF[2]);
    }
  }
  static CONF = {
    1: [
      {
        name: "snd_mainMenu",
        url: "interface/snd_mainMenu.m4a",
      },
      {
        name: "snd_clickBase",
        url: "interface/snd_clickBase.m4a",
      },
      {
        name: "snd_startBattleJingle",
        url: "jingles/snd_startBattleJingle.m4a",
      },
      {
        name: "snd_humanDeath1",
        url: "game/units/snd_humanDeath1.m4a",
      },
      {
        name: "snd_humanDeath2",
        url: "game/units/snd_humanDeath2.m4a",
      },
      {
        name: "snd_humanDeath3",
        url: "game/units/snd_humanDeath3.m4a",
      },
      {
        name: "snd_humanDeath4",
        url: "game/units/snd_humanDeath4.m4a",
      },
      {
        name: "snd_peasantAttack1",
        url: "game/attack/snd_peasantAttack1.m4a",
      },
      {
        name: "snd_peasantAttack2",
        url: "game/attack/snd_peasantAttack2.m4a",
      },
      {
        name: "snd_pathAdded",
        url: "game/ways/snd_pathAdded.m4a",
      },
      {
        name: "snd_pathDestroyed",
        url: "game/ways/snd_pathDestroyed.m4a",
      },
      {
        name: "snd_buildDeath1",
        url: "game/buildings/snd_buildDeath1.m4a",
      },
      {
        name: "snd_buildDeath2",
        url: "game/buildings/snd_buildDeath2.m4a",
      },
      {
        name: "snd_buildDeath3",
        url: "game/buildings/snd_buildDeath3.m4a",
      },
      {
        name: "snd_building",
        url: "game/buildings/snd_building.m4a",
      },
      {
        name: "snd_barrackReady",
        url: "game/buildings/snd_barrackReady.m4a",
      },
      {
        name: "snd_towerReady",
        url: "game/buildings/snd_towerReady.m4a",
      },
      {
        name: "snd_castleFlag",
        url: "game/buildings/snd_castleFlag.m4a",
      },
      {
        name: "music_mainMenu1",
        url: "music/music_mainMenu1.m4a",
      },
      {
        name: "music_game1",
        url: "music/music_game1.m4a",
      },
      {
        name: "snd_popup",
        url: "interface/snd_popup.m4a",
      },
      {
        name: "snd_emoSplash",
        url: "interface/snd_emoSplash.m4a",
      },
      {
        name: "snd_emoRemove",
        url: "interface/snd_emoRemove.m4a",
      },
      {
        name: "snd_cardAttach",
        url: "interface/snd_cardAttach.m4a",
      },
      {
        name: "snd_cardUpgrade",
        url: "interface/snd_cardUpgrade.m4a",
      },
      {
        name: "snd_cardSelect",
        url: "interface/snd_cardSelect.m4a",
      },
      {
        name: "snd_chestCardOpen",
        url: "interface/snd_chestCardOpen.m4a",
      },
      {
        name: "snd_chestCardGet",
        url: "interface/snd_chestCardGet.m4a",
      },
      {
        name: "snd_chestCardHit",
        url: "interface/snd_chestCardHit.m4a",
      },
      {
        name: "snd_chestOpen",
        url: "interface/snd_chestOpen.m4a",
      },
      {
        name: "snd_boxGetCard",
        url: "interface/snd_boxGetCard.m4a",
      },
    ],
    2: [
      {
        name: "snd_starJingle",
        url: "interface/snd_starJingle.m4a",
      },
      {
        name: "snd_gameTimer",
        url: "interface/snd_gameTimer.m4a",
      },
      {
        name: "snd_endBattleJingle",
        url: "jingles/snd_endBattleJingle.m4a",
      },
      {
        name: "snd_firstBlood",
        url: "jingles/snd_firstBlood.m4a",
      },
      {
        name: "snd_lastMinute",
        url: "jingles/snd_lastMinute.m4a",
      },
      {
        name: "snd_mortar",
        url: "game/attack/snd_mortar.m4a",
      },
      {
        name: "snd_swordAttack1",
        url: "game/attack/snd_swordAttack1.m4a",
      },
      {
        name: "snd_swordAttack2",
        url: "game/attack/snd_swordAttack2.m4a",
      },
      {
        name: "snd_mineReady",
        url: "game/buildings/snd_mineReady.m4a",
      },
      {
        name: "snd_stoneDeath",
        url: "game/buildings/snd_stoneDeath.m4a",
      },
      {
        name: "snd_stoneDestroy",
        url: "game/buildings/snd_stoneDestroy.m4a",
      },
      {
        name: "snd_treeDeath",
        url: "game/buildings/snd_treeDeath.m4a",
      },
      {
        name: "snd_treeDestroy",
        url: "game/buildings/snd_treeDestroy.m4a",
      },
      {
        name: "snd_knightDeath1",
        url: "game/units/snd_knightDeath1.m4a",
      },
      {
        name: "snd_hunterDeath1",
        url: "game/units/snd_hunterDeath1.m4a",
      },
      {
        name: "snd_trollDeath1",
        url: "game/units/snd_trollDeath1.m4a",
      },
      {
        name: "snd_trollDeath2",
        url: "game/units/snd_trollDeath2.m4a",
      },
      {
        name: "snd_trollDeath3",
        url: "game/units/snd_trollDeath3.m4a",
      },
      {
        name: "snd_marauderDeath1",
        url: "game/units/snd_marauderDeath1.m4a",
      },
      {
        name: "snd_marauderDeath2",
        url: "game/units/snd_marauderDeath2.m4a",
      },
      {
        name: "snd_archerAttack1",
        url: "game/attack/snd_archerAttack1.m4a",
      },
      {
        name: "snd_archerAttack2",
        url: "game/attack/snd_archerAttack2.m4a",
      },
      {
        name: "snd_archerAttack3",
        url: "game/attack/snd_archerAttack3.m4a",
      },
      {
        name: "snd_goblinWarriorAttack1",
        url: "game/attack/snd_goblinWarriorAttack1.m4a",
      },
      {
        name: "snd_gruntAttack1",
        url: "game/attack/snd_gruntAttack1.m4a",
      },
      {
        name: "snd_gruntAttack2",
        url: "game/attack/snd_gruntAttack2.m4a",
      },
      {
        name: "snd_arrowHit1",
        url: "game/attack/snd_arrowHit1.m4a",
      },
      {
        name: "snd_arrowHit2",
        url: "game/attack/snd_arrowHit2.m4a",
      },
      {
        name: "snd_arrowHit3",
        url: "game/attack/snd_arrowHit3.m4a",
      },
      {
        name: "snd_crossbowAttack1",
        url: "game/attack/snd_crossbowAttack1.m4a",
      },
      {
        name: "snd_crossbowAttack2",
        url: "game/attack/snd_crossbowAttack2.m4a",
      },
      {
        name: "snd_assassinAttack1",
        url: "game/attack/snd_assassinAttack1.m4a",
      },
      {
        name: "snd_assassinAttack2",
        url: "game/attack/snd_assassinAttack2.m4a",
      },
      {
        name: "snd_assassinAttack3",
        url: "game/attack/snd_assassinAttack3.m4a",
      },
      {
        name: "snd_dynamiteAttack1",
        url: "game/attack/snd_dynamiteAttack1.m4a",
      },
      {
        name: "snd_dynamiteHit1",
        url: "game/attack/snd_dynamiteHit1.m4a",
      },
      {
        name: "snd_firebalAttack1",
        url: "game/attack/snd_firebalAttack1.m4a",
      },
      {
        name: "snd_firebalHit1",
        url: "game/attack/snd_firebalHit1.m4a",
      },
      {
        name: "snd_riflemanAttack1",
        url: "game/attack/snd_riflemanAttack1.m4a",
      },
    ],
  };
}
