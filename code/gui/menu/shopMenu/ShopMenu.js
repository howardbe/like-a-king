import { BaseMenu } from "../BaseMenu.js";
import { Pane, PaneMode } from "../../../com/valsap/ui/pane/Pane.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { ShopMenuInteractive } from "./interactive/ShopMenuInteractive.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { TilingBackground } from "../../assets/backgrounds/TilingBackground.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { ShopMenuShelter } from "./ShopMenuShelter.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { ShopMenuPriceItem } from "./content/static/ShopMenuPriceItem.js";
import { ShopMenuSpace } from "./content/ShopMenuSpace.js";
import { AppMode } from "../../../main/AppMode.js";
import { ShopMenuDetails } from "./ShopMenuDetails.js";
import { ShopMenuPinyata10 } from "./content/static/ShopMenuPinyata10.js";
import { AdsManager } from "../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../main/ads/AdEventConfig.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { PopupTextAnimated } from "../../assets/PopupTextAnimated.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
const Point = PIXI.Point;
export class ShopMenu extends BaseMenu {
  static setFocusResource(focusResource) {
    this.focusResource = focusResource;
    if (ProcessManager.instance.mode.equals(AppMode.MENU_SHOP)) {
      ProcessManager.instance.appMenu.shopMenu.focusItem();
    }
  }
  async init() {
    await super.init();
    this.back = new TilingBackground();
    await this.back.init(TilingBackground.VIOLET);
    this.container.addChild(this.back);
    this.pane = new Pane(1, ShopMenu.SIZES.y, 0, 1, 20, PaneMode.H);
    this.container.addChild(this.pane);
    this.shelter = new ShopMenuShelter(this.hidePrice.bind(this));
    this.container.addChild(this.shelter);
    this.interactive = new ShopMenuInteractive(this.container);
    this.details = new ShopMenuDetails(this.container);
    ProcessManager.user.addListener(UserEvent.OFFER_STATIC_DONE, this.remakeContent, this);
    ProcessManager.user.addListener(UserEvent.OFFER_LIST_NEW, this.remakeContent, this);
    ProcessManager.user.addListener(UserEvent.OFFER_LIST_EXPIRED, this.remakeContent, this);
    ProcessManager.user.addListener(UserEvent.OFFER_LIST_EMPTY, this.remakeContent, this);
    ProcessManager.user.addListener(UserEvent.LEVEL, this.remakeContent, this);
    ProcessManager.user.addListener(UserEvent.ON_PAYER, this.remakeContent, this);
    await this.makeContent().catch((error) => {
      Logger.warn("Offer expired shop remake error:", error);
    });
  }
  async makeContent() {
    await this.pane.clearAll();
    let shopMenuPinyata10;
    let list = [];
    this.resourceCells = [];
    let pack;
    let staticValue = ProcessManager.user.shop.getStatic();
    for (let staticValueItem of staticValue) {
      if (staticValueItem.display) {
        if (staticValueItem.display === "pinyata_x10") {
          shopMenuPinyata10 = new ShopMenuPinyata10();
        }
      } else {
        shopMenuPinyata10 = new ShopMenuPriceItem();
        if (!staticValueItem.box && staticValueItem.loot && staticValueItem.loot.resources) {
          this.resourceCells.push(shopMenuPinyata10);
        }
      }
      await shopMenuPinyata10.makeContent(this.showPrice.bind(this), staticValueItem);
      list.push(shopMenuPinyata10);
    }
    list.sort(ShopMenu.sortCells);
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      shopMenuPinyata10 = list[lastIndex];
      if (pack) {
        if (shopMenuPinyata10.structure.pack != pack) {
          list.splice(lastIndex + 1, 0, new ShopMenuSpace());
          pack = shopMenuPinyata10.structure.pack;
        }
      } else {
        pack = shopMenuPinyata10.structure.pack;
      }
    }
    await this.pane.add(list).catch((error) => {
      Logger.warn(error);
    });
  }
  static sortCells(item, item2) {
    if (item.structure.pack > item2.structure.pack) {
      return 1;
    } else if (item.structure.pack < item2.structure.pack) {
      return -1;
    } else {
      return 0;
    }
  }
  async showAd(structure) {
    AdsManager.showRewarded(
      AdEventConfig.SHOP_OFFER,
      (t) => {
        if (t) {
          this.regOffer(structure).catch((error) => Logger.warn("Error reg offer:", error));
        }
      },
      {
        offer: structure.id,
      },
    );
  }
  async regOffer(structure) {
    await ProcessManager.setMode(AppMode.MENU_SHOP).catch((error) => Logger.warn("Error show shop:", error));
    let t = await ProcessManager.user.shop.registerLoot(structure.loot, structure.box);
    ProcessManager.user.loots.addToShowLoot({
      id: structure.id,
      loot: t,
    });
    ProcessManager.user.shop.resetFree(structure.id);
  }
  showPrice(activeCell) {
    if (this.activeCell) {
      if (
        this.activeCell.structure.freeTime &&
        ProcessManager.user.shop.getFree(this.activeCell.structure.id) + this.activeCell.structure.freeTime >
          GlobalTimer.sTime
      ) {
        PopupTextAnimated.make(Locale.getByKey(LocaleMap.SHOP_MENU_NOT_READY), Fonts.BASE_POP, this.activeCell);
        this.hidePrice();
        return;
      } else {
        if (this.activeCell.structure.id == activeCell.structure.id) {
          this.showAd(activeCell.structure).catch((error) => Logger.warn("Error show ad:", error));
        }
        this.hidePrice();
        return;
      }
    }
    const list = [
      LocaleMap.SHOP_CONFIRM_MESSAGE_1,
      LocaleMap.SHOP_CONFIRM_MESSAGE_2,
      LocaleMap.SHOP_CONFIRM_MESSAGE_3,
      LocaleMap.SHOP_CONFIRM_MESSAGE_4,
      LocaleMap.SHOP_CONFIRM_MESSAGE_5,
      LocaleMap.SHOP_CONFIRM_MESSAGE_6,
      LocaleMap.SHOP_CONFIRM_MESSAGE_7,
      LocaleMap.SHOP_CONFIRM_MESSAGE_8,
      LocaleMap.SHOP_CONFIRM_MESSAGE_9,
      LocaleMap.SHOP_CONFIRM_MESSAGE_10,
    ];
    ProcessManager.setMode(AppMode.MENU_SHOP_INFO).catch((error2) => Logger.warn("Error open shop info:", error2));
    this.activeCell = activeCell;
    this.activeCell.changeFocus(true);
    this.shelter.show(this.activeCell);
    this.details.show(this.activeCell.structure);
    this.pane.visible = false;
    this.interactive.showMessage(Locale.getByKey(ArrayUtils.getRandom(list)));
  }
  async setGameMode(gameMode) {
    if (!gameMode.equals(AppMode.MENU_SHOP_INFO)) {
      this.hidePrice(false);
    }
    return super.setGameMode(gameMode);
  }
  hidePrice(e = true) {
    if (this.activeCell) {
      this.activeCell.changeFocus(false);
      delete this.activeCell;
      this.shelter.hide();
      this.details.hide();
      this.interactive.hideMessage();
      this.pane.visible = true;
      if (e) {
        ProcessManager.setMode(AppMode.MENU_SHOP).catch((error) => Logger.warn("Error set shop mode:", error));
      }
    }
  }
  remakeContent() {
    this.hidePrice();
    this.makeContent().catch((error) => {
      Logger.warn("Offer expired shop remake error:", error);
    });
  }
  async show(e) {
    await super.show(e);
    await this.interactive.show().catch((error) => {
      Logger.warn("Animate shop activate error:", error);
    });
    await this.pane.activate().catch((error2) => {
      Logger.warn("Shop menu activate error:", error2);
    });
    this.focusItem();
  }
  focusItem() {
    let resourceCell2;
    if (ShopMenu.focusResource) {
      for (let resourceCell of this.resourceCells) {
        if (resourceCell.structure.loot.resources && resourceCell.structure.loot.resources[ShopMenu.focusResource]) {
          resourceCell2 = resourceCell;
          break;
        }
      }
      delete ShopMenu.focusResource;
    }
    if (resourceCell2) {
      this.pane.align(resourceCell2).catch((error) => Logger.warn("Error focus item:", error));
    } else {
      this.pane.showZeroScroll();
    }
  }
  async hide() {
    await super.hide();
    this.interactive.hide().catch((error) => {
      Logger.warn("Animate shop deactivate error:", error);
    });
    this.pane.deactivate().catch((error2) => {
      Logger.warn("Hide menu activate error:", error2);
    });
    this.hidePrice();
  }
  async onResize() {
    await super.onResize();
    this.interactive.onResize();
    this.pane.setSizes(AppScene.fsWidth, 860, 50, 50).catch((error) => {
      Logger.warn(error);
    });
    this.pane.position.set(-AppScene.centerX, 40 - AppScene.centerY);
    this.back.onResize().catch();
    this.shelter.onResize();
  }
  static SIZES = new Point(390, 800);
}
