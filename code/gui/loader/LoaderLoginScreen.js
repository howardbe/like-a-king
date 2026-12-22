import { Button } from "../../com/valsap/ui/Button.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { AppScene } from "../../main/scene/AppScene.js";
import { UIComEvent } from "../../com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../popups/PopupsManager.js";
import { MessagePopup } from "../popups/templates/MessagePopup.js";
import { PopupMode } from "../popups/PopupMode.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import { SocPlatform } from "../../com/valsap/soc/SocPlatform.js";
import { SocProvider } from "../../com/valsap/soc/SocProvider.js";
import { TextUtility } from "../../collections/assets/TextUtility.js";
import { ScreenLocker } from "../assets/ScreenLocker.js";
import * as sprintf from "sprintf";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class LoaderLoginScreen extends Container {
  constructor(connectCallback) {
    super();
    this.connectCallback = connectCallback;
    this.guestButton = new Button(Sprite.fromImage("loginScreenGuestButton.png"), null, {
      font: "60px" + TextUtility.FONT_BOLD,
      align: "center",
      tint: 16777215,
    });
    this.guestButton.view.y = AppScene.centerY - 240;
    let t = TextUtility.make(Locale.getByKey(LocaleMap.LOGIN_SCREEN_GUEST), 65, 16777215, true);
    t.position.set(-t.textWidth / 2, -t.textHeight / 2 - 10);
    this.guestButton.view.addChild(t);
    this.addChild(this.guestButton.view);
    t = TextUtility.make(Locale.getByKey(LocaleMap.LOGIN_SCREEN_DESC), 38, 16777215, false);
    t.anchor = 0.5;
    t.y = AppScene.centerY - 144;
    this.addChild(t);
    this.loginButtons = [];
    let platforms = SocProvider.platforms;
    let value = (-platforms.length * 320) / 2 + 160;
    for (let platform of platforms) {
      if (SocProvider.defaultPlatform == platform) {
        continue;
      }
      let socPlatformItem = SocPlatform.getByKey(platform);
      if (!socPlatformItem) {
        Logger.warn("Platform not found in config file:", platform);
        continue;
      }
      let button = new Button(Sprite.fromImage("loginScreenSocButton.png"), null, socPlatformItem);
      let sprite = new Sprite(Texture.fromImage(socPlatformItem.icon));
      sprite.scale.set(0.8);
      sprite.position.set(-138, -sprite.height / 2 - 7);
      button.view.addChild(sprite);
      t = TextUtility.make(socPlatformItem.name, 45, 16777215);
      t.position.set(sprite.x + sprite.width + 15, -t.textHeight / 2);
      button.view.addChild(t);
      button.view.position.set(value, AppScene.centerY - 70);
      this.addChild(button.view);
      value += 320;
      this.loginButtons.push(button);
    }
  }
  onPlay() {
    this.connectCallback();
  }
  async onImport(e) {
    ScreenLocker.show();
    let data = e.data;
    let i = await SocProvider.login(data.key);
    let s = !!i && (await SocProvider.save(data.key));
    ScreenLocker.hide();
    if (s && i) {
      this.connectCallback();
    } else {
      PopupsManager.add(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.CONNECT_PROFILE_FAIL), data.name),
      });
    }
  }
  show() {
    if (!this.isShow) {
      this.isShow = true;
      AppScene.instance.gameContainer.addChild(this);
      this.activate();
    }
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      AppScene.instance.gameContainer.removeChild(this);
      this.deactivate();
    }
  }
  activate() {
    this.guestButton.addListener(UIComEvent.TAP, this.onPlay, this);
    for (let loginButton of this.loginButtons) {
      loginButton.addListener(UIComEvent.TAP, this.onImport, this);
    }
  }
  deactivate() {
    this.guestButton.removeListener(UIComEvent.TAP, this.onPlay, this);
    for (let loginButton of this.loginButtons) {
      loginButton.removeListener(UIComEvent.TAP, this.onImport, this);
    }
  }
}
