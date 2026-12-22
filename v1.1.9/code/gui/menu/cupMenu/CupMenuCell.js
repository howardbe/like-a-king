import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class CupMenuCell extends PaneCell {
  constructor(itemsBackGradItem, yCount, unnamed = 0) {
    super(1, 2);
    this.makeContent(itemsBackGradItem, yCount, unnamed).catch((error) => {
      Logger.warn("Cup cell init error:", error);
    });
  }
  async makeContent(itemsBackGradItem, yCount, unnamed) {
    let sprite = new Sprite(Texture.fromImage(itemsBackGradItem));
    sprite.anchor.set(0.5, 0.5);
    this.addChild(sprite);
    let bitmapText = new BitmapText(yCount.n + ".", Fonts.RATING_MENU_POSITION);
    bitmapText.position.set(-575, -27);
    this.addChild(bitmapText);
    if (unnamed != 0) {
      let sprite2 = new Sprite(
        Texture.fromImage(unnamed != 1 ? "cupMenu_positionNegative.png" : "cupMenu_positionPositive.png"),
      );
      sprite2.position.set(-600, -6);
      this.addChild(sprite2);
    }
    bitmapText = new BitmapText(yCount.name, Fonts.RATING_MENU_NAME);
    bitmapText.position.set(-450, -27);
    if (ProcessManager.user.isTeammate && yCount.b) {
      bitmapText.text += " [bot]";
    }
    this.addChild(bitmapText);
    bitmapText = new BitmapText(MathUtils.nbrToStr(yCount.pts), Fonts.RATING_MENU_POINTS);
    bitmapText.position.set(550 - bitmapText.textWidth, -27);
    this.addChild(bitmapText);
    this.interactiveChildren = this.interactive = false;
  }
}
