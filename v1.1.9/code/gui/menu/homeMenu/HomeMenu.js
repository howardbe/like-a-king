import { BaseMenu } from "../BaseMenu.js";
import { GameMode } from "../../../main/GameMode.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { HomeMenuLoots } from "./loots/HomeMenuLoots.js";
import { HomeMenuKing } from "./HomeMenuKing.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class HomeMenu extends BaseMenu {
  async init() {
    await super.init();
    if (ProcessManager.user.isTeammate) {
      this.statesField = new BitmapText("", Fonts.USER_MENU_STATES);
    }
    this.king = new HomeMenuKing(this.container);
    this._loots = new HomeMenuLoots(this.container);
    this.leagueIcon = new Container();
    this.leagueIcon.scale.set(0.9);
    this.leagueButton = new Button(this.leagueIcon);
    this.leagueButton.view.y = -325;
    this.leagueButton.attachSound("snd_mainMenu");
    this.container.addChild(this.leagueButton.view);
  }
  async updateGS(unnamed) {
    this.statesField.text =
      "online: " +
      unnamed.online +
      "\ngames: " +
      unnamed.games +
      "\nwaiting: " +
      unnamed.waiting +
      "\nping: " +
      unnamed.ping / 1000 +
      "\n[ gs: " +
      unnamed.gs +
      " ]";
  }
  static getGS() {
    MainConnection.instance.send(ActionMode.GET_STATE, {});
  }
  async setGameMode(mode) {
    await super.setGameMode(mode);
    if (!this.isInit) {
      return;
    }
    this.loots.changeMode(mode);
  }
  async onLeagueChanged(league) {
    this.leagueIcon.removeChildren();
    let sprite = new Sprite(Texture.fromImage(league.icon));
    sprite.anchor.set(0.5);
    this.leagueIcon.addChild(sprite);
  }
  static openLeagues() {
    ProcessManager.setMode(GameMode.MENU_LEAGUES).catch((error) => {
      Logger.warn(error);
    });
  }
  async show() {
    await super.show(GlobalScene.backMenuContainer);
    this.king.activate().catch((error) => {
      Logger.warn("Activate king error:", error);
    });
    if (ProcessManager.user.isTeammate) {
      GlobalTimer.instance.addListener(TimerEvent.TICK, HomeMenu.getGS, this);
      ProcessManager.user.addListener(UserEvent.GS_EVENT, this.updateGS, this);
      GlobalScene.frontMenuContainer.addChild(this.statesField);
    }
    this.leagueButton.view.visible = ProcessManager.user.isTutorialDone();
    this.leagueButton.addListener(UIComEvent.TAP, HomeMenu.openLeagues, this);
    this.onLeagueChanged(ProcessManager.user.league).catch((error2) => {
      Logger.warn("Change league icon error:", error2);
    });
  }
  async hide() {
    await super.hide();
    this.king.deactivate();
    if (ProcessManager.user.isTeammate) {
      GlobalTimer.instance.removeListener(TimerEvent.TICK, HomeMenu.getGS, this);
      ProcessManager.user.removeListener(UserEvent.GS_EVENT, this.updateGS, this);
      GlobalScene.frontMenuContainer.removeChild(this.statesField);
    }
    this.leagueButton.removeListener(UIComEvent.TAP, HomeMenu.openLeagues, this);
  }
  async onResize() {
    if (ProcessManager.user.isTeammate) {
      this.statesField.position.set(-GlobalScene.centerX + 40, -GlobalScene.centerY + 120);
    }
    return super.onResize();
  }
  get loots() {
    return this._loots;
  }
}
