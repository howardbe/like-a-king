import { PaneCell } from "../../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../../code/main/time/TimerEvent.js";
import { Locale } from "../../../../collections/locale/Locale.js";
const Point = PIXI.Point;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ShopMenuSalesCell extends PaneCell {
  constructor(saleStructure) {
    super(1, 1);
    this.saleStructure = saleStructure;
  }
  async init() {
    let sprite = new Sprite(Texture.fromImage("shopMenu_salesInfoItem.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.position.set(0, 20);
    this.addChild(sprite);
    let sprite2 = new Sprite(Texture.fromImage("salesLabel"));
    sprite2.anchor.set(0.5);
    sprite2.position.set(0, -215);
    this.addChild(sprite2);
    let bitmapText = new BitmapText(this.saleStructure.desc, Fonts.SHOP_MENU_BOX_CONTENT);
    bitmapText.anchor = 0.5;
    bitmapText.maxWidth = 325;
    bitmapText.y = 125;
    this.addChild(bitmapText);
    bitmapText = new BitmapText("До конца акции:", Fonts.SHOP_MENU_BOX_CONTENT);
    bitmapText.anchor = 0.5;
    bitmapText.y = ShopMenuSalesCell.SIZES.y / 2 - 145;
    this.addChild(bitmapText);
    this.timeField = new BitmapText("2 дня 20 часов", Fonts.SHOP_MENU_SALES_TIMER);
    this.timeField.anchor = 0.5;
    this.timeField.y = bitmapText.y + 35;
    this.addChild(this.timeField);
  }
  refreshTime() {
    let unnamed = Math.floor((this.saleStructure.expire - GlobalTimer.sTime) / 1000);
    if (unnamed > 86400) {
      this.timeField.text = Locale.getTimeStr(unnamed, true, true, false, false, true);
    } else {
      this.timeField.text = Locale.getTimeStr(unnamed, false, true, true, true, false);
    }
  }
  async activate() {
    this.refreshTime();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
  }
  async deactivate() {
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
  }
  static SIZES = new Point(395, 800);
}
