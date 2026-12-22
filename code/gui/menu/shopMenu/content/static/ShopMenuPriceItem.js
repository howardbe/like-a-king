import { Button } from "../../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../com/valsap/ui/UIComEvent.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { ShopMenuPriceIcon } from "./ShopMenuPriceIcon.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { Collections } from "../../../../../collections/Collections.js";
import { ResourceType } from "../../../../../collections/reources/ResourceType.js";
import { ShopMenuBoxIcon } from "./ShopMenuBoxIcon.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { ShopMenuItemFreeInfo } from "../ShopMenuItemFreeInfo.js";
import { GlobalTimer } from "../../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../main/time/TimerEvent.js";
import { WarnIcon } from "../../../../assets/WarnIcon.js";
import { ShopMenu } from "../../ShopMenu.js";
import { ShopMenuItemContent } from "./ShopMenuItemContent.js";
import { ShopMenuFreeLabel } from "../ShopMenuFreeLabel.js";
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class ShopMenuPriceItem extends PaneCell {
  constructor() {
    super(ShopMenu.SIZES.x, 1);
  }
  async makeContent(callback, structure) {
    this.callback = callback;
    this.structure = structure;
    let s;
    let container = new Container();
    s = this.structure.box
      ? "shopMenu_itemBack3.png"
      : this.structure.loot.resources && this.structure.loot.resources[ResourceType.COINS]
        ? "shopMenu_itemBack1.png"
        : "shopMenu_itemBack2.png";
    let bitmapText;
    let sprite = new Sprite(Texture.fromImage(s));
    container.addChild(sprite);
    bitmapText = new BitmapText(this.structure.name, Fonts.SHOP_MENU_PRICE_NAME);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(193, 290);
    if (bitmapText.textWidth > 355) {
      bitmapText.width = 355;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    container.addChild(bitmapText);
    this.button = new Button(container);
    if (this.structure.box) {
      this.icon = new ShopMenuBoxIcon();
      await this.icon.init(this.structure.box).catch((error) => {
        Logger.warn("Init shop menu box icon error", error);
      });
      this.icon.disp.y = -105;
    } else {
      this.icon = new ShopMenuPriceIcon();
      await this.icon.init(this.structure.icon).catch((error2) => {
        Logger.warn("Init shop menu price icon error", error2);
      });
      this.icon.disp.y = -185;
    }
    this.button.view.addChild(this.icon);
    if (this.structure.freeTime) {
      this.freeLabel = new ShopMenuFreeLabel();
      this.freeLabel.position.set(193, 590);
      container.addChild(this.freeLabel);
      this.freeInfo = new ShopMenuItemFreeInfo(structure);
      container.addChild(this.freeInfo);
      this.freeWarn = new WarnIcon(container);
      this.freeWarn.skin.position.set(50, 200);
    }
    let loot = this.structure.loot ? this.structure.loot : Collections.loots.getById(this.structure.box).loot;
    this.content = new ShopMenuItemContent(loot);
    if (this.structure.box) {
      this.content.makeBoxContent();
      this.content.position.set(43, 450 - this.content.height / 2);
    } else {
      this.content.makeResourceContent();
      this.content.position.set(193 - this.content.width / 2, 450 - this.content.height / 2 + 5);
    }
    container.addChild(this.content);
    this.addChild(this.button.view);
  }
  onTap() {
    this.callback(this);
  }
  changeFocus(focus) {
    this.focus = focus;
    if (this.structure.freeTime) {
      this.changeFree();
    }
  }
  changeFree() {
    let free = ProcessManager.user.shop.getFree(this.structure.id);
    if (!free) {
      this.freeWarn.hide();
      this.freeLabel.visible = false;
      GlobalTimer.instance.removeListener(TimerEvent.TICK, this.changeFree, this);
      return;
    }
    if (free + this.structure.freeTime <= GlobalTimer.sTime) {
      this.freeWarn.show();
      this.freeLabel.visible = true;
      GlobalTimer.instance.removeListener(TimerEvent.TICK, this.changeFree, this);
    } else {
      this.freeWarn.hide();
      this.freeLabel.visible = false;
    }
  }
  async show() {
    if (this.structure.freeTime) {
      this.freeInfo.show();
      GlobalTimer.instance.addListener(TimerEvent.TICK, this.changeFree, this);
      this.changeFree();
    }
    return super.show();
  }
  async hide() {
    if (this.structure.freeTime) {
      this.freeInfo.hide();
    }
    return super.hide();
  }
  async activate() {
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
    this.icon.activate();
  }
  async deactivate() {
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
    this.icon.deactivate();
  }
  getDisplay() {
    return this.button.view;
  }
  destroy() {
    this.icon.destroy();
    this.button.destroy();
  }
}
