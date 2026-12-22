import { OfferPopupContent } from "../OfferPopupContent.js";
import { ChestBase } from "../../../../assets/chest/ChestBase.js";
import { Collections } from "../../../../../collections/Collections.js";
import { LootPane } from "../../../../assets/loot/LootPane.js";
import { ChestState } from "../../../../assets/chest/ChestState.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Goblin } from "../../../../assets/goblin/Goblin.js";
import { GoblinState } from "../../../../assets/goblin/GoblinState.js";
import { OfferPopupLabel } from "../OfferPopupLabel.js";
import { ArrayUtils } from "../../../../../com/valsap/utils/ArrayUtils.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class OfferPopupBox extends OfferPopupContent {
  async init(item) {
    this.label = new OfferPopupLabel(this, -580, 0);
    this.label.setText(Locale.getByKey(ArrayUtils.getRandom(OfferPopupBox.LABELS)));
    let structure = item.structure;
    let loot = Collections.loots.getById(structure.box);
    let lootPane;
    if (!structure.loot.cards && !structure.loot.resources) {
      lootPane = new LootPane(
        loot.loot.resources,
        loot.loot.cards,
        "offerPopup_lootBack.png",
        720,
        127,
        LootPane.ALIGN_LEFT,
      );
    } else {
      lootPane = new LootPane(
        structure.loot.resources,
        structure.loot.cards,
        "offerPopup_lootBack.png",
        720,
        127,
        LootPane.ALIGN_LEFT,
      );
    }
    lootPane.container.position.set(172, -140);
    this.addChild(lootPane.container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("offerPopup_boxBack.png"), 36, 42, 28, 28);
    nineSlicePlane.width = 346;
    nineSlicePlane.height = 193;
    nineSlicePlane.position.set(-380 - nineSlicePlane.width / 2, 12);
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(structure.name, Fonts.OFFER_BOX_NAME);
    bitmapText.maxWidth = 330;
    bitmapText.anchor = 0.5;
    bitmapText.position.set(nineSlicePlane.width / 2, nineSlicePlane.height - 75);
    nineSlicePlane.addChild(bitmapText);
    this.chest = new ChestBase(loot);
    this.chest.scale.set(1.15);
    this.chest.setState(ChestState.TAP_ME);
    this.chest.position.set(-380, 40);
    this.addChild(this.chest);
    this.goblin = new Goblin();
    this.goblin.scale.set(0.8);
    this.goblin.position.set(400, 335);
    this.goblin.setState(GoblinState.BASE);
    this.addChild(this.goblin);
  }
  activate() {
    super.activate();
    this.chest.play();
    this.goblin.show().catch();
    this.label.show();
  }
  deactivate() {
    super.deactivate();
    this.chest.pause();
    this.goblin.hide().catch();
    this.label.hide();
  }
  destroy() {
    this.chest.destroy();
    this.goblin.destroy();
    super.destroy();
  }
  static LABELS = [LocaleMap.OFFER_POPUP_LABEL_1, LocaleMap.OFFER_POPUP_LABEL_2, LocaleMap.OFFER_POPUP_LABEL_3];
}
