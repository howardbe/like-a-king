import { BaseMenu } from "../BaseMenu.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GameMode } from "../../../main/GameMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ChatNavigationPane } from "./navigation/ChatNavigationPane.js";
import { ChatNavigationEvent } from "./navigation/ChatNavigationEvent.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { ChatMainPage } from "./pages/ChatMainPage.js";
import { ChatUserTextingPage } from "./pages/ChatUserTextingPage.js";
import { ChatClanTextingPage } from "./pages/ChatClanTextingPage.js";
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class ChatMenu extends BaseMenu {
  constructor() {
    super(...arguments);
    this.mode = ChatMode.MAIN;
  }
  async init() {
    await super.init();
    this.back = new NineSlicePlane(Texture.fromImage("chatMenuBackAsset_1.png"), 470, 107, 103, 11);
    this.container.addChild(this.back);
    this.closeBtn = new Button(new Sprite(Texture.fromImage("chatCloseButton.png")));
    this.closeBtn.attachSound("snd_clickBase");
    this.container.addChild(this.closeBtn.view);
    this.nameField = new BitmapText("", Fonts.CHAT_MEN_NAME_TITLE);
    this.nameField.anchor = 0.5;
    this.container.addChild(this.nameField);
    this.navigation = new ChatNavigationPane();
    await this.navigation.init();
    this.container.addChild(this.navigation.pane);
    this.pages = [];
    let chatMainPage;
    chatMainPage = new ChatMainPage(ChatMode.MAIN, this.container);
    this.pages.push(chatMainPage);
    chatMainPage = new ChatUserTextingPage(ChatMode.CHAT, this.container);
    this.pages.push(chatMainPage);
    chatMainPage = new ChatClanTextingPage(ChatMode.CLAN, this.container);
    this.pages.push(chatMainPage);
  }
  async changeMode(mode, data) {
    this.mode = mode;
    for (let page of this.pages) {
      await page.hide();
    }
    for (let page2 of this.pages) {
      if (page2.key == mode) {
        await page2.show();
        if (data) {
          this.data = data;
        }
        await page2.setPageData(this.data);
      }
    }
    if (mode == ChatMode.MAIN) {
      await this.navigation.deselect();
    }
  }
  getStatuses() {
    let list = [];
    for (let friendKey in ProcessManager.user.social.friends) {
      list.push(friendKey);
    }
    if (list.length) {
      MainConnection.instance.send(ActionMode.USERS_STATE, {
        users: list,
      });
    }
    this.statusTimer = setTimeout(this.getStatuses.bind(this), ChatMenu.STATUS_TIMEOUT);
  }
  async show(unnamed) {
    await super.show(unnamed);
    await this.changeMode(this.mode);
    this.getStatuses();
    this.closeBtn.addListener(UIComEvent.TAP, this.closeChat, this);
    this.navigation.addListener(ChatNavigationEvent.CHANGE, this.changeMode, this);
    await this.navigation.activate();
    this.nameField.text = ProcessManager.user.userName;
  }
  async hide() {
    await super.hide();
    clearTimeout(this.statusTimer);
    this.closeBtn.removeListener(UIComEvent.TAP, this.closeChat, this);
    for (let page of this.pages) {
      await page.hide();
    }
    await this.navigation.deactivate();
    this.navigation.removeListener(ChatNavigationEvent.CHANGE, this.changeMode, this);
  }
  async onResize() {
    await super.onResize();
    this.nameField.position.set(-GlobalScene.centerX + 235, -GlobalScene.centerY + 50);
    this.back.cacheAsBitmap = false;
    this.back.width = GlobalScene.fsWidth;
    this.back.height = GlobalScene.fsHeight;
    this.back.position.set(-GlobalScene.centerX, -GlobalScene.centerY);
    this.back.cacheAsBitmap = true;
    this.closeBtn.view.position.set(GlobalScene.centerX - this.closeBtn.view.width / 2 - 20, -GlobalScene.centerY + 50);
    for (let page of this.pages) {
      await page.onResize();
    }
    await this.navigation.onResize();
  }
  closeChat() {
    ProcessManager.setMode(GameMode.MENU_BATTLE).catch((error) => {
      Logger.warn(error);
    });
  }
  openMain() {
    return this.navigation.deselect();
  }
  static STATUS_TIMEOUT = 5000;
}
export class ChatMode {
  static MAIN = "main";
  static CHAT = "chat";
  static CLAN = "clan";
}
