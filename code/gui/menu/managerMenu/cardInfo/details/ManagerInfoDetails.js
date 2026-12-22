import { ManagerInfoCard } from "../ManagerInfoCard.js";
import { Pane, PaneMode } from "../../../../../com/valsap/ui/pane/Pane.js";
import { ManagerInfoDetailsData } from "./ManagerInfoDetailsData.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class ManagerInfoDetails extends Container {
  constructor(isComparstion) {
    super();
    this.back = new NineSlicePlane(Texture.fromImage("managerMenuInfoBack.png"), 25, 25, 25, 25);
    this.back.width = ManagerInfoDetails.WIDTH;
    this.addChild(this.back);
    this.isComparstion = isComparstion;
  }
  async init(container) {
    if (!this.pane) {
      const value = 2;
      this.pane = new Pane(1, 1, 1, 1, 0, PaneMode.V);
      await this.pane.setSizes(ManagerInfoDetails.WIDTH - 6, ManagerInfoDetails.HEIGHT - value * 2, 0, 50);
      this.pane.position.set(3, value);
      this.addChild(this.pane);
      this.paneCell = new ManagerInfoDetailsData();
    }
    this.pane.clearAll().catch();
    await this.paneCell.init(container, this.isComparstion).catch((error) => {
      Logger.warn("Error init card data:", error);
    });
    await this.pane.add([this.paneCell]);
  }
  show(e = 0) {
    if (this.pane) {
      e *= 0.3;
      this.pane.activate().catch();
      this.position.set(
        ManagerInfoCard.POSITION.x + 170 + (this.isComparstion ? ManagerInfoDetails.WIDTH + 20 : 0),
        ManagerInfoCard.POSITION.y - 180,
      );
      this.back.alpha = this.pane.alpha = 0;
      this.back.height = 1;
      this.pane.showZeroScroll();
      TweenLite.to(this.back, ManagerInfoDetails.ANIM_TIME, {
        delay: ManagerInfoCard.ANIM_TIME * e,
        height: ManagerInfoDetails.HEIGHT,
        alpha: 1,
        ease: Back.easeOut,
      });
      TweenLite.to(this.pane, ManagerInfoDetails.ANIM_TIME, {
        delay: ManagerInfoDetails.ANIM_TIME * 2 * e,
        alpha: 1,
      });
    }
  }
  hide() {
    if (this.pane) {
      TweenLite.killTweensOf(this.pane);
      TweenLite.killTweensOf(this.back);
      this.pane.clearAll().catch();
      TweenLite.to(this.pane, ManagerInfoDetails.ANIM_TIME, {
        alpha: 0,
      });
      TweenLite.to(this.back, ManagerInfoDetails.ANIM_TIME, {
        alpha: 0,
      });
    }
  }
  static WIDTH = 550;
  static HEIGHT = 940;
  static ANIM_TIME = 0.3;
}
