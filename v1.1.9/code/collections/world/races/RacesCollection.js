import { RaceStructure } from "./RaceStructure.js";
export class RacesCollection {
  async init(unnamed) {
    this.collection = [];
    this.availableList = [];
    let raceStructure;
    for (let unnamed2 in unnamed) {
      raceStructure = new RaceStructure(unnamed2, unnamed[unnamed2]);
      this.collection[unnamed2] = new RaceStructure(unnamed2, unnamed[unnamed2]);
      if (!raceStructure.isClosed) {
        this.availableList.push(this.collection[unnamed2]);
      }
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.collection;
  }
  getAvailableList() {
    return this.availableList;
  }
  static RACES_ASSETS = {
    human: {
      mIcon: "raceIcon_main_human.png",
      tIcon: "raceIcon_tray_human.png",
      cIcon: "raceIcon_mm_human.png",
      name: "RACE_NAME_HUMAN",
      description: "RACE_DESCRIPTION_HUMAN",
      buildAsset: "hBuildAsset",
      color: 684252,
      king: "Human",
      cardFront: {
        mine: "hCardFront_general.png",
        tower: "hCardFront_tower.png",
        melee: "hCardFront_barracks.png",
        range: "hCardFront_barracks.png",
        resources: "hCardFront_resources.png",
        castle: "hCardFront_general.png",
      },
      deckCard: "hCardBack_deck.png",
      menuBack: "racesMenu_itemBack_human.png",
      hover: "hover_human",
      place: {
        full: ["areaFull_1_1.png", "areaFull_1_2.png", "areaFull_1_3.png", "areaFull_1_4.png"],
        border: [
          "areaFragment_1_1.png",
          "areaFragment_1_2.png",
          "areaFragment_1_3.png",
          "areaFragment_1_4.png",
          "areaFragment_1_5.png",
          "areaFragment_1_6.png",
          "areaFragment_1_7.png",
          "areaFragment_1_8.png",
        ],
      },
    },
    orc: {
      mIcon: "raceIcon_main_orc.png",
      tIcon: "raceIcon_tray_orc.png",
      cIcon: "raceIcon_mm_orc.png",
      name: "RACE_NAME_ORC",
      description: "RACE_DESCRIPTION_ORC",
      buildAsset: "hBuildAsset",
      color: 16711680,
      king: "Orc",
      cardFront: {
        mine: "oCardFront_general.png",
        tower: "oCardFront_tower.png",
        melee: "oCardFront_barracks.png",
        range: "oCardFront_barracks.png",
        resources: "oCardFront_resources.png",
        castle: "oCardFront_general.png",
      },
      deckCard: "oCardBack_deck.png",
      menuBack: "racesMenu_itemBack_ork.png",
      hover: "hover_orc",
      place: {
        full: ["areaFull_2_1.png", "areaFull_2_2.png", "areaFull_2_3.png", "areaFull_2_4.png"],
        border: [
          "areaFragment_2_1.png",
          "areaFragment_2_2.png",
          "areaFragment_2_3.png",
          "areaFragment_2_4.png",
          "areaFragment_2_5.png",
          "areaFragment_2_6.png",
          "areaFragment_2_7.png",
          "areaFragment_2_8.png",
        ],
      },
    },
    elf: {
      mIcon: "raceIcon_main_elf.png",
      tIcon: "raceIcon_tray_elf.png",
      name: "RACE_NAME_ELF",
      description: "RACE_DESCRIPTION_ELF",
      buildAsset: "hBuildAsset",
      king: "Orc01",
      cardFront: "hCardFront.png",
      menuBack: "racesMenu_itemBack_elves.png",
      hover: "hover_human",
      place: {
        full: ["areaFull_1_1.png", "areaFull_1_2.png", "areaFull_1_3.png", "areaFull_1_4.png"],
        border: [
          "areaFragment_1_1.png",
          "areaFragment_1_2.png",
          "areaFragment_1_3.png",
          "areaFragment_1_4.png",
          "areaFragment_1_5.png",
          "areaFragment_1_6.png",
          "areaFragment_1_7.png",
          "areaFragment_1_8.png",
        ],
      },
    },
    undead: {
      mIcon: "raceIcon_main_undead.png",
      tIcon: "raceIcon_tray_undead.png",
      name: "RACE_NAME_UNDEAD",
      description: "RACE_DESCRIPTION_UNDEAD",
      buildAsset: "hBuildAsset",
      king: "Orc01",
      cardFront: "hCardFront.png",
      menuBack: "racesMenu_itemBack_undead.png",
      hover: "hover_human",
    },
  };
}
