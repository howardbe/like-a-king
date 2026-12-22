import { OfferType, OfferStructure } from "../../offers/OfferStructure.js";
import { Collections } from "../../Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { UserEvent } from "../UserEvent.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { GameMode } from "../../../main/GameMode.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { PopupsManager } from "../../../gui/popups/PopupsManager.js";
import { OfferPopup } from "../../../gui/popups/templates/offerPopup/OfferPopup.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
export class UserShop {
  constructor() {
    this.isChanged = false;
  }
  init(unnamed) {
    ProcessManager.instance.removeListener(GlobalEvent.CHANGE_GAME_MODE, this.showActivePersonal, this);
    this.rfm = unnamed.rfm;
    let active = unnamed.active;
    this.active = [];
    let userOffer;
    if (active) {
      let offer;
      for (let activeItem of active) {
        offer = Collections.offers.getById(activeItem.id);
        if (offer && !activeItem.completed) {
          userOffer = new UserOffer(offer, activeItem.expire, activeItem.isNew, activeItem.data ? activeItem.data : {});
          if (!this.isChanged && userOffer.isNew && userOffer.structure.type == OfferType.MASS) {
            this.isChanged = true;
          }
          this.active.push(userOffer);
        }
      }
    }
    this.currentSale = Collections.sales.getActual();
    this.setLoyaltyBonus(unnamed.loyalty);
    this.checkNext().catch((error) => {
      Logger.warn("Check next offer time in init error:", error);
    });
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_GAME_MODE, this.showActivePersonal, this);
  }
  setLoyaltyBonus(loyalty) {
    this.loyaltyBonus = new UserLoyaltyBonus(loyalty);
    ProcessManager.user.emit(UserEvent.LOYALTY_BONUS_CHANGED, this.loyaltyBonus);
  }
  addOffer(structure, expire, data) {
    let userOffer = new UserOffer(structure, expire, 1, data);
    this.active.push(userOffer);
    this.update();
    if (structure.type == OfferType.PERSONAL) {
      ProcessManager.user.emit(UserEvent.NEW_PERSONAL_OFFER, userOffer);
      this.showActivePersonal(ProcessManager.instance.gameMode);
    } else {
      ProcessManager.user.emit(UserEvent.NEW_MASS_OFFER, userOffer);
    }
  }
  removeOffer(id) {
    let activeItem;
    let list = [];
    let list2 = [];
    for (let lastIndex = this.active.length - 1; lastIndex >= 0; lastIndex--) {
      activeItem = this.active[lastIndex];
      if (activeItem.structure.id == id) {
        this.active.splice(lastIndex, 1);
        if (activeItem.structure.type == OfferType.PERSONAL) {
          list2.push(activeItem);
        } else {
          list.push(activeItem);
        }
      }
    }
    if (list.length) {
      ProcessManager.user.emit(UserEvent.REMOVE_MASS_OFFER, list);
      this.update();
    }
    if (list2.length) {
      ProcessManager.user.emit(UserEvent.REMOVE_PERSONAL_OFFER, list2);
      this.update();
    }
  }
  showActivePersonal(gameMode) {
    if (UserShop.MODES_TO_PERSONAL.indexOf(gameMode) == -1) {
      return;
    }
    for (let activeItem of this.active) {
      if (activeItem.isNew && activeItem.structure.type == OfferType.PERSONAL) {
        this.removeIsNewState(OfferType.PERSONAL);
        PopupsManager.addPopup(OfferPopup, PopupMode.QUEUE_PUSH, {
          offer: activeItem,
        });
      }
    }
  }
  removeIsNewState(personal) {
    let flag;
    for (let activeItem of this.active) {
      if (activeItem.isNew && activeItem.structure.type == personal) {
        flag = true;
        activeItem.isNew = 0;
      }
    }
    if (flag) {
      MainConnection.instance.send(ActionMode.REM_NEW_MARK_OFFER, {
        type: personal,
      });
      if (personal == OfferType.MASS) {
        this.isChanged = false;
        ProcessManager.user.emit(UserEvent.CHANGE_MASS_OFFER_WARN);
      } else {
        ProcessManager.user.emit(UserEvent.CHANGE_PERSONAL_OFFER_WARN);
      }
    }
  }
  update() {
    let list = [];
    let list2 = [];
    let sTime = GlobalTimer.sTime;
    let activeItem;
    let isChanged = this.isChanged;
    this.isChanged = false;
    for (let lastIndex = this.active.length - 1; lastIndex >= 0; lastIndex--) {
      activeItem = this.active[lastIndex];
      if (activeItem.expire <= sTime) {
        this.active.splice(lastIndex, 1);
        if (activeItem.structure.type == OfferType.MASS) {
          list.push(activeItem);
        } else {
          list2.push(activeItem);
        }
        continue;
      }
      if (!this.isChanged && activeItem.isNew && activeItem.structure.type == OfferType.MASS) {
        this.isChanged = true;
      }
    }
    if (!this.isChanged) {
      this.isChanged = this.loyaltyBonus.time <= sTime;
    }
    if (list.length) {
      ProcessManager.user.emit(UserEvent.MASS_OFFER_EXPIRED, list);
    }
    if (list2.length) {
      ProcessManager.user.emit(UserEvent.PERSONAL_OFFER_EXPIRED, list2);
    }
    if (this.isChanged != isChanged) {
      ProcessManager.user.emit(UserEvent.SHOP_CHANGED);
    }
    this.currentSale = Collections.sales.getActual();
    this.checkNext().catch((error) => {
      Logger.warn("Check next offer time error:", error);
    });
  }
  async checkNext() {
    clearTimeout(this.timer);
    let infinity = Infinity;
    let sTime = GlobalTimer.sTime;
    if (this.currentSale && this.currentSale.expire <= sTime) {
      this.update();
      return;
    }
    for (let activeItem of this.active) {
      if (activeItem.expire < sTime) {
        this.update();
        return;
      }
      if (activeItem.expire > sTime && infinity > activeItem.expire) {
        infinity = activeItem.expire;
      }
    }
    if (this.currentSale && this.currentSale.expire < infinity) {
      infinity = this.currentSale.expire;
    }
    if (this.loyaltyBonus.time < infinity) {
      infinity = this.loyaltyBonus.time;
    }
    if (isFinite(infinity)) {
      this.timer = setTimeout(this.update.bind(this), infinity - sTime);
    }
  }
  getStatic() {
    let result = [];
    for (let staticValueItem of Collections.offers.getStatic()) {
      if (!OfferStructure.isLevelEnough(staticValueItem, ProcessManager.user.level)) {
        continue;
      }
      if (staticValueItem.groups && staticValueItem.groups.indexOf(this.rfm) == -1) {
        continue;
      }
      if (
        (staticValueItem.expire && GlobalTimer.sTime > staticValueItem.expire) ||
        (staticValueItem.start && GlobalTimer.sTime < staticValueItem.start)
      ) {
        continue;
      }
      result.push(staticValueItem);
    }
    return result;
  }
  getActive() {
    return this.active;
  }
  isActive(structure) {
    return this.active.indexOf(structure) != -1;
  }
  static MODES_TO_PERSONAL = [GameMode.MENU_BATTLE];
}
export class UserOffer {
  constructor(structure, expire, isNew, data) {
    this.structure = structure;
    this.expire = expire;
    this.isNew = isNew;
    this.data = data;
  }
}
export class UserLoyaltyBonus {
  constructor(loyalty) {
    this.time = loyalty.time;
    this.structure = Collections.loyalty.getById(loyalty.id);
    this.loot = this.structure.getByLevel(loyalty.lvl);
  }
}
