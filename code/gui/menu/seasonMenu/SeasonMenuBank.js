import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import * as sprintf from "sprintf";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class SeasonMenuBank extends PaneCell {
  constructor() {
    super(2.5, 1);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("seasonMenu_cellBankBack.png"), 40, 364, 40, 138);
    nineSlicePlane.height = 910;
    nineSlicePlane.position.set(-nineSlicePlane.width / 2, -250);
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.SEASON_MENU_BANK_TITLE), Fonts.SEASON_MENU_BANK_TITLE);
    bitmapText.position.set(-bitmapText.textWidth / 2, 10);
    this.addChild(bitmapText);
    this.descField = new BitmapText("", Fonts.SEASON_MENU_BANK_DESC);
    this.descField.anchor = 0.5;
    this.descField.maxWidth = 620;
    this.addChild(this.descField);
    this.bankField = new BitmapText("", Fonts.SEASON_MENU_BANK_VALUE);
    this.bankField.anchor = 0.5;
    this.bankField.y = 500;
    this.addChild(this.bankField);
  }
  onProgress() {
    this.descField.text = sprintf.sprintf(
      Locale.getByKey(LocaleMap.SEASON_MENU_BANK_DESC),
      ProcessManager.user.season.structure.bank.partCrown,
      ProcessManager.user.season.structure.bank.partCoins,
      MathUtils.nbrToStr(ProcessManager.user.season.structure.bank.totalGold),
    );
    this.descField.y = this.descField.textHeight / 2 + 170;
    this.bankField.text = sprintf.sprintf(
      Locale.getByKey(LocaleMap.SEASON_MENU_BANK_VALUE),
      MathUtils.nbrToStr(ProcessManager.user.season.getBankCoins()),
    );
  }
  async activate() {
    this.onProgress();
    ProcessManager.user.addListener(UserEvent.SEASON_CROWNS, this.onProgress, this);
    return super.activate();
  }
  async deactivate() {
    ProcessManager.user.removeListener(UserEvent.SEASON_CROWNS, this.onProgress, this);
    return super.deactivate();
  }
}
