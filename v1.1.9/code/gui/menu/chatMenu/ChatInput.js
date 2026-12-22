import { TextBlock, TextBlockEvent } from "../../../com/valsap/ui/TextBlock.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { ChatComponent } from "./ChatComponent.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
export class ChatInput extends ChatComponent {
  constructor(container, callback) {
    super(container);
    this.callback = callback;
  }
  async init() {
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CHAT_INPUT), Fonts.CHAT_MENU_INPUT);
    bitmapText.position.set(20, -30);
    this.inputBack = new Sprite(Texture.fromImage("chatMenuTextBlockAsset_1.png"));
    this.inputBack.height = 100;
    this.inputBack.anchor.set(0, 0.5);
    this.inputBlock = new TextBlock(bitmapText, this.inputBack, null, null, 150, false);
    this.sendButton = new Button(new Sprite(Texture.fromImage("chatMenuSendBtn.png")));
    this.addChild(this.inputBlock.view, this.sendButton.view);
    this.inputBlock
      .makeMobile(
        Fonts.MOBILE_TEXT_INPUT,
        Fonts.MOBILE_TEXT_INPUT_DESC,
        "mobileAssetWriteBack.png",
        GlobalScene.instance.globalContainer,
        Locale.getByKey(LocaleMap.CHAT_INPUT_DESC),
      )
      .catch((error) => {
        Logger.warn("Make mobile text input error:", error);
      });
    await super.init();
  }
  onSendBtn() {
    this.onSend();
    this.inputBlock.setDefault();
  }
  onEnter() {
    this.onSend();
    if (!PIXI.utils.isMobile.any) {
      this.inputBlock.onSelect();
      this.inputBlock.setValue("");
    } else {
      this.inputBlock.setDefault();
    }
  }
  onSend() {
    if (this.inputBlock.isDefault() || !this.inputBlock.getValue().length) {
      return;
    }
    SoundManager.playSound(["snd_clickBase"], SoundMode.SOUND);
    this.callback(this.inputBlock.getValue());
  }
  async activate() {
    this.inputBlock.activate();
    this.inputBlock.addListener(TextBlockEvent.ENTER, this.onEnter, this);
    this.sendButton.addListener(UIComEvent.TAP, this.onSendBtn, this);
    return super.activate();
  }
  async deactivate() {
    this.inputBlock.deactivate();
    this.inputBlock.removeListener(TextBlockEvent.ENTER, this.onEnter, this);
    this.sendButton.removeListener(UIComEvent.TAP, this.onSendBtn, this);
    return super.deactivate();
  }
  async onResize() {
    await super.onResize();
    this.inputBlock.view.position.set(-GlobalScene.centerX + 460, GlobalScene.centerY - 65);
    this.inputBack.width = GlobalScene.fsWidth - 460;
    this.sendButton.view.position.set(GlobalScene.centerX - 100, this.inputBlock.view.y);
    this.inputBlock.setMaxWidth(GlobalScene.fsWidth - 700);
  }
}
