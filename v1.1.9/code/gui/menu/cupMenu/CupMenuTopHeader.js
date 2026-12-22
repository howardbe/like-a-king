import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { CupMenuHeaderBase } from "./CupMenuHeaderBase.js";
import { ChestState } from "../../assets/chest/ChestState.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class CupMenuTopHeader extends CupMenuHeaderBase {
  constructor(from, loot2, loot) {
    super(10, from, loot2, loot);
  }
  async init() {
    let container = new Container();
    this.addChild(container);
    let sprite = new Sprite(Texture.fromImage("cupMenu_topHeader.png"));
    sprite.pivot.set(sprite.width / 2, sprite.height / 2);
    container.addChild(sprite);
    let bitmapText = new BitmapText("1.", Fonts.RATING_HEADER_LEAD_POSITION);
    bitmapText.position.set(-575, 65);
    this.addChild(bitmapText);
    this.kingName = new BitmapText("", Fonts.RATING_HEADER_LEAD);
    this.kingName.position.set(-520, 58);
    this.addChild(this.kingName);
    this.kingScoreField = new BitmapText("", Fonts.RATING_HEADER_LEAD_PTS);
    this.kingScoreField.anchor = 1;
    this.kingScoreField.position.set(-70, 140);
    this.addChild(this.kingScoreField);
    this.userCrown = new Sprite(Texture.fromImage("yellowCrown.png"));
    this.userCrown.position.set(-50, 80);
    this.addChild(this.userCrown);
    this.timerField = new BitmapText("", Fonts.RATING_HEADER_TIMER);
    this.timerField.position.set(-480, -60);
    this.addChild(this.timerField);
    bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CUP_MENU_TIMER), Fonts.RATING_MENU_TITLE_TIME_DESC);
    bitmapText.position.set(this.timerField.x, 10);
    this.addChild(bitmapText);
    this.userPositionField = new BitmapText("", Fonts.RATING_MENU_POSITION);
    this.userPositionField.position.set(-575, 140);
    this.addChild(this.userPositionField);
    this.userNameField = new BitmapText("", Fonts.RATING_MENU_NAME);
    this.userNameField.position.set(-520, 140);
    this.addChild(this.userNameField);
    this.userScoreField = new BitmapText("", Fonts.RATING_MENU_POINTS);
    this.userScoreField.anchor = 1;
    this.userScoreField.position.set(-70, 190);
    this.addChild(this.userScoreField);
    this.userCrown = new Sprite(Texture.fromImage("yellowCrown.png"));
    this.userCrown.position.set(-50, 140);
    this.addChild(this.userCrown);
    await this.makeChest();
  }
  async makeChest() {
    await super.makeChest();
    this.chest.scale.set(0.7);
    this.btn.view.position.set(300, 120);
    this.chest.setState(ChestState.CUP_TOP);
  }
  showUser(unnamed, unnamed2) {
    this.kingName.text = unnamed.name ? unnamed.name : "";
    this.kingScoreField.text = MathUtils.nbrToStr(unnamed.pts);
    if (unnamed2.n != 1) {
      this.userPositionField.text = unnamed2.n + ".";
      this.userNameField.text = unnamed2.name;
      this.userNameField.x = this.userPositionField.x + this.userPositionField.textWidth + 10;
      this.userScoreField.text = MathUtils.nbrToStr(unnamed2.pts);
      this.userCrown.visible = true;
    } else {
      this.userNameField.text = Locale.getByKey(LocaleMap.CUP_MENU_CHAMPION);
      this.userNameField.x = -575;
      this.userScoreField.text = "";
      this.userPositionField.text = "";
      this.userCrown.visible = false;
    }
  }
  async refreshTime(unnamed) {
    if (unnamed >= 86400) {
      this.timerField.text = Locale.getTimeStr(unnamed, true, true, false, false);
    } else {
      this.timerField.text = Locale.getTimeStr(unnamed, false, true, true, unnamed < 60);
    }
  }
}
