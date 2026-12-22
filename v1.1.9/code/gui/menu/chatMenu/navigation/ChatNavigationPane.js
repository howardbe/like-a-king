import { Pane, PaneMode } from "../../../../com/valsap/ui/pane/Pane.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { RadioGroup } from "../../../../../../code/com/valsap/ui/RadioGroup.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { ChatNavigationUserCell } from "./cells/ChatNavigationUserCell.js";
import { ChatNavigationMainCell } from "./cells/ChatNavigationMainCell.js";
import { ChatHeaderCell } from "./cells/ChatHeaderCell.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ChatNavigationAddAlly } from "./cells/ChatNavigationAddAlly.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { ChatNavigationCellType } from "./cells/ChatNavigationRadioCell.js";
import { ChatNavigationEvent } from "./ChatNavigationEvent.js";
import { ChatMode } from "../ChatMenu.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { ChatNavigationSocUserCell } from "./cells/ChatNavigationSocUserCell.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class ChatNavigationPane extends EventEmitter {
  constructor() {
    super();
    this.pane = new Pane(ChatNavigationPane.CELL_WIDTH, ChatNavigationPane.CELL_HEIGHT, 1, 0, 5, PaneMode.V);
    this.radioCells = new RadioGroup();
    this.socBlock = [];
    this.allyBlock = [];
  }
  async init() {
    let chatHeaderCell;
    let list = [];
    let chatNavigationMainCell = new ChatNavigationMainCell();
    this.mainBtn = chatNavigationMainCell.btn;
    this.radioCells.add(chatNavigationMainCell.btn);
    list.push(chatNavigationMainCell);
    chatHeaderCell = new ChatHeaderCell(Locale.getByKey(LocaleMap.CHAT_NAVI_ALLY));
    list.push(chatHeaderCell);
    this.allyBlock.push(chatHeaderCell);
    chatHeaderCell = new ChatNavigationAddAlly();
    list.push(chatHeaderCell);
    chatHeaderCell = new ChatHeaderCell(Locale.getByKey(LocaleMap.CHAT_NAVI_SOCIAL));
    list.push(chatHeaderCell);
    this.socBlock.push(chatHeaderCell);
    await this.pane.add(list);
  }
  async changePage(unnamed) {
    let data = unnamed.data;
    switch (data.type) {
      case ChatNavigationCellType.MAIN:
        this.emit(ChatNavigationEvent.CHANGE, ChatMode.MAIN);
        break;
      case ChatNavigationCellType.SUB_CELL:
        this.emit(ChatNavigationEvent.CHANGE, ChatMode.CHAT, data.cell);
        break;
    }
  }
  async actualize() {
    let list = [];
    let list2 = [];
    let cell;
    for (let allyBlockItem of this.allyBlock) {
      cell = allyBlockItem.cell;
      if (cell) {
        if (!ProcessManager.user.social.cells[cell.id]) {
          list.push(allyBlockItem);
        } else {
          list2.push(cell.id);
        }
      }
    }
    for (let unnamed of list) {
      if (this.radioCells.active == unnamed.btn) {
        await this.deselect();
      }
      this.allyBlock.splice(this.allyBlock.indexOf(unnamed), 1);
    }
    if (list.length) {
      await this.pane.remove(list);
    }
    for (let cellKey in ProcessManager.user.social.cells) {
      if (list2.indexOf(cellKey) == -1) {
        let chatNavigationUserCell = new ChatNavigationUserCell(ProcessManager.user.social.cells[cellKey]);
        this.radioCells.add(chatNavigationUserCell.btn);
        let index = this.pane.cells.indexOf(this.allyBlock[this.allyBlock.length - 1]);
        this.allyBlock.push(chatNavigationUserCell);
        await this.pane.add([chatNavigationUserCell], index + 1);
      }
    }
    list2 = [];
    for (let inGameFriend of SocProvider.data.inGameFriends) {
      if (!ProcessManager.user.social.friends[SocProvider.instance.platform.prefix + inGameFriend]) {
        list2.push(inGameFriend);
      }
    }
    list = [];
    let userData;
    let socBlockItem;
    let list3 = [];
    for (let lastIndex = this.socBlock.length - 1; lastIndex >= 0; lastIndex--) {
      socBlockItem = this.socBlock[lastIndex];
      userData = socBlockItem.userData;
      if (userData) {
        if (list2.indexOf(userData.uid) == -1) {
          list.push(socBlockItem);
          this.socBlock.splice(lastIndex, 1);
        } else {
          list3.push(userData.uid);
        }
      }
    }
    if (list.length) {
      await this.pane.remove(list);
    }
    let list4 = [];
    for (let unnamed2 of list2) {
      if (list3.indexOf(unnamed2) == -1) {
        userData = SocProvider.data.data[unnamed2];
        if (userData) {
          socBlockItem = new ChatNavigationSocUserCell(userData);
          list4.push(socBlockItem);
        }
      }
    }
    if (list4.length) {
      if (this.pane.cells.indexOf(this.socBlock[0]) == -1) {
        await this.pane.add(this.socBlock);
      }
      let index2 = this.pane.cells.indexOf(this.socBlock[this.socBlock.length - 1]);
      await this.pane.add(list4, index2 + 1);
      this.socBlock = this.socBlock.concat(list4);
    }
    if (this.socBlock.length == 1) {
      await this.pane.remove(this.socBlock);
    }
  }
  async activate() {
    this.radioCells.addListener(UIComEvent.CHANGE, this.changePage, this);
    ProcessManager.user.addListener(UserEvent.ADD_FRIEND, this.actualize, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_FRIEND, this.actualize, this);
    await this.actualize();
    await this.pane.activate();
  }
  async deactivate() {
    this.radioCells.removeListener(UIComEvent.CHANGE, this.changePage, this);
    ProcessManager.user.removeListener(UserEvent.ADD_FRIEND, this.actualize, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_FRIEND, this.actualize, this);
    await this.pane.deactivate();
  }
  async deselect() {
    this.radioCells.setCheck(this.mainBtn);
  }
  async onResize() {
    this.pane.position.set(-GlobalScene.centerX, -GlobalScene.centerY + 100);
    await this.pane.setSizes(ChatNavigationPane.CELL_WIDTH, GlobalScene.fsHeight - 100, 20, 20);
  }
  static CELL_WIDTH = 440;
  static CELL_HEIGHT = 45;
}
