import { LootMenuBoxInfo } from "../../../../../../../code/gui/menu/homeMenu/loots/info/LootMenuBoxInfo.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { GlobalTimer } from "../../../../../main/time/GlobalTimer.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../../../collections/Collections.js";
import { ResourceType } from "../../../../../collections/reources/ResourceType.js";
import { TimerEvent } from "../../../../../../../code/main/time/TimerEvent.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class LootMenuBoxUnlockingInfo extends LootMenuBoxInfo {
  constructor(userLootItem, view) {
    super(userLootItem, view);
    this.timeIcon = new Sprite(Texture.fromImage("timeIcon.png"));
    this.timeIcon.scale.set(0.6);
    this.timeIcon.y = -260;
    this.addChild(this.timeIcon);
    this.timeField = new BitmapText("", Fonts.LOOTS_MENU_UNLOCKING_BOX_TIME);
    this.timeField.y = -260;
    this.addChild(this.timeField);
    let sprite = new Sprite(Texture.fromImage("lootsMenu_messageBack.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.y = 10;
    this.addChild(sprite);
    let bitmapText = new BitmapText(
      Locale.getByKey(LocaleMap.LOOTS_MENU_UNLOCKING_NOW),
      Fonts.LOOTS_MENU_UNLOCKING_BOX_EXPRESS,
    );
    bitmapText.anchor = 0.5;
    bitmapText.y = -40;
    this.addChild(bitmapText);
    let resource = Collections.resources.getById(ResourceType.RUBY);
    let sprite2 = new Sprite(Texture.fromImage(resource.icon));
    sprite2.position.set(-sprite.width / 2 - sprite2.width / 2 + 10, -sprite2.height / 2);
    sprite.addChild(sprite2);
    this.priceToOpen = new BitmapText("", Fonts.LOOTS_MENU_UNLOCKING_BOX_RESOURCE);
    this.priceToOpen.anchor = 0.5;
    sprite.addChild(this.priceToOpen);
  }
  updateTime() {
    let value = this.userLootItem.box.time - Math.ceil((GlobalTimer.sTime - this.userLootItem.time) / 1000) + 1;
    this.timeField.text = Locale.getTimeStr(value, true, true, true, value < 60);
    this.timeIcon.x = -(this.timeIcon.width + this.timeField.textWidth + 10) / 2;
    this.timeField.x = this.timeIcon.x + this.timeIcon.width + 10;
    let expressOpenPricePerHour = Collections.loots.expressOpenPricePerHour;
    for (let expressOpenPricePerHourItem of expressOpenPricePerHour) {
      if (expressOpenPricePerHourItem.id == ResourceType.RUBY) {
        this.priceToOpen.text = Math.ceil(expressOpenPricePerHourItem.count * Math.ceil(value / 60 / 60)).toString();
        break;
      }
    }
  }
  show() {
    super.show();
    this.updateTime();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.updateTime, this);
  }
  hide() {
    super.hide();
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.updateTime, this);
  }
  destroy() {
    this.hide();
    super.destroy();
  }
}
