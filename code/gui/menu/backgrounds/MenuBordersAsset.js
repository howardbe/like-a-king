import { AppScene } from "../../../main/scene/AppScene.js";
import { BaseMenu } from "../BaseMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class MenuBordersAsset extends BaseMenu {
  async makeBorders() {
    let active = ProcessManager.user.kings.getActive();
    if (this.king != active.id) {
      this.clearCurrent();
      this.king = active.id;
      this.borderLeft = new Sprite(Texture.fromImage(active.structure.menuBorders));
      this.borderLeft.scale.x = -1;
      this.borderLeft.anchor.set(1, 0.5);
      this.container.addChild(this.borderLeft);
      this.borderRight = new Sprite(Texture.fromImage(active.structure.menuBorders));
      this.borderRight.anchor.set(1, 0.5);
      this.container.addChild(this.borderRight);
      this.container.interactiveChildren = false;
      await this.onResize();
    }
  }
  clearCurrent() {
    this.container.removeChildren();
  }
  async show(e) {
    await super.show(AppScene.centerMenuContainer);
    this.makeBorders().catch((error) => {
      Logger.warn("Error make borders menu:", error);
    });
  }
  async onResize() {
    if (this.king) {
      const value = 0;
      const value2 = 1700;
      let s;
      s =
        AppScene.fsWidth < value2
          ? value2
          : AppScene.fsWidth > AppScene.TARGET_WIDTH
            ? AppScene.TARGET_WIDTH
            : AppScene.fsWidth;
      this.borderLeft.x = -s / 2 - value;
      this.borderRight.x = s / 2 + value;
    }
  }
}
