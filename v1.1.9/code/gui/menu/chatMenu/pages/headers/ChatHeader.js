import { Button } from "../../../../../com/valsap/ui/Button.js";
import { GlobalScene } from "../../../../../main/scene/GlobalScene.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { ChatComponent } from "../../ChatComponent.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ChatHeader extends ChatComponent {
  constructor(container) {
    super(container);
    this.back = new Sprite(Texture.fromImage("chatMenuHeaderBack.png"));
    this.back.width = 700;
    this.addChild(this.back);
    this.backButton = new Button(new Sprite(Texture.fromImage("chatMenuHomeBtn.png")));
    this.addChild(this.backButton.view);
  }
  async activate() {
    this.backButton.addListener(
      UIComEvent.TAP,
      ProcessManager.instance.appMenu.chatMenu.openMain,
      ProcessManager.instance.appMenu.chatMenu,
    );
  }
  async deactivate() {
    this.backButton.removeListener(
      UIComEvent.TAP,
      ProcessManager.instance.appMenu.chatMenu.openMain,
      ProcessManager.instance.appMenu.chatMenu,
    );
  }
  async onResize() {
    await super.onResize();
    this.backButton.view.position.set(
      -GlobalScene.centerX + 450 + this.backButton.view.width / 2,
      -GlobalScene.centerY + 50,
    );
    this.back.position.set(this.backButton.view.x + 50, this.backButton.view.y - this.back.height / 2);
  }
}
