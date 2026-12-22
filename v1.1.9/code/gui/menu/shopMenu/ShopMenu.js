import { BaseMenu } from "../BaseMenu.js";
import { Pane, PaneMode } from "../../../com/valsap/ui/pane/Pane.js";
import { ShopMenuPage } from "./content/static/ShopMenuPage.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { ShopMenuInteractive } from "./interactive/ShopMenuInteractive.js";
import { OfferType } from "../../../collections/offers/OfferStructure.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ShopMenuSpecial } from "./content/special/ShopMenuSpecial.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { TilingBackground } from "../../assets/TilingBackground.js";
import { ShopMenuSalesCell } from "./content/ShopMenuSalesCell.js";
import { Collections } from "../../../collections/Collections.js";
import { ShopMenuLoyaltyCell } from "./content/ShopMenuLoyaltyCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Config } from "../../../collections/Config.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ShopMenu extends BaseMenu {
  constructor() {
    super(...arguments);
    this.isFirstShow = true;
  }
  static setFocus(focusResource) {
    this.FOCUS_RESOURCE = focusResource;
  }
  async init() {
    await super.init();
    this.back = new TilingBackground();
    let sprite = new Sprite(Texture.fromImage("lightAsset"));
    sprite.tint = TilingBackground.VIOLET.color;
    sprite.width = 3000;
    sprite.height = 900;
    sprite.anchor.set(0.5, 0.5);
    this.back.addChild(sprite);
    await this.back.init(TilingBackground.VIOLET);
    this.container.addChild(this.back);
    this.pane = new Pane(ShopMenuPage.SIZES.x, ShopMenuPage.SIZES.y, 0, 1, 100, PaneMode.H);
    this.pane.position.set(-GlobalScene.centerX, -GlobalScene.centerY + 20);
    this.container.addChild(this.pane);
    this.interactive = new ShopMenuInteractive(this.container);
    this.closeField = new BitmapText(
      sprintf.sprintf(Locale.getByKey(LocaleMap.SHOP_CLOSED_LEVEL), Config.SHOP_LEVEL),
      Fonts.SHOP_MENU_CLOSE,
    );
    this.closeField.anchor = 0.5;
    this.container.addChild(this.closeField);
    ProcessManager.user.addListener(UserEvent.MASS_OFFER_EXPIRED, this.offerExpired, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_MASS_OFFER, this.offerExpired, this);
    await this.makeContent().catch((error) => {
      Logger.warn("Offer expired shop remake error:", error);
    });
  }
  async makeContent() {
    await this.pane.clearAll();
    let shopMenuPage;
    let list = [];
    let shopMenuLoyaltyCell = new ShopMenuLoyaltyCell();
    await shopMenuLoyaltyCell.init();
    list.push(shopMenuLoyaltyCell);
    if (ProcessManager.user.shop.currentSale) {
      let shopMenuSalesCell = new ShopMenuSalesCell(ProcessManager.user.shop.currentSale);
      await shopMenuSalesCell.init();
      list.push(shopMenuSalesCell);
    }
    let list2 = [];
    let active = ProcessManager.user.shop.getActive();
    if (active.length) {
      let shopMenuSpecial;
      for (let activeItem of active) {
        if (activeItem.structure.type == OfferType.MASS) {
          shopMenuSpecial = new ShopMenuSpecial(activeItem);
          shopMenuSpecial.init().catch((error) => {
            Logger.warn("Init special shop page error:", error);
          });
          list.push(shopMenuSpecial);
        }
      }
    }
    let staticValue;
    if (ProcessManager.user.shop.currentSale) {
      staticValue = [];
      let offer;
      for (let product of ProcessManager.user.shop.currentSale.products) {
        offer = Collections.offers.getById(product);
        if (offer) {
          staticValue.push(offer);
        }
      }
    } else {
      staticValue = ProcessManager.user.shop.getStatic();
    }
    for (let staticValueItem of staticValue) {
      if (!staticValueItem.groups || staticValueItem.groups.indexOf(ProcessManager.user.shop.rfm) != -1) {
        if (!list2[staticValueItem.pack]) {
          list2[staticValueItem.pack] = [];
        }
        list2[staticValueItem.pack].push(staticValueItem);
      }
    }
    for (let unnamed in list2) {
      shopMenuPage = new ShopMenuPage(list2[unnamed]);
      shopMenuPage.init().catch((error2) => {
        Logger.warn("Init shop page error:", error2);
      });
      list.push(shopMenuPage);
    }
    let value = (GlobalScene.fsWidth - 1328) / 2;
    await this.pane.setSizes(GlobalScene.fsWidth, 800, value, value);
    this.pane.add(list).catch((error3) => {
      Logger.warn(error3);
    });
  }
  offerExpired() {
    this.makeContent().catch((error) => {
      Logger.warn("Offer expired shop remake error:", error);
    });
  }
  async show(unnamed) {
    await super.show(unnamed);
    if (ProcessManager.user.level < Config.SHOP_LEVEL) {
      this.closeField.visible = true;
      this.pane.visible = false;
      return;
    }
    this.pane.visible = true;
    this.closeField.visible = false;
    this.interactive.show().catch((error) => {
      Logger.warn("Animate shop activate error:", error);
    });
    this.pane.activate().catch((error2) => {
      Logger.warn("Shop menu activate error:", error2);
    });
    ProcessManager.user.shop.removeIsNewState(OfferType.MASS);
    if (ShopMenu.FOCUS_RESOURCE) {
      let cell2;
      let cell3;
      for (let cell of this.pane.cells) {
        if (!cell.items) {
          continue;
        }
        cell2 = cell;
        for (let item of cell2.items) {
          if (item.cellResource == ShopMenu.FOCUS_RESOURCE) {
            cell3 = cell;
            break;
          }
        }
        if (cell3) {
          await this.pane.align(cell3);
          break;
        }
      }
      delete ShopMenu.FOCUS_RESOURCE;
    } else if (this.isFirstShow) {
      this.pane.showZeroScroll();
    }
    this.isFirstShow = false;
  }
  async hide() {
    await super.hide();
    this.interactive.hide().catch((error) => {
      Logger.warn("Animate shop deactivate error:", error);
    });
    this.pane.deactivate().catch((error2) => {
      Logger.warn("Hide menu activate error:", error2);
    });
  }
  async onResize() {
    await super.onResize();
    this.interactive.onResize();
    let value = (GlobalScene.fsWidth - 1328) / 2;
    this.pane.setSizes(GlobalScene.fsWidth, 800, value, value).catch((error) => {
      Logger.warn(error);
    });
    this.pane.position.set(-GlobalScene.centerX, -GlobalScene.centerY + 20);
    this.back.onResize().catch();
  }
}
