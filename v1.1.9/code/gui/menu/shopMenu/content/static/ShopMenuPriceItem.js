import { Button } from "../../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ShopMenuPriceIcon } from "./ShopMenuPriceIcon.js";
import { SocProvider } from "../../../../../soc/SocProvider.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { Collections } from "../../../../../collections/Collections.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
import { ResourceType } from "../../../../../collections/reources/ResourceType.js";
import { ShopMenuBoxIcon } from "./ShopMenuBoxIcon.js";
import { PriceLabel } from "../../../../assets/PriceLabel.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
import { PopupsManager } from "../../../../popups/PopupsManager.js";
import { ConfirmPopup } from "../../../../popups/templates/ConfirmPopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class ShopMenuPriceItem {
  async makeContent(structure) {
    this.structure = structure;
    const value = 386;
    const value2 = value / 2;
    let container = new Container();
    let text;
    if (this.structure.box) {
      text = "shopMenu_itemBack3.png";
    } else if (this.structure.loot.resources && this.structure.loot.resources[ResourceType.COINS]) {
      text = "shopMenu_itemBack1.png";
    } else {
      text = "shopMenu_itemBack2.png";
    }
    let sprite = new Sprite(Texture.fromImage(text));
    container.addChild(sprite);
    if (this.structure.sale) {
      let sprite2 = new Sprite(Texture.fromImage("shopMenu_saleBack.png"));
      sprite2.y = 243;
      container.addChild(sprite2);
    }
    let bitmapText;
    bitmapText = new BitmapText(
      this.structure.name + (this.structure.sale ? " + " + this.structure.sale + "%" : ""),
      Fonts.SHOP_MENU_PRICE_NAME,
    );
    bitmapText.anchor = 0.5;
    bitmapText.position.set(value2, 290);
    if (bitmapText.textWidth > 355) {
      bitmapText.width = 355;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    container.addChild(bitmapText);
    let priceLabel = new PriceLabel();
    priceLabel.init(this.structure.price).catch((error) => {
      Logger.warn("Make price error:", error);
    });
    priceLabel.position.set(value2, 600);
    container.addChild(priceLabel);
    this.button = new Button(container);
    if (this.structure.box) {
      this.icon = new ShopMenuBoxIcon();
      await this.icon.init(this.structure.box).catch((error2) => {
        Logger.warn("Init shop menu box icon error", error2);
      });
      this.icon.disp.y = -105;
    } else {
      this.icon = new ShopMenuPriceIcon();
      await this.icon.init(this.structure.icon).catch((error3) => {
        Logger.warn("Init shop menu price icon error", error3);
      });
      this.icon.disp.y = -185;
    }
    this.button.view.addChild(this.icon);
    if (this.structure.box) {
      this.makeBoxContent(container);
    } else {
      this.makeResourceContent(container);
    }
    if (
      ProcessManager.user.shop.currentSale &&
      ProcessManager.user.shop.currentSale.sales.indexOf(this.structure.id) != -1
    ) {
      let sprite3 = new Sprite(Texture.fromImage("salesLabel"));
      sprite3.anchor.set(0.5);
      sprite3.scale.set(0.7);
      sprite3.position.set(40, 60);
      sprite3.rotation = MathUtils.toRadian(-45);
      container.addChild(sprite3);
    }
  }
  makeBoxContent(container2) {
    const value = 193;
    const value2 = 460;
    let container = new Container();
    let resource;
    let map = {};
    let category;
    let loot;
    if (!this.structure.loot.resources && !this.structure.loot.cards) {
      loot = Collections.loots.getById(this.structure.box).loot;
    } else {
      loot = this.structure.loot;
    }
    if (loot.cards) {
      for (let card of loot.cards) {
        category = card.category;
        if (!map[category]) {
          map[category] = card.count;
        } else {
          map[category] += card.count;
        }
      }
      let cardCategorye;
      for (let unnamed in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(unnamed));
        this.makeContentItem(
          container,
          cardCategorye.colorIcon,
          Locale.getByKey(cardCategorye.name) + ": " + map[unnamed],
          Fonts.SHOP_MENU_BOX_CONTENT,
        );
      }
    }
    if (loot.resources) {
      for (let resourceKey in loot.resources) {
        resource = Collections.resources.getById(resourceKey);
        this.makeContentItem(
          container,
          resource.icon,
          Locale.getNumerableMessage(
            loot.resources[resourceKey][0],
            resource.names[1],
            resource.names[2],
            resource.names[3],
            false,
          ),
          Fonts.SHOP_MENU_BOX_CONTENT,
        );
      }
    }
    container.position.set(value - container.width / 2, value2 - container.height / 2);
    container2.addChild(container);
  }
  makeResourceContent(container2) {
    const value = 193;
    const value2 = 460;
    let resources = this.structure.loot.resources;
    let resource;
    let container = new Container();
    for (let resourceKey in resources) {
      resource = Collections.resources.getById(resourceKey);
      this.cellResource = resourceKey;
      if (resources[resourceKey][0] != resources[resourceKey][1]) {
        this.makeContentItem(
          container,
          resource.icon,
          MathUtils.nbrToStr(resources[resourceKey][0]) + "-" + MathUtils.nbrToStr(resources[resourceKey][0]),
          Fonts.SHOP_MENU_RES_CONTENT,
        );
      } else {
        this.makeContentItem(
          container,
          resource.icon,
          MathUtils.nbrToStr(resources[resourceKey][0]),
          Fonts.SHOP_MENU_RES_CONTENT,
        );
      }
    }
    container.position.set(value - container.width / 2, value2 - container.height / 2);
    container2.addChild(container);
  }
  makeContentItem(container, icon, unnamed, unnamed2) {
    const value = 10;
    const value2 = 7;
    let bitmapText = new BitmapText(unnamed, unnamed2);
    let sprite = new Sprite(Texture.fromImage(icon));
    let height = container.height;
    sprite.height = bitmapText.textHeight * 0.8;
    sprite.scale.x = sprite.scale.y;
    sprite.y = height + (height ? value2 : 0);
    container.addChild(sprite);
    bitmapText.position.set(sprite.width + value, sprite.y + sprite.height / 2 - bitmapText.textHeight / 2 - 3);
    container.addChild(bitmapText);
  }
  onTap() {
    if (this.structure.price[ResourceType.CURRENCY]) {
      SocProvider.operator.showPayment(
        this.structure.img,
        this.structure.name,
        this.structure.id,
        this.structure.price[ResourceType.CURRENCY],
      );
    } else {
      PopupsManager.addPopup(ConfirmPopup, PopupMode.QUEUE_PUSH, {
        confirmButton: Locale.getByKey(LocaleMap.OK),
        cancelButton: Locale.getByKey(LocaleMap.CANCEL),
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.SHOP_CONFIRM), this.structure.name),
        confirmCallback: () => {
          ProcessManager.user.changeResources(this.structure);
        },
      });
    }
  }
  activate() {
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
    this.icon.activate();
  }
  deactivate() {
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
    this.icon.deactivate();
  }
  getDisplay() {
    return this.button.view;
  }
  destroy() {
    this.icon.destroy();
    this.deactivate();
    this.button.destroy();
  }
}
