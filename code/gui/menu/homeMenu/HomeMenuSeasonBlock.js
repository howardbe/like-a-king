import { Button } from "../../../com/valsap/ui/Button.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { AppMode } from "../../../main/AppMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class HomeMenuSeasonBlock extends Container {
  constructor(container) {
    super();
    this.state = HomeMenuSeasonBlockState.UNKNOWN;
    this.container = container;
  }
  async init() {
    this.button = new Button(new Container());
    this.background = new Container();
    this.button.view.addChild(this.background);
    this.titleField = new BitmapText("", Fonts.HOME_MENU_SEASON_TITLE);
    this.titleField.anchor = 0.5;
    this.titleField.y = -50;
    this.button.view.addChild(this.titleField);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("homeMenuSeasonBlock_progress.png"), 5, 5, 5, 5);
    nineSlicePlane.width = 250;
    this.progressLine = new ProgressBar(nineSlicePlane, null, 0.3, 10);
    this.progressLine.y = 46;
    this.progressLine.value = 0;
    this.button.view.addChild(this.progressLine);
    this.progressField = new BitmapText("", Fonts.HOME_MENU_SEASON_PROGRESS);
    this.progressField.position.set(-75, -30);
    this.button.view.addChild(this.progressField);
    this.keysIcon = new Sprite(Texture.fromImage("starIcon.png"));
    this.keysIcon.anchor.set(0.5);
    this.keysIcon.scale.set(0.7);
    this.keysIcon.position.set(-105, 0);
    this.button.view.addChild(this.keysIcon);
    this.coinsIcon = new Sprite(Texture.fromImage("resourceIcon1.png"));
    this.coinsIcon.anchor.set(0.5);
    this.coinsIcon.scale.set(0.7);
    this.coinsIcon.position.set(-105, 0);
    this.button.view.addChild(this.coinsIcon);
    this.idContainer = new Container();
    this.idContainer.position.set(120, 46);
    this.button.view.addChild(this.idContainer);
    let sprite = new Sprite(Texture.fromImage("homeMenuSeasonBlock_idBack.png"));
    sprite.anchor.set(0.5);
    this.idContainer.addChild(sprite);
    this.idField = new BitmapText("", Fonts.HOME_MENU_SEASON_ID);
    this.idField.anchor = 0.5;
    this.idField.y = -5;
    this.idContainer.addChild(this.idField);
    this.fullDesc = new BitmapText(
      Locale.getByKey(LocaleMap.HOME_MENU_SEASON_BLOCK_FULL),
      Fonts.HOME_MENU_SEASON_FULL_DESC,
    );
    this.fullDesc.anchor = 0.5;
    this.fullDesc.y = 0;
    this.button.view.addChild(this.fullDesc);
    this.addChild(this.button.view);
  }
  changeState() {
    let bank;
    let currentCell = ProcessManager.user.season.getCurrentCell();
    bank = currentCell
      ? currentCell.to <= ProcessManager.user.season.points
        ? HomeMenuSeasonBlockState.FULL
        : HomeMenuSeasonBlockState.POINTS
      : HomeMenuSeasonBlockState.BANK;
    if (bank != this.state || this.activeCell == currentCell) {
      this.activeCell = currentCell;
      this.state = bank;
      this.background.removeChildren();
      switch (this.state) {
        case HomeMenuSeasonBlockState.BANK:
          this.titleField.text = Locale.getByKey(LocaleMap.HOME_MENU_SEASON_BLOCK_BANK);
          this.background.addChild(new Sprite(Texture.fromImage("homeMenuSeasonBlock_bankBack.png")));
          let bankCoins = ProcessManager.user.season.getBankCoins();
          this.progressField.text = MathUtils.nbrToStr(bankCoins);
          this.progressLine.value = Math.floor((bankCoins / ProcessManager.user.season.structure.bank.totalGold) * 100);
          this.fullDesc.visible = this.idContainer.visible = false;
          this.keysIcon.visible = false;
          this.coinsIcon.visible = true;
          break;
        case HomeMenuSeasonBlockState.POINTS:
          this.titleField.text = Locale.getByKey(ProcessManager.user.season.structure.name);
          this.background.addChild(new Sprite(Texture.fromImage("homeMenuSeasonBlock_pointsBack.png")));
          let value = ProcessManager.user.season.points - currentCell.from;
          let value2 = currentCell.to - currentCell.from;
          this.progressField.text = value + "/" + value2;
          this.progressLine.value = (value / value2) * 100;
          this.idContainer.visible = true;
          this.idField.text = MathUtils.nbrToStr(currentCell.id + 1);
          this.fullDesc.visible = false;
          this.keysIcon.visible = true;
          this.coinsIcon.visible = false;
          break;
        case HomeMenuSeasonBlockState.FULL:
          this.titleField.text = Locale.getByKey(ProcessManager.user.season.structure.name);
          this.background.addChild(new Sprite(Texture.fromImage("homeMenuSeasonBlock_fullBack.png")));
          this.progressField.text = "";
          this.progressLine.value = 100;
          this.idContainer.visible = true;
          this.idField.text = MathUtils.nbrToStr(currentCell.id + 1);
          this.fullDesc.visible = true;
          this.keysIcon.visible = false;
          this.coinsIcon.visible = false;
      }
      this.background.pivot.set(148, 190);
    }
  }
  onTap() {
    ProcessManager.setMode(AppMode.SEASON).catch((error) => Logger.warn(error));
  }
  onNewSeason() {
    this.button.view.visible = true;
    this.changeState();
  }
  onCompleteSeason() {
    this.button.view.visible = false;
  }
  show() {
    if (!this.isShow) {
      this.isShow = true;
      this.y = -500;
      this.container.addChild(this);
      TweenLite.to(this, 0.5, {
        y: -370,
        ease: Back.easeOut.config(1),
      });
      this.changeState();
      this.button.addListener(UIComEvent.TAP, this.onTap, this);
      ProcessManager.user.addListener(UserEvent.SEASON_CROWNS, this.changeState, this);
      ProcessManager.user.addListener(UserEvent.SEASON_POINTS, this.changeState, this);
      ProcessManager.user.addListener(UserEvent.SEASON_COMPLETE, this.onCompleteSeason, this);
      ProcessManager.user.addListener(UserEvent.SEASON_NEW, this.onNewSeason, this);
    }
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      this.container.removeChild(this);
      TweenLite.killTweensOf(this);
      this.button.removeListener(UIComEvent.TAP, this.onTap, this);
      ProcessManager.user.removeListener(UserEvent.SEASON_CROWNS, this.changeState, this);
      ProcessManager.user.removeListener(UserEvent.SEASON_POINTS, this.changeState, this);
      ProcessManager.user.removeListener(UserEvent.SEASON_COMPLETE, this.onCompleteSeason, this);
      ProcessManager.user.removeListener(UserEvent.SEASON_NEW, this.onNewSeason, this);
    }
  }
}
export class HomeMenuSeasonBlockState {
  constructor(key) {
    this.key = key;
  }
  static UNKNOWN = new HomeMenuSeasonBlockState("unknown");
  static POINTS = new HomeMenuSeasonBlockState("points");
  static BANK = new HomeMenuSeasonBlockState("bank");
  static FULL = new HomeMenuSeasonBlockState("full");
}
