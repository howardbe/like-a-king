import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { Button } from "../../../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { PriceLabel } from "../../../../assets/PriceLabel.js";
import { GlobalTimer } from "../../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../../../code/main/time/TimerEvent.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ShopMenuSpecialBox } from "./ShopMenuSpecialBox.js";
import { ShopMenuSpecialCard } from "./ShopMenuSpecialCard.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { SocProvider } from "../../../../../soc/SocProvider.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { ResourceType } from "../../../../../collections/reources/ResourceType.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
const Point = PIXI.Point;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
export class ShopMenuSpecial extends PaneCell {
  constructor(offer) {
    super(2, 1);
    this.offer = offer;
  }
  async init() {
    let container = new Container();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("shopMenu_itemBack_special.png"), 85, 366, 65, 150);
    nineSlicePlane.width = ShopMenuSpecial.SIZES.x;
    nineSlicePlane.height = 662;
    container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("offerPopup_titleBack.png"), 53, 1, 15, 1);
    nineSlicePlane2.width = 465;
    nineSlicePlane2.position.set(ShopMenuSpecial.SIZES.x + 5 - nineSlicePlane2.width, -5);
    nineSlicePlane.addChild(nineSlicePlane2);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.OFFER_EXPIRE), Fonts.OFFER_TIME_DESC);
    bitmapText.position.set(ShopMenuSpecial.SIZES.x - 10 - bitmapText.textWidth, nineSlicePlane2.y + 10);
    nineSlicePlane.addChild(bitmapText);
    this.timeField = new BitmapText("", Fonts.OFFER_TIME);
    this.timeField.anchor = 1;
    this.timeField.position.set(
      ShopMenuSpecial.SIZES.x - 10,
      bitmapText.y + bitmapText.textHeight + this.timeField.textHeight - 25,
    );
    container.addChild(this.timeField);
    let priceLabel = new PriceLabel();
    await priceLabel.init(this.offer.structure.price);
    priceLabel.position.set(ShopMenuSpecial.SIZES.x / 2, 600);
    nineSlicePlane.addChild(priceLabel);
    this.button = new Button(container);
    this.button.view.y = 20;
    this.addChild(this.button.view);
    if (this.offer.structure.box) {
      this.content = new ShopMenuSpecialBox(this.offer.structure, container);
    } else {
      this.content = new ShopMenuSpecialCard(this.offer.structure, container);
    }
    if (ProcessManager.user.shop.currentSale) {
      let sprite = new Sprite(Texture.fromImage("salesLabel"));
      sprite.anchor.set(0.5);
      sprite.scale.set(0.7);
      sprite.position.set(40, 60);
      sprite.rotation = MathUtils.toRadian(-45);
      container.addChild(sprite);
    }
  }
  refreshTime() {
    let unnamed = Math.floor((this.offer.expire - GlobalTimer.sTime) / 1000);
    if (unnamed > 86400) {
      this.timeField.text = Locale.getTimeStr(unnamed, true, true, false, false, true);
    } else {
      this.timeField.text = Locale.getTimeStr(unnamed, false, true, true, true, false);
    }
  }
  onTap() {
    if (this.offer.structure.price[ResourceType.CURRENCY]) {
      SocProvider.operator.showPayment(
        this.offer.structure.img,
        this.offer.structure.name,
        this.offer.structure.id,
        this.offer.structure.price[ResourceType.CURRENCY],
      );
    } else {
      ProcessManager.user.changeResources(this.offer.structure);
    }
  }
  async activate() {
    this.content.activate();
    this.refreshTime();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
  }
  async deactivate() {
    this.content.deactivate();
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
  }
  async clear() {
    this.content.destroy();
  }
  static SIZES = new Point(790, 800);
}
