import { BaseMenu } from "../BaseMenu.js";
import { Pane, PaneMode } from "../../../com/valsap/ui/pane/Pane.js";
import { CupMenuCell } from "./CupMenuCell.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ScrollLineMode } from "../../../../../code/com/valsap/ui/pane/ScrollLine.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
import { Collections } from "../../../collections/Collections.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { CupMenuHeader } from "./CupMenuHeader.js";
import { CupMenuTopHeader } from "./CupMenuTopHeader.js";
import { LocalStorage } from "../../../com/valsap/utils/LocalStorage.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class CupMenu extends BaseMenu {
  async init() {
    await super.init();
    this.pane = new Pane(1300, 40, 1, 0, 5, PaneMode.V);
    this.container.addChild(this.pane);
    await this.pane.setSizes(1310, GlobalScene.TARGET_HEIGHT, 20, 200);
    this.pane.position.set(-640, -GlobalScene.TARGET_HEIGHT / 2);
    let button = new Button(new Sprite(Texture.fromImage("events_menu_scrollBtn.png")));
    await this.pane.addScrollLine(
      new Sprite(Texture.fromImage("events_menu_scrollBack.png")),
      button,
      ScrollLineMode.V,
    );
    this.pane.scroller.position.set(670, 0);
    this.container.addChild(this.pane.scroller);
    this.structure = Collections.cups.getById("1");
    this.headers = [];
    let cupMenuHeader;
    for (let prize of this.structure.prizes) {
      if (prize.from == 1 && prize.from == prize.to) {
        cupMenuHeader = this.title = new CupMenuTopHeader(prize.from, prize.to, Collections.loots.getById(prize.box));
      } else {
        cupMenuHeader = new CupMenuHeader(prize.from, prize.to, Collections.loots.getById(prize.box));
      }
      await cupMenuHeader.init().catch((error) => {
        Logger.warn("Init Cup header from", prize.from, "error:", error);
      });
      this.headers.push(cupMenuHeader);
    }
  }
  async showInfo(data) {
    if (!this.isShow) {
      return;
    }
    let map = LocalStorage.get("cup");
    if (map && map.time != this.structure.start) {
      map = {};
    }
    let map2 = {
      time: this.structure.start,
    };
    let list = data.list;
    this.time = list.time;
    await this.pane.clearAll();
    let list2 = [];
    let cupMenuCell;
    let unnamed;
    let users = list.users;
    let user;
    let usr = data.usr;
    for (let header of this.headers) {
      list2.push(header);
      if (users.length < header.from) {
        continue;
      }
      unnamed = 0;
      if (header.from == header.to && header.from == 1) {
        user = users[0];
        header.showUser(
          {
            b: user.b,
            n: user.n,
            name: user.name,
            pts: user.p,
          },
          {
            n: usr && usr.n ? usr.n : "?",
            name: ProcessManager.user.userName,
            pts: usr ? usr.p : 0,
          },
        );
        map2[user.uid] = user.n;
        continue;
      }
      let value = 0;
      for (let value2 = header.from - 1; value2 < (header.to > users.length ? users.length : header.to); value2++) {
        user = users[value2];
        if (map) {
          if (!map[user.uid] || map[user.uid] > user.n) {
            value = 1;
          } else if (map[user.uid] < value2) {
            value = -1;
          }
        }
        cupMenuCell = new CupMenuCell(
          CupMenu.ITEMS_BACK_GRAD[unnamed],
          {
            b: user.b,
            n: user.n,
            name: user.name,
            pts: user.p,
          },
          value,
        );
        map2[user.uid] = user.n;
        list2.push(cupMenuCell);
        unnamed = unnamed == 1 ? 0 : unnamed + 1;
      }
    }
    LocalStorage.add("cup", map2);
    await this.pane.add(list2);
    await this.pane.activate();
    this.refreshTime();
  }
  refreshTime() {
    let unnamed = Math.floor((this.structure.period - (GlobalTimer.sTime - this.time)) / 1000);
    if (!this.title) {
      return;
    }
    if (unnamed > 0) {
      this.title.refreshTime(unnamed).catch();
    } else {
      this.title.refreshTime(0).catch();
    }
  }
  refresh() {
    if (!this.timeout || this.timeout + CupMenu.REFRESH_TIMEOUT < Date.now()) {
      MainConnection.instance.send(ActionMode.GET_CUP, {
        id: 1,
      });
      this.timeout = Date.now();
    }
  }
  async show(unnamed) {
    await super.show(unnamed);
    await this.pane.activate();
    this.refresh();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
  }
  async hide() {
    await super.hide();
    await this.pane.deactivate();
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
  }
  static ITEMS_BACK_GRAD = ["cupMenu_lineBase1.png", "cupMenu_lineBase2.png"];
  static REFRESH_TIMEOUT = 10000;
}
