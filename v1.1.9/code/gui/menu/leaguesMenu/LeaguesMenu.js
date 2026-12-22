import { BaseMenu } from "../BaseMenu.js";
import { Pane, PaneMode } from "../../../com/valsap/ui/pane/Pane.js";
import { ScrollLineMode } from "../../../../../code/com/valsap/ui/pane/ScrollLine.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { LeaguesMenuTitle } from "./LeaguesMenuTitle.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { LeaguesMenuCell } from "./LeaguesMenuCell.js";
import { Collections } from "../../../collections/Collections.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { LeaguesMenuInfo } from "./LeaguesMenuInfo.js";
import { LeaguesMenuProgress } from "./LeaguesMenuProgress.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class LeaguesMenu extends BaseMenu {
  async init() {
    await super.init();
    this.back = new Sprite(Texture.fromImage("leaguesMenu_backAsset1.png"));
    this.back.anchor.set(0.5, 0.5);
    this.container.addChild(this.back);
    this.pane = new Pane(1280, 82, 1, 0, 0, PaneMode.V);
    this.container.addChild(this.pane);
    await this.pane.setSizes(1280, GlobalScene.TARGET_HEIGHT, 120, 200);
    this.pane.position.set(-640, -GlobalScene.TARGET_HEIGHT / 2);
    let button = new Button(new Sprite(Texture.fromImage("events_menu_scrollBtn.png")));
    await this.pane.addScrollLine(
      new Sprite(Texture.fromImage("events_menu_scrollBack.png")),
      button,
      ScrollLineMode.V,
    );
    this.pane.scroller.position.set(660, 0);
    this.container.addChild(this.pane.scroller);
    this.title = new LeaguesMenuTitle(this.onInfo.bind(this));
    await this.title.init().catch((error) => {
      Logger.warn("Init leagues title error:", error);
    });
    this.info = new LeaguesMenuInfo(this.onInfo.bind(this));
    await this.info.init().catch((error2) => {
      Logger.warn("Init leagues info error:", error2);
    });
    this.progress = new LeaguesMenuProgress();
    await this.progress.init().catch((error3) => {
      Logger.warn("Init leagues progress error:", error3);
    });
  }
  async showCurrent() {
    this.isOpened = false;
    this.title.showData().catch((error) => {
      Logger.warn("League title error:", error);
    });
    this.progress.update().catch((error2) => {
      Logger.warn("Update league menu progress error:", error2);
    });
    await this.pane.add([this.title, this.progress]);
  }
  async showInfo(data) {
    if (!this.isShow) {
      return;
    }
    this.title.updateTrophy(data.usr).catch((error) => {
      Logger.warn("Leagues update trophy error:", error);
    });
    let list = data.list;
    let list2 = [];
    let leaguesMenuCell;
    let unnamed = 0;
    this.userList = [];
    for (let index = 0; index < list.users.length; index++) {
      leaguesMenuCell = new LeaguesMenuCell(LeaguesMenu.ITEMS_BACK_GRAD[unnamed], list.users[index]);
      this.userList.push(list.users[index].uid);
      list2.push(leaguesMenuCell);
      unnamed = unnamed == 1 ? 0 : unnamed + 1;
    }
    await this.pane.deactivate();
    await this.pane.add(list2);
    await this.pane.activate();
    this.getStatuses();
  }
  getStatuses() {
    if (this.userList && this.userList.length) {
      MainConnection.instance.send(ActionMode.USERS_STATE, {
        users: this.userList,
      });
    }
    this.statusTimer = setTimeout(this.getStatuses.bind(this), LeaguesMenu.STATUS_TIMEOUT);
  }
  async onInfo() {
    this.isOpened = !this.isOpened;
    await this.pane.deactivate();
    if (this.isOpened) {
      await this.pane.add([this.info], 1);
    } else {
      await this.pane.remove([this.info]);
    }
    await this.pane.activate();
  }
  async show(unnamed) {
    await super.show(unnamed);
    await this.showCurrent();
    await this.pane.activate();
    if (ProcessManager.user.league.from != 0) {
      let unnamed2 = Collections.cups.getByLeague(ProcessManager.user.league);
      if (unnamed2) {
        MainConnection.instance.send(ActionMode.GET_CUP, {
          id: unnamed2.id,
        });
      }
    }
    GlobalScene.backgroundContainer.addChild(this.back);
  }
  async hide() {
    await super.hide();
    clearTimeout(this.statusTimer);
    await this.pane.destroy();
    GlobalScene.backgroundContainer.removeChild(this.back);
  }
  async onResize() {
    await super.onResize();
    this.back.width = GlobalScene.fsWidth;
    this.back.height = GlobalScene.fsHeight;
  }
  static STATUS_TIMEOUT = 5000;
  static ITEMS_BACK_GRAD = ["leaguesMenu_cell1.png", "leaguesMenu_cell2.png"];
}
