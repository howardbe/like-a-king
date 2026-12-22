import { UserResources } from "./userResources/UserResources.js";
import { UserEvent } from "./UserEvent.js";
import { UserCards } from "./userCards/UserCards.js";
import { UserDecks } from "./userDecks/UserDecks.js";
import { UserLoots, UserLootOpened } from "./userLoots/UserLoots.js";
import { Collections } from "../Collections.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { AppMode } from "../../main/AppMode.js";
import { UserShop } from "./userShop/UserShop.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { TutorialConf } from "../../tutorial/TutorialConf.js";
import { UserSeason } from "./UserSeason.js";
import { UserKings } from "./userKings/UserKings.js";
import { UserCampaigns } from "./userCampaigns/UserCampaigns.js";
import { UserStates } from "./UserStates.js";
import { SocProvider } from "../../com/valsap/soc/SocProvider.js";
import { LootboxCollection } from "../loots/LootboxCollection.js";
import { SavesManager } from "../../main/SavesManager.js";
import { Analytics } from "../../main/Analytics.js";
import { PopupsManager } from "../../gui/popups/PopupsManager.js";
import { LoginPopup } from "../../gui/popups/templates/loginPopup/LoginPopup.js";
import { PopupMode } from "../../gui/popups/PopupMode.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class UserData extends EventEmitter {
  constructor() {
    super();
    this._resources = new UserResources();
    this._cards = new UserCards();
    this._decks = new UserDecks();
    this._loots = new UserLoots();
    this._shop = new UserShop();
    this._season = new UserSeason();
    this._kings = new UserKings();
    this._campaigns = new UserCampaigns();
    this._states = new UserStates();
  }
  async init(e) {
    if (this.isInit) {
      Logger.warn("Init user error!");
      return;
    }
    let user = e.user;
    this._uid = user.uid;
    this.isTeammate = UserData.TEAMMATES.indexOf(this._uid) != -1;
    this._userName = user.name ? user.name : "";
    this._ab = user.ab ? new ABUser(user.ab) : undefined;
    this._exp = user.exp;
    this.trophy = user.trophy ? user.trophy : 0;
    this.tutorial = user.t;
    this._level = user.lvl;
    this._states.init(user.states);
    this._resources.init(user.resources);
    this._cards.init(user.cards);
    this._decks.init(user.decks);
    this._loots.init(user.loots);
    this._kings.init(user.kings);
    this._campaigns.init(user.campaigns);
    this._shop.init(user.shop);
    await this._season.init(user.season);
    this.isInit = true;
    this.emit(UserEvent.INIT);
  }
  addExp(exp) {
    let level = Collections.levels.getById(this.level);
    this._exp += exp;
    if (level.exp && this._exp >= level.exp) {
      this._exp -= level.exp;
      this._level++;
      if (this._exp) {
        this.addExp(0);
      }
      this.emit(UserEvent.LEVEL);
      ProcessManager.setMode(AppMode.MENU_NEW_LEVEL).catch((error) => {
        Logger.warn(error);
      });
    }
    SavesManager.save();
    this.emit(UserEvent.EXPERIENCE);
  }
  get exp() {
    return this._exp;
  }
  get uid() {
    return this._uid;
  }
  get resources() {
    return this._resources;
  }
  get cards() {
    return this._cards;
  }
  get decks() {
    return this._decks;
  }
  get level() {
    return this._level;
  }
  get loots() {
    return this._loots;
  }
  get shop() {
    return this._shop;
  }
  get campaigns() {
    return this._campaigns;
  }
  get kings() {
    return this._kings;
  }
  get season() {
    return this._season;
  }
  isTutorialAvailable(id) {
    return this.tutorial.indexOf(id) != -1;
  }
  isTutorialDone() {
    return !this.isTutorialAvailable(TutorialConf.TUTORIAL_10.id);
  }
  removeTutorial(id) {
    let index = this.tutorial.indexOf(id);
    if (index != -1) {
      this.tutorial.splice(index, 1);
      if (id == TutorialConf.TUTORIAL_10.id) {
        this.loots.addToOpen(UserLootOpened.makeBase(LootboxCollection.TUTORIAL_FINAL_LOOT));
        if (!SocProvider.isSecure()) {
          PopupsManager.add(LoginPopup, PopupMode.QUEUE_PUSH, {});
        }
      }
      Analytics.trackTutorial(id);
      SavesManager.save();
    }
  }
  appendTrophy(trophy) {
    if (this._trophy + trophy < 0) {
      this.trophy = 0;
    } else {
      this.trophy = this.trophy + trophy;
    }
  }
  get trophy() {
    return this._trophy;
  }
  set trophy(trophy) {
    this._trophy = trophy;
    this.emit(UserEvent.TROPHY);
  }
  get ab() {
    return this._ab;
  }
  get states() {
    return this._states;
  }
  static getEmpty(id, t) {
    return {
      uid: "local_user",
      clientId: id,
      platform: t.platform,
      exp: 0,
      trophy: 0,
      lvl: 1,
      t: this.TUTORIAL.concat(),
      campaigns: Collections.campaigns.getReg(),
      cards: Collections.cards.getRegCards(),
      decks: Collections.cards.getRegDecks(),
      kings: Collections.kings.getReg(),
      loots: Collections.loots.getReg(),
      resources: Collections.resources.getReg(),
      season: {},
      shop: {},
    };
  }
  getData() {
    return {
      uid: this.uid,
      clientId: SocProvider.id,
      platform: SocProvider.platform.key,
      exp: this.exp,
      trophy: this.trophy,
      lvl: this.level,
      t: this.tutorial,
      states: this.states.getData(),
      campaigns: this.campaigns.getData(),
      cards: this.cards.getData(),
      decks: this.decks.getData(),
      kings: this.kings.getData(),
      loots: this.loots.getData(),
      resources: this.resources.getData(),
      season: this.season.getData(),
      shop: this.shop.getData(),
    };
  }
  static TEAMMATES = ["daaa"];
  static TUTORIAL = ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10", "t11", "t12"];
}
export class ABUser {
  constructor(ab2) {
    this.id = ab2.id;
    this.version = ab2.v;
  }
}
