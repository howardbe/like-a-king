import { Pane, PaneMode } from "../../../com/valsap/ui/pane/Pane.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ScrollLineMode } from "../../../../../code/com/valsap/ui/pane/ScrollLine.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { ChatComponent } from "./ChatComponent.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class ChatMessagesPane extends ChatComponent {
  constructor(container, bottomShift) {
    super(container);
    this.bottomShift = bottomShift;
  }
  async init() {
    this.pane = new Pane(0, ChatMessagesPane.PANE_CELL_HEIGHT, 1, 0, ChatMessagesPane.PANE_PADDING, PaneMode.V);
    let button = new Button(new Sprite(Texture.fromImage("chatMenu_scrollButton.png")));
    await this.pane.addScrollLine(new Sprite(Texture.fromImage("chatMenu_scrollBack.png")), button, ScrollLineMode.V);
    this.addChild(this.pane);
    this.addChild(this.pane.scroller);
    return super.init();
  }
  async addCell(cell) {
    return this.addCells([cell], true);
  }
  async addCells(list, unnamed = false) {
    let unnamed2 = this.pane.cells.length + list.length - ChatMessagesPane.MAX_MESSAGES;
    if (unnamed2 > 0) {
      unnamed2 = unnamed2 > this.pane.cells.length ? this.pane.cells.length : unnamed2;
      await this.pane.remove(this.pane.cells.slice(0, unnamed2));
    }
    await this.pane.add(list);
    await this.pane.align(list[list.length - 1], unnamed);
  }
  async removeCells(unnamed) {
    await this.pane.remove(unnamed);
  }
  async activate() {
    await this.pane.activate();
  }
  async deactivate() {
    await this.pane.deactivate();
    await await this.pane.clearAll().catch((error) => {
      Logger.warn(error);
    });
  }
  get cells() {
    return this.pane.cells;
  }
  async onResize() {
    await super.onResize();
    const value = 100;
    const value2 = 500;
    const value3 = 50;
    const value4 = 100;
    this.pane.position.set(-GlobalScene.centerX + value2, -GlobalScene.centerY + value);
    this.pane.scroller.position.set(GlobalScene.centerX - 20, -10);
    for (let cell of this.pane.cells) {
      await cell.onResize();
    }
    await this.pane.setSizes(
      GlobalScene.fsWidth - value2 - 30,
      GlobalScene.fsHeight - value - this.bottomShift,
      value3,
      value4,
    );
  }
  static PANE_CELL_HEIGHT = 1;
  static PANE_PADDING = 50;
  static MAX_MESSAGES = 50;
}
