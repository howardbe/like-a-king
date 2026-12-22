import { UserResources } from "./userResources/UserResources.js";
import { UserEvent } from "./UserEvent.js";
import { UserCards } from "./userCards/UserCards.js";
import { UserDecks } from "./userDecks/UserDecks.js";
import { UserLoots } from "./userLoots/UserLoots.js";
import { Collections } from "../Collections.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { GameMode } from "../../main/GameMode.js";
import { UserQuests } from "./userQuests/UserQuests.js";
import { ActionMode } from "../../connect/ActionMode.js";
import { PopupsManager } from "../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../code/gui/popups/PopupMode.js";
import { Locale } from "../locale/Locale.js";
import { LocaleMap } from "../locale/LocaleMap.js";
import { SocProvider } from "../../soc/SocProvider.js";
import * as sprintf from "sprintf";
import { MainConnection } from "../../connect/MainConnection.js";
import { AchievementsKeys } from "../../../../code/collections/platforms/AchievementsKeys.js";
import { GlobalTimer } from "../../main/time/GlobalTimer.js";
import { Config } from "../Config.js";
import { UserShop } from "./userOffers/UserShop.js";
import { ResourceType } from "../reources/ResourceType.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { UserSocial } from "./userSocial/UserSocial.js";
import { ShopMenu } from "../../gui/menu/shopMenu/ShopMenu.js";
import { TutorialConf } from "../../tutorial/TutorialConf.js";
import { PushManager } from "../../main/push/PushManager.js";
import { RatePopup } from "../../gui/popups/templates/ratePopups/RatePopup.js";
import { OffersCollection } from "../offers/OffersCollection.js";
import { ImportProfilePopup } from "../../gui/popups/templates/ImportProfilePopup/ImportProfilePopup.js";
import { SetNamePopup } from "../../gui/popups/templates/setName/SetNamePopup.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class UserData extends EventEmitter {
  constructor() {
    super();
    this.visited = 0;
    this._uid = SocProvider.instance.platform.prefix + SocProvider.uid;
    this._resources = new UserResources();
    this._cards = new UserCards();
    this._decks = new UserDecks();
    this._loots = new UserLoots();
    this._quests = new UserQuests();
    this._shop = new UserShop();
    this._social = new UserSocial();
    this.isTeammate = UserData.TEAMMATES.indexOf(this._uid) != -1;
  }
  async init(unnamed) {
    if (this.isInit) {
      Logger.warn("Init user error!");
      return;
    }
    this._uid = unnamed.user.uid;
    this._userName = unnamed.user.name ? unnamed.user.name : "";
    this.visited = unnamed.user.visited;
    this._exp = unnamed.user.exp;
    this.tutorial = unnamed.user.t;
    this._level = unnamed.user.lvl;
    this.trophy = unnamed.user.trophy;
    this._resources.init(unnamed.resources);
    this._cards.init(unnamed.cards);
    this._decks.init(unnamed.decks);
    this._loots.init(unnamed.loots);
    this.story = unnamed.story ? unnamed.story : [];
    this.banned = unnamed.banned;
    this._shop.init(unnamed.offers);
    this.isInit = true;
    await this.actualize(unnamed);
    this.emit(UserEvent.INIT);
  }
  async actualize(unnamed) {
    await this._social.init(unnamed.social);
    await this._quests.actualize(unnamed.quests);
    this.emit(UserEvent.ACTUALIZE);
    MainConnection.instance.send(ActionMode.CHAT_CONNECT, {});
  }
  addExp(exp) {
    let level = Collections.levels.getById(this.level);
    this._exp += exp;
    if (level.exp && this._exp >= level.exp) {
      this._exp -= level.exp;
      this._level++;
      SocProvider.operator.sendEvent(AchievementsKeys.LEVEL, this._level);
      if (this._exp) {
        this.addExp(0);
      }
      if (this._level == 2) {
        PushManager.refreshDaily();
        ImportProfilePopup.show();
      }
      this.emit(UserEvent.LEVEL);
      ProcessManager.setMode(GameMode.MENU_NEW_LEVEL).catch((error) => {
        Logger.warn(error);
      });
    }
    this.emit(UserEvent.EXPERIENCE);
  }
  changeResources(structure) {
    if (!structure.price[ResourceType.CURRENCY]) {
      for (let priceItemKey in structure.price) {
        if (!this.resources.isEnough(priceItemKey, structure.price[priceItemKey])) {
          let resource = Collections.resources.getById(priceItemKey);
          PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: sprintf.sprintf(Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES), resource.names[0]),
            button: Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES_BUTTON),
            onConfirm: () => {
              ShopMenu.setFocus(priceItemKey);
              ProcessManager.setMode(GameMode.MENU_SHOP).catch((error) => {
                Logger.warn(error);
              });
            },
          });
          return;
        }
      }
    }
    this._shop.removeOffer(structure.id);
    for (let priceItemKey2 in structure.price) {
      this.resources.spend(priceItemKey2, structure.price[priceItemKey2]);
    }
    MainConnection.instance.send(ActionMode.CHANGE_RESOURCES, {
      id: structure.id,
    });
  }
  changeName(value) {
    if (ProcessManager.user.userName == value) {
      return false;
    }
    let unnamed = !ProcessManager.user.userName || !ProcessManager.user.userName.length;
    let offer;
    if (!unnamed) {
      offer = Collections.offers.getById(OffersCollection.CHANGE_NAME_ID);
      for (let priceItemKey in offer.price) {
        if (!ProcessManager.user.resources.isEnough(priceItemKey, offer.price[priceItemKey])) {
          let resource = Collections.resources.getById(priceItemKey);
          PopupsManager.instance.closeCurrent();
          PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: sprintf.sprintf(Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES), resource.names[0]),
            button: Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES_BUTTON),
            onConfirm: () => {
              ShopMenu.setFocus(ResourceType.RUBY);
              ProcessManager.setMode(GameMode.MENU_SHOP).catch((error) => {
                Logger.warn(error);
              });
            },
          });
          return false;
        }
      }
    }
    if (value.length < Config.USER_NAME_MIN || value.length > Config.USER_NAME_MAX) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(
          Locale.getByKey(LocaleMap.CHANGE_NAME_SIZE),
          Config.USER_NAME_MIN,
          Config.USER_NAME_MAX,
        ),
        button: Locale.getByKey(LocaleMap.OK),
      });
      return false;
    }
    if (!Locale.filterString(value)) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: Locale.getByKey(LocaleMap.CHANGE_NAME_INCORRECT),
        button: Locale.getByKey(LocaleMap.OK),
      });
      return false;
    }
    ProcessManager.user.userName = value;
    if (!unnamed) {
      for (let priceItemKey2 in offer.price) {
        ProcessManager.user.resources.spend(priceItemKey2, offer.price[priceItemKey2]);
      }
    }
    MainConnection.instance.send(ActionMode.SET_USER_NAME, {
      name: ProcessManager.user.userName,
    });
    PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
      title: Locale.getByKey(LocaleMap.WARNING),
      message: sprintf.sprintf(Locale.getByKey(LocaleMap.CHANGE_NAME_SUCCESS), value),
      button: Locale.getByKey(LocaleMap.OK),
    });
    return true;
  }
  get exp() {
    return this._exp;
  }
  appendTrophy(trophy) {
    if (this._trophy + trophy < 0) {
      throw new Error(this + " append trophy error");
    }
    this.trophy = this.trophy + trophy;
    if (this._trophy == Config.RATE_TROPHY) {
      RatePopup.show();
    } else if (this._trophy == Config.SET_NAME_TROPHY) {
      SetNamePopup.show();
    }
  }
  get trophy() {
    return this._trophy;
  }
  set trophy(trophy) {
    this._trophy = trophy;
    if (!this.league || this.league.from > this._trophy || (this.league.to && this.league.to < this._trophy)) {
      this.league = Collections.leagues.getByTrophy(this._trophy);
      this.emit(UserEvent.LEAGUE, this.league);
    }
    this.emit(UserEvent.TROPHY);
  }
  get userName() {
    return this._userName;
  }
  set userName(userName) {
    this._userName = userName;
    this.emit(UserEvent.USER_NAME);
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
  get quests() {
    return this._quests;
  }
  get shop() {
    return this._shop;
  }
  get social() {
    return this._social;
  }
  isTutorialAvailable(id) {
    return this.tutorial.indexOf(id) != -1;
  }
  isTutorialDone() {
    return !this.isTutorialAvailable(TutorialConf.TUTORIAL_10.id);
  }
  isFirstTutorialDone(unnamed = true) {
    let result = !this.isTutorialAvailable(TutorialConf.TUTORIAL_7.id);
    if (!result && unnamed) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: Locale.getByKey(LocaleMap.TUT_CLOSED),
        button: Locale.getByKey(LocaleMap.OK),
      });
    }
    return result;
  }
  addToStory(playerKey) {
    this.story.push({
      uid: playerKey,
      time: GlobalTimer.sTime,
    });
  }
  getStoryGames(uid) {
    let storyItem;
    let result = 0;
    let value;
    for (let lastIndex = this.story.length - 1; lastIndex >= 0; lastIndex--) {
      storyItem = this.story[lastIndex];
      value = GlobalTimer.sTime - storyItem.time;
      if (value > Config.twinProtectTime) {
        this.story.splice(lastIndex, 1);
      } else if (storyItem.uid == uid) {
        result = value;
      }
    }
    return result;
  }
  removeTutorial(id) {
    let index = this.tutorial.indexOf(id);
    if (index != -1) {
      this.tutorial.splice(index, 1);
      MainConnection.instance.send(ActionMode.TUTORIAL, {
        t: id,
      });
    }
  }
  static TEAMMATES = ["REMOVED", "REMOVED", "REMOVED", "localunknown_user", "REMOVED"];
}
