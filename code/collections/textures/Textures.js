import { Config } from "../Config.js";
export class Textures {
  static getPack(race) {
    if (!this.isPackInit) {
      for (let staticValueItemKey in this.STATIC) {
        Config.modifyURLs(this.STATIC[staticValueItemKey], Config.srcURL);
      }
      this.isPackInit = true;
    }
    if (race) {
      return this.parseToSheets(this.STATIC[race]);
    } else {
      return this.parseToSheets(this.STATIC[1].concat(this.STATIC[2]).concat(this.STATIC[3]));
    }
  }
  static getInterfaces() {
    let e = this.INTERFACES["07"];
    if (!this.isInterfacesInit) {
      Config.modifyURLs(e, Config.srcURL);
      this.isInterfacesInit = true;
    }
    return this.parseToSheets(e);
  }
  static parseToSheets(list) {
    let index;
    let list2;
    let list3 = [];
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      list2 = list[lastIndex];
      if (list2.url) {
        index = list2.url.indexOf(".json");
        if (index != -1) {
          list3.push({
            name: list2.name + "_png",
            url: list2.url.slice(0, index) + ".png",
          });
        }
      } else {
        index = list2.indexOf(".json");
        if (index != -1) {
          list3.push(list2.url.slice(0, index) + ".png");
        }
      }
    }
    return list3.concat(list);
  }
  static INTERFACES = {
    "07": [
      {
        name: "main1_png",
        srcurl: "graph/sheets/main/main-1-v%s.png",
      },
      {
        name: "main1",
        srcurl: "graph/sheets/main/main-1-v%s.json",
      },
      {
        name: "landscape_png",
        srcurl: "graph/sheets/landscapes/landscapes-v%s.png",
      },
      {
        name: "landscape",
        srcurl: "graph/sheets/landscapes/landscapes-v%s.json",
      },
      {
        name: "ways_png",
        srcurl: "graph/sheets/ways/ways-v%s.png",
      },
      {
        name: "ways",
        srcurl: "graph/sheets/ways/ways-v%s.json",
      },
    ],
  };
  static STATIC = {
    1: [
      {
        name: "location1_0",
        srcurl: "graph/sheets/locations/location1_0-v%s.jpg",
      },
      {
        name: "location1_1",
        srcurl: "graph/sheets/locations/location1_1-v%s.jpg",
      },
      {
        name: "hover_human",
        srcurl: "graph/animations/v%s/game/hovers/hoverHumans/hoverHumans.json",
      },
      {
        name: "hover_orc",
        srcurl: "graph/animations/v%s/game/hovers/hoverOrcs/hoverOrcs.json",
      },
      {
        name: "Rock1",
        srcurl: "graph/animations/v%s/game/buildings/nRock1.json",
      },
      {
        name: "Rock2",
        srcurl: "graph/animations/v%s/game/buildings/nRock2.json",
      },
      {
        name: "RockHumans1",
        srcurl: "graph/animations/v%s/game/buildings/hnRock1.json",
      },
      {
        name: "RockHumans2",
        srcurl: "graph/animations/v%s/game/buildings/hnRock2.json",
      },
      {
        name: "TreeGrass01",
        srcurl: "graph/animations/v%s/game/buildings/nTreeGrass1.json",
      },
      {
        name: "TreeGrass02",
        srcurl: "graph/animations/v%s/game/buildings/nTreeGrass2.json",
      },
      {
        name: "TreeHumans01",
        srcurl: "graph/animations/v%s/game/buildings/hnTree1.json",
      },
      {
        name: "TreeHumans02",
        srcurl: "graph/animations/v%s/game/buildings/hnTree2.json",
      },
      {
        name: "hGoldmine",
        srcurl: "graph/animations/v%s/game/buildings/hbGoldMine.json",
      },
      {
        name: "hCastle",
        srcurl: "graph/animations/v%s/game/buildings/hbCastle.json",
      },
      {
        name: "hbPeasant",
        srcurl: "graph/animations/v%s/game/buildings/hbPeasantTraining.json",
      },
      {
        name: "humanPeasant",
        srcurl: "graph/animations/v%s/game/units/humanPeasant.json",
      },
      {
        name: "oCastle",
        srcurl: "graph/animations/v%s/game/buildings/obCastle.json",
      },
      {
        name: "bul_bolt",
        srcurl: "graph/animations/v%s/game/bullets/bolt.json",
      },
      {
        name: "emojiHumans",
        srcurl: "graph/animations/v%s/game/emoji/emojiHumans/emojiHumans.json",
      },
      {
        name: "emojiOrcs",
        srcurl: "graph/animations/v%s/game/emoji/emojiOrcs/emojiOrcs.json",
      },
      {
        name: "htMarksman",
        srcurl: "graph/animations/v%s/game/buildings/hbMarksmanTower.json",
      },
    ],
    2: [
      {
        name: "season_png",
        srcurl: "graph/sheets/seasons/seasons-v%s.png",
      },
      {
        name: "season",
        srcurl: "graph/sheets/seasons/seasons-v%s.json",
      },
      {
        name: "shopItems",
        srcurl: "graph/animations/v%s/interfaces/shop/shopItem.json",
      },
      {
        name: "chest2",
        srcurl: "graph/animations/v%s/interfaces/loots/ChestOnePiece.json",
      },
      {
        name: "king",
        srcurl: "graph/animations/v%s/interfaces/king/King.json",
      },
      {
        name: "goblin",
        srcurl: "graph/animations/v%s/interfaces/goblin/goblin.json",
      },
      {
        name: "TreeOrcs01",
        srcurl: "graph/animations/v%s/game/buildings/onTree1.json",
      },
      {
        name: "TreeOrcs02",
        srcurl: "graph/animations/v%s/game/buildings/onTree2.json",
      },
      {
        name: "RockOrcs1",
        srcurl: "graph/animations/v%s/game/buildings/onRock1.json",
      },
      {
        name: "RockOrcs2",
        srcurl: "graph/animations/v%s/game/buildings/onRock2.json",
      },
      {
        name: "mapPart1",
        srcurl: "graph/sheets/map/mapPart1-v%s.jpg",
      },
      {
        name: "mapPart2",
        srcurl: "graph/sheets/map/mapPart2-v%s.jpg",
      },
      {
        name: "throneBackHuman1",
        srcurl: "graph/sheets/menuBackgrounds/throneMenu/human_defaultMenu_0-v%s.jpg",
      },
      {
        name: "throneBackHuman2",
        srcurl: "graph/sheets/menuBackgrounds/throneMenu/human_defaultMenu_1-v%s.jpg",
      },
      {
        name: "chest1",
        srcurl: "graph/animations/v%s/interfaces/loots/Chest.json",
      },
      {
        name: "goldMode",
        srcurl: "graph/animations/v%s/interfaces/goldMode/goldMode.json",
      },
      {
        name: "cardEffects",
        srcurl: "graph/animations/v%s/interfaces/cardEffects/cardEffects.json",
      },
      {
        name: "hGoldmineDwarven",
        srcurl: "graph/animations/v%s/game/buildings/hbGoldMineDwarven.json",
      },
      {
        name: "humanArcher",
        srcurl: "graph/animations/v%s/game/units/humanArcher.json",
      },
      {
        name: "humanKnight",
        srcurl: "graph/animations/v%s/game/units/humanKnight.json",
      },
      {
        name: "humanMage",
        srcurl: "graph/animations/v%s/game/units/humanMage.json",
      },
      {
        name: "humanAssassin",
        srcurl: "graph/animations/v%s/game/units/humanAssasin.json",
      },
      {
        name: "humanRifleman",
        srcurl: "graph/animations/v%s/game/units/humanDwarfRifleman.json",
      },
      {
        name: "orcMarauder",
        srcurl: "graph/animations/v%s/game/units/orcMarauder.json",
      },
      {
        name: "orcSapper",
        srcurl: "graph/animations/v%s/game/units/orcSapperCrew.json",
      },
      {
        name: "orcGoblinWarrior",
        srcurl: "graph/animations/v%s/game/units/orcGoblinWarrior.json",
      },
      {
        name: "orcHunter",
        srcurl: "graph/animations/v%s/game/units/orcHuntress.json",
      },
    ],
    3: [
      {
        name: "location2_0",
        srcurl: "graph/sheets/locations/location2_0-v%s.jpg",
      },
      {
        name: "location2_1",
        srcurl: "graph/sheets/locations/location2_1-v%s.jpg",
      },
      {
        name: "location3_0",
        srcurl: "graph/sheets/locations/location3_0-v%s.jpg",
      },
      {
        name: "location3_1",
        srcurl: "graph/sheets/locations/location3_1-v%s.jpg",
      },
      {
        name: "location4_0",
        srcurl: "graph/sheets/locations/location4_0-v%s.jpg",
      },
      {
        name: "location4_1",
        srcurl: "graph/sheets/locations/location4_1-v%s.jpg",
      },
      {
        name: "TreeSwamp01",
        srcurl: "graph/animations/v%s/game/buildings/nTreeSwamp1.json",
      },
      {
        name: "TreeSwamp02",
        srcurl: "graph/animations/v%s/game/buildings/nTreeSwamp2.json",
      },
      {
        name: "TreeWinter01",
        srcurl: "graph/animations/v%s/game/buildings/nTreeWinter1.json",
      },
      {
        name: "TreeWinter02",
        srcurl: "graph/animations/v%s/game/buildings/nTreeWinter2.json",
      },
      {
        name: "TreeBarrens01",
        srcurl: "graph/animations/v%s/game/buildings/nTreeBarrens1.json",
      },
      {
        name: "TreeBarrens02",
        srcurl: "graph/animations/v%s/game/buildings/nTreeBarrens2.json",
      },
      {
        name: "Rock3",
        srcurl: "graph/animations/v%s/game/buildings/nRock3.json",
      },
      {
        name: "Rock4",
        srcurl: "graph/animations/v%s/game/buildings/nRock4.json",
      },
      {
        name: "RockHumans3",
        srcurl: "graph/animations/v%s/game/buildings/hnRock3.json",
      },
      {
        name: "RockHumans4",
        srcurl: "graph/animations/v%s/game/buildings/hnRock4.json",
      },
      {
        name: "RockOrcs3",
        srcurl: "graph/animations/v%s/game/buildings/onRock3.json",
      },
      {
        name: "RockOrcs4",
        srcurl: "graph/animations/v%s/game/buildings/onRock4.json",
      },
      {
        name: "hbKnight",
        srcurl: "graph/animations/v%s/game/buildings/hbKnightTraining.json",
      },
      {
        name: "hbMage",
        srcurl: "graph/animations/v%s/game/buildings/hbMageTraining.json",
      },
      {
        name: "hbRifleman",
        srcurl: "graph/animations/v%s/game/buildings/hbDwarfRiflemanTraining.json",
      },
      {
        name: "htMortar",
        srcurl: "graph/animations/v%s/game/buildings/hbMortar.json",
      },
      {
        name: "hbAssasin",
        srcurl: "graph/animations/v%s/game/buildings/hbAssasinTraining.json",
      },
      {
        name: "hbArcher",
        srcurl: "graph/animations/v%s/game/buildings/hbArcherTraining.json",
      },
      {
        name: "htMage",
        srcurl: "graph/animations/v%s/game/buildings/hbTowerMage.json",
      },
      {
        name: "oGoldmineRaider",
        srcurl: "graph/animations/v%s/game/buildings/obGoldMineRaider.json",
      },
      {
        name: "otTrap",
        srcurl: "graph/animations/v%s/game/buildings/obTrap.json",
      },
      {
        name: "otArcher",
        srcurl: "graph/animations/v%s/game/buildings/obArcherTower.json",
      },
      {
        name: "obMarauder",
        srcurl: "graph/animations/v%s/game/buildings/obMarauderTraining.json",
      },
      {
        name: "obSapper",
        srcurl: "graph/animations/v%s/game/buildings/obSapperTraining.json",
      },
      {
        name: "obHunter",
        srcurl: "graph/animations/v%s/game/buildings/obHunterTraining.json",
      },
      {
        name: "obGoblinWarrior",
        srcurl: "graph/animations/v%s/game/buildings/obGoblinWarriorTraining.json",
      },
      {
        name: "bul_mortarShell",
        srcurl: "graph/animations/v%s/game/bullets/mortarShell.json",
      },
      {
        name: "bul_shellMusket",
        srcurl: "graph/animations/v%s/game/bullets/shellMusket.json",
      },
      {
        name: "bul_fireball",
        srcurl: "graph/animations/v%s/game/bullets/fireball.json",
      },
      {
        name: "bul_huntSpear",
        srcurl: "graph/animations/v%s/game/bullets/huntSpear.json",
      },
      {
        name: "bul_bomb",
        srcurl: "graph/animations/v%s/game/bullets/goblinBomb.json",
      },
      {
        name: "bul_arrow",
        srcurl: "graph/animations/v%s/game/bullets/arrow.json",
      },
    ],
  };
}
