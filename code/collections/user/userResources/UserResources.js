import { UserResourceItem } from "./UserResourceItem.js";
import { UserResourcesEvent } from "./UserResourcesEvent.js";
import { Collections } from "../../Collections.js";
import { PopupsManager } from "../../../gui/popups/PopupsManager.js";
import { PopupMode } from "../../../gui/popups/PopupMode.js";
import { Locale } from "../../locale/Locale.js";
import { LocaleMap } from "../../locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { ShopMenu } from "../../../gui/menu/shopMenu/ShopMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { AppMode } from "../../../main/AppMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { NotEnoughtResourcePopup } from "../../../gui/popups/templates/NotEnoughtResourcePopup.js";
import { SavesManager } from "../../../main/SavesManager.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class UserResources extends EventEmitter {
  constructor() {
    super();
    this.resources = [];
  }
  init(e) {
    let userResourceItem;
    let s;
    for (let a in e) {
      s = e[a];
      userResourceItem = new UserResourceItem(a, s.count);
      this.resources[a] = userResourceItem;
    }
  }
  spend(coins, price, i, id) {
    let a = this.getById(coins);
    if (a.count < price) {
      throw new Error("Spend resource error: " + coins + " is not enough");
    }
    this.setResource(a, a.count - price);
  }
  append(coins, t, i, s) {
    let a = this.getById(coins);
    t += a.count;
    this.setResource(a, t);
  }
  setResource(resource, t) {
    resource.count = t;
    SavesManager.save();
    this.emit(UserResourcesEvent.REFRESH, resource);
  }
  isEnough(coins, price, i) {
    let value = this.getById(coins).count - price;
    if (value < 0) {
      if (i) {
        let resource = Collections.resources.getById(coins);
        PopupsManager.instance.closeCurrent();
        let numerableMessage = Locale.getNumerableMessage(
          Math.abs(value),
          resource.names[1],
          resource.names[2],
          resource.names[3],
        );
        PopupsManager.add(NotEnoughtResourcePopup, PopupMode.POPUP, {
          title: Locale.getByKey(LocaleMap.WARNING),
          message: sprintf.sprintf(Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES), numerableMessage),
          button: Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES_BUTTON),
          onConfirm: () => {
            ShopMenu.setFocusResource(coins);
            ProcessManager.setMode(AppMode.MENU_SHOP).catch((error) => {
              Logger.warn(error);
            });
          },
        });
      }
      return false;
    }
    return true;
  }
  getById(coins) {
    return this.resources[coins];
  }
  getData() {
    let result = {};
    for (let resourceKey in this.resources) {
      result[resourceKey] = this.resources[resourceKey];
    }
    return result;
  }
}
