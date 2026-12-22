import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { SeasonMenuCellLoot } from "./SeasonMenuCellLoot.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TextUtility } from "../../../collections/assets/TextUtility.js";
const Point = PIXI.Point;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
export class SeasonMenuCell extends PaneCell {
  constructor() {
    super(1, 1);
  }
  async init(structure) {
    if (!structure.id) {
      let sprite2 = new Sprite(Texture.fromImage("seasonMenu_freeLineBack.png"));
      sprite2.anchor.set(0.5);
      sprite2.position.set(-150, -230);
      this.addChild(sprite2);
      let t = TextUtility.make(Locale.getByKey(LocaleMap.FREE));
      t.anchor = 0.5;
      t.y = -5;
      sprite2.addChild(t);
      sprite2.cacheAsBitmap = true;
    }
    this.structure = structure;
    this.boxes = [
      new SeasonMenuCellLoot(
        this,
        Collections.loots.getById(this.structure.baseLoot),
        this.structure,
        structure.baseLootIndex,
        30,
        false,
      ),
      new SeasonMenuCellLoot(
        this,
        Collections.loots.getById(this.structure.passLoot),
        this.structure,
        structure.passLootIndex,
        455,
        true,
      ),
    ];
    await this.boxes[0].init().catch((error) => Logger.warn(error));
    await this.boxes[1].init().catch((error2) => Logger.warn(error2));
    this.progressLine = Sprite.fromImage("seasonMenu_lineFront.png");
    this.progressLine.anchor.set(0, 0.5);
    this.progressLine.position.set(-SeasonMenuCell.SIZES.x / 2, 140);
    this.progressLine.interactive = this.progressLine.interactiveChildren = false;
    this.addChild(this.progressLine);
    let container = new Container();
    let sprite = new Sprite(Texture.fromImage("homeMenuSeasonBlock_idBack.png"));
    sprite.scale.set(1.2);
    sprite.anchor.set(0.5);
    sprite.y = 140;
    container.addChild(sprite);
    let bitmapText = new BitmapText((this.structure.id + 1).toString(), Fonts.SEASON_MENU_CELL_ID);
    bitmapText.anchor = 0.5;
    bitmapText.y = sprite.y - 5;
    container.addChild(bitmapText);
    container.cacheAsBitmap = true;
    container.interactive = container.interactiveChildren = false;
    this.addChild(container);
  }
  async makeBack() {
    let backKey =
      this.structure.to <= ProcessManager.user.season.points
        ? "seasonMenu_cellAsset_2.png"
        : "seasonMenu_cellAsset_1.png";
    if (backKey != this.backKey) {
      if (this.background) {
        this.removeChild(this.background);
      }
      this.backKey = backKey;
      this.background = new Sprite(Texture.fromImage(this.backKey));
      this.background.position.set(-this.background.width / 2, 20);
      this.background.interactive = false;
      this.addChildAt(this.background, 0);
    }
  }
  async onProgress() {
    let value = (ProcessManager.user.season.points - this.structure.from) / (this.structure.to - this.structure.from);
    if (value > 1 || value < 0) {
      this.progressLine.visible = false;
    } else if (value > 0) {
      this.progressLine.visible = true;
      this.progressLine.width = value > 1 ? SeasonMenuCell.SIZES.x : SeasonMenuCell.SIZES.x * value;
    }
    return this.makeBack();
  }
  async activate() {
    this.onProgress().catch((error) => Logger.warn(error));
    ProcessManager.user.addListener(UserEvent.SEASON_POINTS, this.onProgress, this);
    return super.activate();
  }
  async deactivate() {
    ProcessManager.user.removeListener(UserEvent.SEASON_POINTS, this.onProgress, this);
    return super.deactivate();
  }
  async show() {
    for (let box of this.boxes) {
      box.activate().catch((error) => Logger.warn(error));
    }
    return super.show();
  }
  async hide() {
    for (let box of this.boxes) {
      box.deactivate().catch((error) => Logger.warn(error));
    }
    return super.hide();
  }
  async clear() {
    if (this.progressLine) {
      TweenLite.killTweensOf(this.progressLine);
    }
    return super.clear();
  }
  static SIZES = new Point(350, 685);
}
