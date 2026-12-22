import { ShowLootMenuInfo } from "./ShowLootMenuInfo.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { NumericText } from "../../../../com/valsap/ui/NumericText.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ShowLootMenuResourceInfo extends ShowLootMenuInfo {
  constructor(container, skin) {
    super(container, skin);
    this.resourceBack = new Sprite(Texture.fromImage("openLootMenu_resourcesBack.png"));
    this.resourceBack.anchor.set(0.5, 0.5);
    this.resourceBack.position.set(this.resourceBack.width / 2 + 20, 40);
    this.addChild(this.resourceBack);
    this.resourceIconContainer = new Container();
    this.resourceIconContainer.position.set(
      this.resourceBack.x + this.resourceBack.width / 2 - 10,
      this.resourceBack.y - 10,
    );
    this.addChild(this.resourceIconContainer);
    this.resourceField = new NumericText("", Fonts.OPEN_LOOT_RESOURCE_VALUE);
    this.resourceField.anchor = 0.5;
    this.resourceField.position.set(this.resourceBack.x, this.resourceBack.y);
    this.addChild(this.resourceField);
    this.resourceDescription = new BitmapText(
      Locale.getByKey(LocaleMap.OPEN_LOOT_SUMM),
      Fonts.OPEN_LOOT_RESOURCE_DESCRIPTION,
    );
    this.resourceDescription.position.set(
      this.resourceBack.x - this.resourceBack.width / 2 + 5,
      this.resourceBack.y - this.resourceBack.height / 2 - this.resourceDescription.textHeight - 5,
    );
    this.addChild(this.resourceDescription);
  }
  async show(e) {
    await super.show(e);
    let resource = e.resource;
    let resource2 = ProcessManager.user.resources.getById(resource.id);
    let sprite = new Sprite(Texture.fromImage(resource.icon));
    sprite.anchor.set(0.5, 0.5);
    sprite.scale.set(1.3, 1.3);
    this.resourceIconContainer.addChild(sprite);
    this.resourceField.setAnimCount(resource2.count - e.count, 0);
    setTimeout(this.showActual.bind(this), 2000, resource2.count);
  }
  showActual(count) {
    this.resourceField.setAnimCount(count, 1.5);
  }
}
