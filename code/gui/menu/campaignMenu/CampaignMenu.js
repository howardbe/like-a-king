import { BaseMenu } from "../BaseMenu.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { AppMode } from "../../../main/AppMode.js";
const Sprite = PIXI.Sprite;
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
export class CampaignMenu extends BaseMenu {
  async init() {
    this.closeButtonContainer = new Container();
    let t = Sprite.fromImage("campaignMenu_closeBack.png");
    t.anchor.set(0, 0.5);
    this.closeButtonContainer.addChild(t);
    this.closeButton = new Button(Sprite.fromImage("closeButton.png"));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(80, 0);
    this.closeButtonContainer.addChild(this.closeButton.view);
    this.container.addChild(this.closeButtonContainer);
    return super.init();
  }
  static async onBack() {
    await ProcessManager.setMode(AppMode.MENU_BATTLE);
  }
  async show(e) {
    this.closeButtonContainer.x = -AppScene.centerX - 200;
    TweenLite.killTweensOf(this.closeButtonContainer);
    TweenLite.to(this.closeButtonContainer, 0.3, {
      delay: 0.3,
      x: -AppScene.centerX,
    });
    this.closeButton.addListener(UIComEvent.TAP, CampaignMenu.onBack, this);
    return super.show(AppScene.centerMenuContainer);
  }
  async hide() {
    this.closeButton.removeListener(UIComEvent.TAP, CampaignMenu.onBack, this);
    return super.hide();
  }
  async onResize() {
    TweenLite.killTweensOf(this.closeButtonContainer);
    this.closeButtonContainer.position.set(-AppScene.centerX, AppScene.centerY - 100);
    return super.onResize();
  }
}
