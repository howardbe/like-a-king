import { PaneCell } from "../../../../com/valsap/ui/pane/PaneCell.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../../code/main/time/TimerEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Collections } from "../../../../collections/Collections.js";
import { ShopMenuPriceIcon } from "./static/ShopMenuPriceIcon.js";
import { ShopMenuBoxIcon } from "./static/ShopMenuBoxIcon.js";
import { MathUtils } from "../../../../com/valsap/utils/MathUtils.js";
import { MainConnection } from "../../../../connect/MainConnection.js";
import { ActionMode } from "../../../../connect/ActionMode.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const Point = PIXI.Point;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class ShopMenuLoyaltyCell extends PaneCell {
  constructor() {
    super(1, 1);
  }
  async init() {
    let sprite = new Sprite(Texture.fromImage("shopMenu_loyaltyItem.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.position.set(0, 20);
    this.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.LOYALTY_CELL_TITLE), Fonts.SHOP_MENU_LOYALTY_DESC);
    bitmapText.position.set(-bitmapText.textWidth / 2, -ShopMenuLoyaltyCell.SIZES.y / 2 + 30);
    this.addChild(bitmapText);
    this.nameField = new BitmapText("", Fonts.SHOP_MENU_LOYALTY_DESC);
    this.nameField.y = 140;
    this.nameField.anchor = 0.5;
    this.nameField.maxWidth = 370;
    this.addChild(this.nameField);
    this.iconContainer = new Container();
    this.addChild(this.iconContainer);
    this.timeContainer = new Container();
    this.addChild(this.timeContainer);
    let sprite2 = new Sprite(Texture.fromImage("timeIcon.png"));
    this.timeContainer.addChild(sprite2);
    let bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.LOYALTY_CELL_TIME), Fonts.SHOP_MENU_LOYALTY_TIMER_DESC);
    bitmapText2.x = 220 - bitmapText2.textWidth / 2;
    this.timeContainer.addChild(bitmapText2);
    this.timeField = new BitmapText("00:00:00", Fonts.SHOP_MENU_LOYALTY_TIMER);
    this.timeField.anchor = 0.5;
    this.timeField.position.set(220, sprite2.height - this.timeField.textHeight / 2);
    this.timeContainer.addChild(this.timeField);
    this.timeContainer.position.set(
      -ShopMenuLoyaltyCell.SIZES.x / 2 + 30,
      ShopMenuLoyaltyCell.SIZES.y / 2 - sprite2.height - 30,
    );
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 27, 27, 27, 27);
    nineSlicePlane.width = 320;
    nineSlicePlane.height = 100;
    this.btn = new TextButton(nineSlicePlane);
    this.btn.attachSound("snd_clickBase");
    this.btn.label = Locale.getByKey(LocaleMap.GET);
    this.btn.view.position.set(0, ShopMenuLoyaltyCell.SIZES.y / 2 - 70);
    this.addChild(this.btn.view);
    ProcessManager.user.addListener(UserEvent.LOYALTY_BONUS_CHANGED, this.changeContent, this);
  }
  async changeContent(loyaltyData) {
    await this.clearCurrent();
    this.loyaltyData = loyaltyData;
    if (this.loyaltyData.structure.box) {
      let loot = Collections.loots.getById(this.loyaltyData.structure.box);
      this.icon = new ShopMenuBoxIcon();
      this.icon.y = 60;
      await this.icon.init(loot.id);
      this.nameField.text = loot.name;
    } else {
      this.icon = new ShopMenuPriceIcon();
      await this.icon.init(this.loyaltyData.structure.icon);
      this.icon.y = -20;
      this.icon.scale.set(1.2);
      let resources = this.loyaltyData.loot.resources;
      let resource;
      for (let resourceKey in resources) {
        resource = Collections.resources.getById(resourceKey);
        if (resources[resourceKey][0] != resources[resourceKey][1]) {
          this.nameField.text =
            MathUtils.nbrToStr(resources[resourceKey][0]) +
            "-" +
            MathUtils.nbrToStr(resources[resourceKey][1]) +
            Locale.getNumerableMessage(
              resources[resourceKey][0],
              resource.names[1],
              resource.names[2],
              resource.names[3],
              true,
            );
        } else {
          this.nameField.text = Locale.getNumerableMessage(
            resources[resourceKey][0],
            resource.names[1],
            resource.names[2],
            resource.names[3],
            false,
          );
        }
        break;
      }
    }
    this.iconContainer.addChild(this.icon);
  }
  refresh() {
    let value = this.loyaltyData.time - GlobalTimer.sTime;
    if (value <= 0) {
      this.timeContainer.visible = false;
      this.btn.view.visible = true;
      GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refresh, this);
    } else {
      this.timeContainer.visible = true;
      this.btn.view.visible = false;
      this.timeField.text = Locale.getTimeStr(Math.ceil(value / 1000), false, true, true, true, false);
    }
  }
  async clearCurrent() {
    if (this.loyaltyData) {
      this.iconContainer.removeChildren();
      this.icon.destroy();
      this.nameField.text = "";
      delete this.loyaltyData;
      this.btn.view.visible = false;
      this.timeContainer.visible = false;
    }
  }
  async onTap() {
    MainConnection.instance.send(ActionMode.GET_LOYALTY_BONUS, {});
    await this.clear();
  }
  async activate() {
    if (!this.loyaltyData) {
      await this.changeContent(ProcessManager.user.shop.loyaltyBonus).catch((error) => {
        Logger.warn("Init loyalty bonus error:", error);
      });
    }
    this.icon.activate();
    await this.refresh();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refresh, this);
    this.btn.addListener(UIComEvent.TAP, this.onTap, this);
    return super.activate();
  }
  async deactivate() {
    this.btn.removeListener(UIComEvent.TAP, this.onTap, this);
    this.icon.deactivate();
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refresh, this);
    return super.deactivate();
  }
  static SIZES = new Point(395, 663);
}
