import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { ShopMenuPriceItem } from "./ShopMenuPriceItem.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
const Point = PIXI.Point;
export class ShopMenuPage extends PaneCell {
  constructor(pack) {
    super(pack.length, 1);
    this.items = [];
    this.pack = pack;
  }
  async init() {
    let shopMenuPriceItem;
    let length = this.pack.length;
    let count = 0;
    for (let packItem of this.pack) {
      shopMenuPriceItem = new ShopMenuPriceItem();
      await shopMenuPriceItem.makeContent(packItem).catch((error) => {
        Logger.warn("Init price page cell error:", error);
      });
      shopMenuPriceItem
        .getDisplay()
        .position.set(
          count * ShopMenuPage.SIZES.x + ShopMenuPage.SIZES.x / 2 - (length / 2) * ShopMenuPage.SIZES.x,
          20,
        );
      this.addChild(shopMenuPriceItem.getDisplay());
      this.items.push(shopMenuPriceItem);
      count++;
    }
  }
  async activate() {
    for (let item of this.items) {
      item.activate();
    }
  }
  async deactivate() {
    for (let item of this.items) {
      item.deactivate();
    }
  }
  static SIZES = new Point(395, 800);
}
