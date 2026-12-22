import { Button } from "../../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../com/valsap/ui/UIComEvent.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { ShopMenuBoxIcon } from "./ShopMenuBoxIcon.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { ShopMenu } from "../../ShopMenu.js";
import { TextUtility } from "../../../../../collections/assets/TextUtility.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ShopMenuItemFreeInfo } from "../ShopMenuItemFreeInfo.js";
import { ShopMenuFreeLabel } from "../ShopMenuFreeLabel.js";
import { WarnIcon } from "../../../../assets/WarnIcon.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { GlobalTimer } from "../../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../main/time/TimerEvent.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class ShopMenuPinyata10 extends PaneCell {
  constructor() {
    super(ShopMenu.SIZES.x, 1);
  }
  async makeContent(callback, structure) {
    this.callback = callback;
    this.structure = structure;
    const value = 193;
    let bitmapText;
    let container = new Container();
    let _ = Sprite.fromImage("shopMenu_itemBackPinyata10.png");
    container.addChild(_);
    this.button = new Button(container);
    bitmapText = new BitmapText(this.structure.name, Fonts.SHOP_MENU_PRICE_NAME);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(value, 290);
    if (bitmapText.textWidth > 355) {
      bitmapText.width = 355;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    container.addChild(bitmapText);
    bitmapText = TextUtility.make(Locale.getByKey(LocaleMap.OFFER_PINYATA_10_VALUE), 40);
    bitmapText.anchor = 0.5;
    bitmapText.maxWidth = ShopMenu.SIZES.x - 40;
    bitmapText.position.set(value, 400);
    container.addChild(bitmapText);
    bitmapText = TextUtility.make(Locale.getByKey(LocaleMap.OFFER_PINYATA_10_DESC), 32, 16776960);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(value, 480);
    bitmapText.maxWidth = ShopMenu.SIZES.x - 50;
    container.addChild(bitmapText);
    if (this.structure.freeTime) {
      this.freeLabel = new ShopMenuFreeLabel();
      this.freeLabel.position.set(value, 590);
      container.addChild(this.freeLabel);
      this.freeInfo = new ShopMenuItemFreeInfo(structure);
      container.addChild(this.freeInfo);
      this.freeWarn = new WarnIcon(container);
      this.freeWarn.skin.position.set(50, 200);
    }
    this.icon = new ShopMenuBoxIcon();
    await this.icon.init(this.structure.box).catch((error) => {
      Logger.warn("Init shop menu box icon error", error);
    });
    this.icon.disp.y = -105;
    this.button.view.addChild(this.icon);
    this.addChild(this.button.view);
    let v = Sprite.fromImage("shopMenu_itemBackPinyata10_asset1.png");
    v.position.set(30, -190);
    this.button.view.addChild(v);
  }
  onTap() {
    this.callback(this);
  }
  changeFocus(focus) {
    this.focus = focus;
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
