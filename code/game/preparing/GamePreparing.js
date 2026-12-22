import { ProcessManager } from "../../main/ProcessManager.js";
import { PlayerData } from "../data/PlayerData.js";
import { GamePreparingEvent } from "./GamePreparingEvent.js";
import { LocationMode } from "../../collections/world/locations/LocationMode.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { AppMode } from "../../main/AppMode.js";
import { SoundManager, SoundMode } from "../../sound/SoundManager.js";
import { Collections } from "../../collections/Collections.js";
import { ArrayUtils } from "../../com/valsap/utils/ArrayUtils.js";
import { GlobalTimer } from "../../main/time/GlobalTimer.js";
import { GameConfig } from "../GameConfig.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { PostLoader, PostLoaderPack } from "../../gui/loader/PostLoader.js";
import { Config } from "../../collections/Config.js";
import { CampaignsCollection } from "../../collections/campaigns/CampaignsCollection.js";
import { TutorialManager } from "../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../tutorial/TutorialConf.js";
import { Locale } from "../../collections/locale/Locale.js";
import { AppData } from "../../collections/appData/AppData.js";
import { AdsManager } from "../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../main/ads/AdEventConfig.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class GamePreparing extends EventEmitter {
  static makeName() {
    return ArrayUtils.getRandom(this.DEFAULT_NAMES_BASE) + " " + ArrayUtils.getRandom(this.DEFAULT_NAMES_SECOND);
  }
  async prepareScenary(scenary, mode) {
    if (ProcessManager.user.level >= AppData.instance.adsConfig.interstitialMinLevel) {
      await new Promise((resolve) => {
        AdsManager.showInterstitial(AdEventConfig.GAME_START, () => {
          resolve();
        });
      });
    }
    if (scenary.campaign != CampaignsCollection.TUTORIAL_CAMPAIGN || scenary.id != CampaignsCollection.TUTORIAL_1) {
      if (Config.partLoad) {
        await this.loadGameAssets();
      }
    }
    this._mode = mode;
    this.scenary = scenary;
    await ProcessManager.instance.gamePreparing.createLocal();
  }
  async createLocal() {
    let e;
    let list = [];
    e = this.scenary.location
      ? Collections.locations.getById(this.scenary.location)
      : ArrayUtils.getRandom(Collections.locations.getByMode(this.mode));
    let aiItem;
    let list2 = [];
    for (let playerPointKey in e.playerPoints) {
      list2[playerPointKey] = [];
    }
    function callback(i, s = 0, n = "", r, o = 0, l = "", c, d = 1, u) {
      let list3 = [];
      for (let t in list2) {
        if (list2[t].length < e.playerPoints[t].length) {
          list3.push(t);
        }
      }
      let random = e.fixedTeams ? list3[0] : ArrayUtils.getRandom(list3);
      let map = {
        uid: i,
        level: s,
        playerName: n,
        deck: r,
        team: random,
        coins: o,
        king: l,
        ai: c,
        power: d,
        resources: u,
      };
      list.push(map);
      list2[random].push(map);
    }
    callback(
      ProcessManager.user.uid,
      ProcessManager.user.level,
      "",
      ProcessManager.user.decks.getToGame(),
      e.resources,
      ProcessManager.user.kings.getActive().id,
    );
    let currentPower = ProcessManager.user.decks.getCurrentPower();
    for (let index = 0; index < e.playersCount - 1; index++) {
      aiItem = this.scenary.ai[index];
      callback(
        "ai" + index,
        aiItem.level ? aiItem.level : ProcessManager.user.level,
        aiItem.name ? Locale.getByKey(aiItem.name) : GamePreparing.makeName(),
        aiItem.deck ? this.makeAIDeck(aiItem.deck) : this.makeAIRandomDeck(currentPower),
        e.resources,
        aiItem.king ? aiItem.king : ArrayUtils.getRandom(Collections.kings.getAll()).id,
        aiItem.ai,
        aiItem.power,
        aiItem.resources,
      );
    }
    list.push({
      uid: GameConfig.NEUTRAL_UID,
      team: GameConfig.NEUTRAL_UID,
    });
    this.startTime = GlobalTimer.sTime + e.delay;
    await this.createGame(
      {
        players: list,
        scenary: this.scenary,
        gid: "scenary",
        location: e.id,
        mode: this.mode.id,
      },
      AppMode.GAME,
    ).catch((error) => Logger.warn("Error making game:", error));
  }
  makeAIDeck(deck) {
    let card;
    let map = {};
    for (let deckItem of deck) {
      card = Collections.cards.getById(deckItem.id, deckItem.lvl);
      if (map[card.cardType.key]) {
        map[card.cardType.key].push(card);
      } else {
        map[card.cardType.key] = [card];
      }
    }
    let result = {};
    for (let e in map) {
      card = ArrayUtils.getRandom(map[e]);
      result[card.id] = {
        lvl: card.level,
      };
    }
    return result;
  }
  makeAIRandomDeck(currentPower) {
    let card;
    if (!this.cardsPool) {
      this.cardsPool = [];
      for (let deckItem of Collections.cards.getDeck()) {
        if (GamePreparing.CLOSED_CARDS_POOL.indexOf(deckItem) == -1) {
          card = Collections.cards.getById(deckItem);
          this.cardsPool[card.cardType.key] ||= [];
          for (let index = 1; index <= card.category.levelsCount; index++) {
            this.cardsPool[card.cardType.key].push(Collections.cards.getById(deckItem, index));
          }
        }
      }
    }
    let value = currentPower / 4;
    function s(e, t) {
      let s = Math.abs(e.power - value);
      let a = Math.abs(t.power - value);
      if (s < a) {
        return -1;
      } else if (s > a) {
        return 1;
      } else {
        return 0;
      }
    }
    const list = [CardType.MINE, CardType.TOWER, CardType.MELEE, CardType.RANGE];
    let list2;
    let result = {};
    for (let e of list) {
      list2 = this.cardsPool[e.key].concat();
      list2.sort(s);
      const value2 = 3;
      if (list2.length > value2) {
        list2.splice(value2, list2.length);
      }
      card = ArrayUtils.getRandom(list2);
      result[card.id] = {
        lvl: card.level,
      };
    }
    return result;
  }
  async createGame(data, gameMode) {
    this.data = data;
    this.gameMode = gameMode;
    if (this.startTime) {
      await this.startGame(this.startTime).catch((error) => {
        Logger.warn("Error start game:", error);
      });
    }
  }
  async startGame(startTime) {
    this.startTime = startTime;
    if (this.data) {
      await ProcessManager.game.init(this.data).catch((error) => {
        Logger.warn("Create game error:", error);
      });
      SoundManager.instance.removeByMode(SoundMode.MUSIC);
      await ProcessManager.game.startGame(this.startTime);
      await ProcessManager.setMode(this.gameMode);
      if (ProcessManager.game.mode.equals(LocationMode.TUTORIAL)) {
        switch (ProcessManager.game.scenary.id) {
          case CampaignsCollection.TUTORIAL_1:
            await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_1);
            break;
          case CampaignsCollection.TUTORIAL_2:
            await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_1);
          case CampaignsCollection.TUTORIAL_3:
          case CampaignsCollection.TUTORIAL_4:
        }
      }
      this.destroy();
    }
  }
  refreshWaiting(list, t) {
    this._players = [];
    for (let t of list) {
      this._players.push(new PlayerData(t.uid, t.level, t.rank, t.playerName, t.cards, t.king, t.team));
    }
    this.emit(GamePreparingEvent.REFRESH, this._players, t);
  }
  async loadGameAssets() {
    return new Promise((resolve) => {
      PostLoader.instance
        .load(PostLoaderPack.gamePack, () => {
          resolve();
        })
        .catch((error) => {
          Logger.warn("Post loader start error:", error);
        });
    });
  }
  cancel() {
    this.destroy();
    ProcessManager.setPrevMode().catch((error) => {
      Logger.warn(error);
    });
  }
  destroy() {
    delete this._players;
    delete this._mode;
    delete this.data;
    delete this.scenary;
    delete this.startTime;
    delete this.opponent;
  }
  get mode() {
    return this._mode;
  }
  get players() {
    return this._players;
  }
  static DEFAULT_NAMES_BASE = [
    "Oliver",
    "Jack",
    "Harry",
    "Jacob",
    "Charley",
    "Thomas",
    "George",
    "Oscar",
    "James",
    "William",
    "Noah",
    "Liam",
    "Mason",
    "Ethan",
    "Michael",
    "Alexander",
    "Daniel",
  ];
  static DEFAULT_NAMES_SECOND = [
    "Peon",
    "Archer",
    "Footman",
    "Mage",
    "Bomber",
    "Knight",
    "Assassin",
    "Rifleman",
    "Dwarf",
    "Paladin",
    "Warlock",
    "Conjurer",
    "Agent",
    "Marksman",
    "Crossbowman",
    "Mortardwarf",
    "Spellmaster",
    "Guardian",
    "Grunt",
    "Character",
    "Axethrower",
    "Berserk",
    "Huntress",
    "Warlord",
    "Shaman",
    "Vodoohunter",
    "Wolfrider",
    "Hogrider",
    "Minotaur",
    "Stormcaller",
    "Marauder",
    "Spinehide",
    "Warmonger",
    "Direwolf",
    "Trickster",
    "Skeleton",
    "Zombie",
    "Spider",
    "Lich",
    "Ghoul",
    "Deathknight",
    "PlagueDoc",
    "Wraith",
    "Nightmare",
    "Butcher",
    "Abomination",
    "Ravager",
    "Witchlord",
    "Patches",
    "Crawler",
    "Boneknight",
    "Ranger",
    "SwordDancer",
    "Druid",
    "Wisp",
    "TreeSpirit",
    "Beorn",
    "Nightguard",
    "Keeper",
    "Dryad",
    "Satyr",
    "Avenger",
    "Pathfinder",
    "Grooveguard",
    "RavenDruid",
    "Jailer",
    "Moonpriest",
    "Hyppogriff",
  ];
  static CLOSED_CARDS_POOL = ["ht_dummy", "ot_trap"];
}
