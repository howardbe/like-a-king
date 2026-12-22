import { Logger } from "../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
export class ChatComponent extends Container {
  constructor(container) {
    super();
    this.container = container;
  }
  async init() {
    this.isInit = true;
  }
  async activate() {}
  async deactivate() {}
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    if (!this.isInit) {
      await this.init().catch((error) => {
        Logger.warn("Init chat component error:", error);
      });
    }
    await this.activate();
    this.container.addChild(this);
  }
  async hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    await this.deactivate();
    this.container.removeChild(this);
  }
  async onResize() {
    if (!this.isInit) {
      await this.init();
    }
  }
}
