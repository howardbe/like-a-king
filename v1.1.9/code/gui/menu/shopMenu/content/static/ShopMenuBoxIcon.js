import { ChestBase } from "../../../../assets/chest/ChestBase.js";
import { Collections } from "../../../../../collections/Collections.js";
import { ChestState } from "../../../../assets/chest/ChestState.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
export class ShopMenuBoxIcon extends Container {
  async init(id) {
    this.disp = new ChestBase(Collections.loots.getById(id));
    this.disp.setState(ChestState.TAP_ME);
    this.disp.scale.set(0.9);
    this.addChild(this.disp);
  }
  activate() {
    this.disp.play();
  }
  deactivate() {
    this.disp.pause();
  }
  destroy() {
    this.deactivate();
    this.disp.destroy().catch((error) => {
      Logger.warn(error);
    });
    delete this.disp;
  }
}
