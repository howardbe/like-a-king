import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
import { TextBlockEvent, TextBlock } from "./TextBlock.js";
import * as sprintf from "sprintf";
import { Logger } from "../utils/Logger.js";
import { LaunchMonitor } from "../utils/LaunchMonitor.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const EventEmitter = PIXI.utils.EventEmitter;
export class TextBlockMobileAsset extends EventEmitter {
  constructor(target, maxLength, mainFont, descFont, backSkin, parent, desc) {
    super();
    this.value = "";
    this.mainFont = mainFont;
    this.descFont = descFont;
    this.backSkin = backSkin;
    this.parent = parent;
    this.desc = desc;
    this.target = target;
    this.maxLength = maxLength;
  }
  async init() {
    if (this.isInit) {
      return;
    }
    this.container = new Container();
    this.isInit = true;
    this.back = new Sprite(Texture.fromImage(this.backSkin));
    this.container.addChild(this.back);
    this.field = new BitmapText("", this.mainFont);
    this.field.anchor = 0.5;
    this.container.addChild(this.field);
    this.descField = new BitmapText("Не длиннее %s символов", this.descFont);
    this.descField.anchor = 0.5;
    this.container.addChild(this.descField);
    this.write = this.write.bind(this);
    this.special = this.special.bind(this);
    this.hideCursor = this.hideCursor.bind(this);
    this.showCursor = this.showCursor.bind(this);
  }
  async activate() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    if (!this.isInit) {
      await this.init();
    }
    this.onResize();
    this.container.interactive = true;
    this.container.addListener("pointertap", this.onClose, this);
    this.parent.addChild(this.container);
    GlobalScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
    this.alphaInput = document.createElement("input");
    this.alphaInput.setAttribute("type", "text");
    this.alphaInput.style.font = "1px arial,serif";
    document.getElementById("app").appendChild(this.alphaInput);
    this.showKeyboardDelay = setTimeout(() => {
      this.alphaInput.focus({
        preventScroll: false,
      });
    }, 300);
    this.alphaInput.addEventListener("input", this.write);
    this.alphaInput.addEventListener("keydown", this.special);
    this.alphaInput.value = this.value = this.target.isDefault() ? "" : this.target.getValue();
    this.onAdapt(true);
    this.showCursor();
    this.refreshCounters();
    try {
      onFullscreen();
    } catch (error) {}
    LaunchMonitor.instance.addListener(LaunchMonitor.DEACTIVATE, this.onClose, this);
  }
  async deactivate() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    clearTimeout(this.showKeyboardDelay);
    this.container.interactive = false;
    this.container.removeListener("pointertap", this.onClose, this);
    GlobalScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
    this.parent.removeChild(this.container);
    this.alphaInput.removeEventListener("input", this.write);
    this.alphaInput.removeEventListener("keydown", this.special);
    this.alphaInput.blur();
    document.getElementById("app").removeChild(this.alphaInput);
    delete this.alphaInput;
    this.hideCursor(false);
    this.emit(
      TextBlockEvent.HIDE_ASSET,
      this.target.getValue() != this.value && this.value.length ? this.value : this.target.getValue(),
    );
    this.field.text = this.value = "";
    try {
      onFullscreen();
    } catch (error) {}
    LaunchMonitor.instance.removeListener(LaunchMonitor.DEACTIVATE, this.onClose, this);
  }
  onClose() {
    this.deactivate().catch((error) => {
      Logger.warn("Close text block asset error:", error);
    });
  }
  onEnter() {
    this.deactivate()
      .then(() => {
        this.emit(TextBlockEvent.ENTER_ASSET);
      })
      .catch((error) => {
        Logger.warn("Close text block asset error:", error);
      });
  }
  special(unnamed) {
    if (unnamed.key == "Backspace") {
      if (!this.value.length) {
        return;
      }
      this.hideCursor();
      this.value = this.value.slice(0, this.value.length - 1);
      this.field.text = this.value;
      this.onAdapt();
      this.showCursor();
      this.emit(TextBlockEvent.EDIT, this.value);
      return null;
    }
    if (unnamed.key == "Enter") {
      this.onEnter();
      return null;
    }
  }
  write() {
    if (this.value.length >= this.maxLength) {
      if (this.alphaInput) {
        this.alphaInput.value = this.value;
      }
      return;
    }
    this.hideCursor();
    this.value = this.alphaInput.value.replace(RegExp(this.filter), "");
    this.alphaInput.value = this.field.text = this.value;
    this.refreshCounters();
    this.onAdapt();
    this.showCursor();
    this.emit(TextBlockEvent.EDIT, this.value);
  }
  refreshCounters() {
    this.descField.text = sprintf.sprintf(this.desc, this.value.length, this.maxLength);
  }
  showCursor() {
    clearTimeout(this.cursorTimer);
    if (this.isCursorShowed) {
      return;
    }
    this.isCursorShowed = true;
    let textWidth = this.field.textWidth;
    this.field.text += TextBlock.CURSOR;
    this.field.x = this.fieldPos + (this.field.textWidth - textWidth) / 2;
    this.cursorTimer = setTimeout(this.hideCursor, 300);
  }
  hideCursor(unnamed = true) {
    clearTimeout(this.cursorTimer);
    if (!this.isCursorShowed) {
      return;
    }
    this.isCursorShowed = false;
    this.field.text = this.field.text.slice(0, this.field.text.length - 1);
    if (this.field.anchor) {
      this.field.x = this.fieldPos;
    }
    if (unnamed) {
      this.cursorTimer = setTimeout(this.showCursor, 300);
    }
  }
  onAdapt(unnamed = false, unnamed2 = false) {
    if (this.maxWidth && (unnamed || this.field.textWidth > this.maxWidth)) {
      let list = "";
      if (unnamed2) {
        for (let index = 0; index < this.value.length; index++) {
          list += this.value[index];
          this.field.text = list;
          if (this.field.textWidth > this.maxWidth) {
            this.field.text = list.slice(0, list.length - 2);
            break;
          }
        }
      } else {
        for (let lastIndex = this.value.length - 1; lastIndex >= 0; lastIndex--) {
          list = this.value[lastIndex] + list;
          this.field.text = list;
          if (this.field.textWidth > this.maxWidth) {
            this.field.text = list.slice(1, list.length);
            break;
          }
        }
      }
    }
  }
  onResize() {
    const value = 220;
    const value2 = 80;
    this.back.width = GlobalScene.fsWidth;
    this.back.height = GlobalScene.fsHeight;
    this.fieldPos = GlobalScene.centerX - 10;
    this.field.position.set(this.fieldPos, value);
    this.descField.position.set(this.fieldPos, value + this.descField.textHeight + 20);
    this.maxWidth = GlobalScene.fsWidth - value2 * 2;
    this.container.pivot.set(GlobalScene.centerX, GlobalScene.centerY);
  }
}
