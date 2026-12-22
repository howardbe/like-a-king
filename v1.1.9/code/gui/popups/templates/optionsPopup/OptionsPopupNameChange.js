import { TextBlock, TextBlockEvent } from "../../../../com/valsap/ui/TextBlock.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { Collections } from "../../../../collections/Collections.js";
import { ResourceType } from "../../../../collections/reources/ResourceType.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { Config } from "../../../../collections/Config.js";
import { OffersCollection } from "../../../../collections/offers/OffersCollection.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class OptionsPopupNameChange extends Container {
  constructor() {
    super();
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("popupTextBackGray.png"), 14, 14, 14, 14);
    nineSlicePlane.width = 1100;
    nineSlicePlane.height = 200;
    nineSlicePlane.position.set(-nineSlicePlane.width / 2, -nineSlicePlane.height / 2 - 20);
    container.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_CHANGE_NAME_TITLE), Fonts.OPTIONS_NAME_BLOCK);
    bitmapText.anchor = 0.5;
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("inputBack_base.png"), 14, 14, 14, 14);
    nineSlicePlane2.width = 600;
    nineSlicePlane2.height = 100;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("inputBack_input.png"), 14, 14, 14, 14);
    nineSlicePlane3.width = nineSlicePlane2.width;
    nineSlicePlane3.height = nineSlicePlane2.height;
    nineSlicePlane3.pivot.set(nineSlicePlane3.width / 2, nineSlicePlane3.height / 2);
    this.nameBlock = new TextBlock(
      bitmapText,
      nineSlicePlane2,
      nineSlicePlane3,
      Config.USER_NAME_FILTER,
      Config.USER_NAME_MAX,
      true,
    );
    this.nameBlock.view.x = -240;
    this.addChild(this.nameBlock.view);
    this.nameBlock
      .makeMobile(
        Fonts.MOBILE_TEXT_INPUT,
        Fonts.MOBILE_TEXT_INPUT_DESC,
        "mobileAssetWriteBack.png",
        GlobalScene.instance.globalContainer,
        Locale.getByKey(LocaleMap.NAME_INPUT_DESC),
      )
      .catch((error) => {
        Logger.warn("Make mobile text input error:", error);
      });
    bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CHANGE_NAME_TITLE), Fonts.OPTIONS_NAME_TITLE);
    bitmapText.position.set(
      this.nameBlock.view.x - this.nameBlock.view.width / 2,
      -this.nameBlock.view.height / 2 - bitmapText.textHeight,
    );
    container.addChild(bitmapText);
    container.cacheAsBitmap = true;
    let nineSlicePlane4 = new NineSlicePlane(Texture.fromImage("blueButton.png"), 25, 25, 25, 25);
    nineSlicePlane4.width = 460;
    nineSlicePlane4.height = 110;
    this.applyBtn = new Button(nineSlicePlane4, null, null);
    this.applyBtn.attachSound("snd_clickBase");
    this.applyBtn.view.x = 310;
    this.addChild(this.applyBtn.view);
    let value = 0;
    let sprite = new Sprite(Texture.fromImage("resourceIcon2.png"));
    this.applyBtn.view.addChild(sprite);
    this.price = Collections.offers.getById(OffersCollection.CHANGE_NAME_ID);
    bitmapText = new BitmapText(
      sprintf.sprintf(Locale.getByKey(LocaleMap.CHANGE_NAME_BTN), this.price.price[ResourceType.RUBY]),
      Fonts.OPTIONS_NAME_BTN,
    );
    this.applyBtn.view.addChild(bitmapText);
    value = sprite.width + bitmapText.textWidth + 10;
    bitmapText.position.set(-value / 2, -bitmapText.textHeight / 2 - 5);
    sprite.position.set(value / 2 - sprite.width, -sprite.height / 2 - 8);
  }
  onApply() {
    if (this.nameBlock.isDefault()) {
      return;
    }
    let unnamed = ProcessManager.user.changeName(this.nameBlock.getValue());
    if (unnamed) {
    }
  }
  activate() {
    this.nameBlock.setDefault(ProcessManager.user.userName);
    this.nameBlock.activate();
    this.applyBtn.addListener(UIComEvent.TAP, this.onApply, this);
    this.nameBlock.addListener(TextBlockEvent.ENTER, this.onApply, this);
  }
  deactivate() {
    this.nameBlock.deactivate();
    this.applyBtn.removeListener(UIComEvent.TAP, this.onApply, this);
    this.nameBlock.removeListener(TextBlockEvent.ENTER, this.onApply, this);
  }
}
