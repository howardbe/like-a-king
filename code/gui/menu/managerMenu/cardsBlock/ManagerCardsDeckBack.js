import { ManagerCardsCell } from "./ManagerCardsCell.js";
import { ManagerCardsBlock } from "./ManagerCardsBlock.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ManagerCardsDeckBack extends NineSlicePlane {
  constructor() {
    super(Texture.fromImage("mangerMenuDeckBack.png"), 74, 74, 74, 74);
    this.descriptionField = new BitmapText(
      Locale.getByKey(LocaleMap.MANAGER_MENU_DECK_DESC),
      Fonts.MANAGER_MENU_DECK_DESC,
    );
    this.descriptionField.anchor = 0.5;
    this.addChild(this.descriptionField);
  }
  make(structure) {
    let value = ManagerCardsCell.SIZES.x + ManagerCardsBlock.CELLS_PADDING;
    this.width = Math.ceil(structure / 2) * value + ManagerCardsDeckBack.OFFSET * 2;
    let value2 = ManagerCardsCell.SIZES.y + ManagerCardsBlock.CELLS_PADDING;
    this.height = (structure > 1 ? 2 : 1) * value2 + ManagerCardsDeckBack.OFFSET * 2 + (structure == 1 ? 0 : 40);
    if (structure > 1) {
      this.descriptionField.position.set(this.width / 2, this.height - 40);
      this.descriptionField.visible = true;
    } else {
      this.descriptionField.visible = false;
    }
  }
  static OFFSET = 10;
}
