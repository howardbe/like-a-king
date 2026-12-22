import { ShopMenuSpecialContent } from "./ShopMenuSpecialContent.js";
import { ChestBase } from "../../../../assets/chest/ChestBase.js";
import { ChestState } from "../../../../assets/chest/ChestState.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { LootPane } from "../../../../assets/loot/LootPane.js";
import { Collections } from "../../../../../collections/Collections.js";
import { ShopMenuSpecial } from "./ShopMenuSpecial.js";
const BitmapText = PIXI.extras.BitmapText;
export class ShopMenuSpecialBox extends ShopMenuSpecialContent {
  constructor(structure, structure2) {
    super(structure2);
    let bitmapText = new BitmapText(structure.name, Fonts.OFFER_SHOP_NAME);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(550, 180);
    const value = 390;
    if (bitmapText.width > value) {
      bitmapText.width = value;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    structure2.addChild(bitmapText);
    bitmapText = new BitmapText(structure.desc, Fonts.OFFER_SHOP_DESC);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(550, 235);
    if (bitmapText.width > value) {
      bitmapText.width = value;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    structure2.addChild(bitmapText);
    let lootPane;
    let loot = Collections.loots.getById(structure.box);
    if (structure.loot.resources || structure.loot.cards) {
      lootPane = new LootPane(
        structure.loot.resources,
        structure.loot.cards,
        "shopMenu_itemBack_special_asset1.png",
        700,
        127,
        LootPane.ALIGN_CENTER,
      );
    } else {
      lootPane = new LootPane(
        loot.loot.resources,
        loot.loot.cards,
        "shopMenu_itemBack_special_asset1.png",
        700,
        127,
        LootPane.ALIGN_CENTER,
      );
    }
    lootPane.container.position.set(ShopMenuSpecial.SIZES.x / 2, 280);
    structure2.addChild(lootPane.container);
    this.chest = new ChestBase(loot);
    this.chest.setState(ChestState.TAP_ME);
    this.chest.position.set(180, structure2.height / 2 - 90);
    structure2.addChild(this.chest);
  }
  async activate() {
    super.activate();
    this.chest.play();
  }
  async deactivate() {
    super.deactivate();
    this.chest.pause();
  }
  async destroy() {
    await this.deactivate();
    super.destroy();
    this.chest.destroy();
  }
}
