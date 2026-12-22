import { AppScene } from "../../../main/scene/AppScene.js";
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
    this.onClose = this.onClose.bind(this);
  }
  async init() {
    if (!this.isInit) {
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
      document.getElementById("root").focus();
    }
  }
  async activate() {
    if (!this.isActive) {
      this.isActive = true;
      if (!this.isInit) {
        await this.init();
      }
      this.onResize();
      this.container.interactive = true;
      this.container.addListener("pointertap", this.onClose, this);
      this.parent.addChild(this.container);
      AppScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
      this.alphaInput = document.createElement("input");
      this.alphaInput.setAttribute("type", "text");
      this.alphaInput.style.font = "1px arial,serif";
      this.alphaInput.style.backgroundColor = "black";
      this.alphaInput.style.border = "none";
      this.alphaInput.style.outline = "none";
      document.getElementById("root").appendChild(this.alphaInput);
      this.showKeyboardDelay = setTimeout(() => {
        this.alphaInput.focus({
          preventScroll: false,
        });
      }, 1);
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
  }
  async deactivate() {
    if (this.isActive) {
      this.isActive = false;
      clearTimeout(this.showKeyboardDelay);
      this.container.interactive = false;
      this.container.removeListener("pointertap", this.onClose, this);
      AppScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
      this.parent.removeChild(this.container);
      this.alphaInput.removeEventListener("input", this.write);
      this.alphaInput.removeEventListener("keydown", this.special);
      this.alphaInput.blur();
      document.getElementById("root").removeChild(this.alphaInput);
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
  special(e) {
    if (e.key == "Backspace") {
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
    if (e.key == "Enter") {
      this.onEnter();
      return null;
    }
  }
  write() {
    if (this.value.length >= this.maxLength) {
      if (this.alphaInput) {
        this.alphaInput.value = this.value;
      }
    } else {
      this.hideCursor();
      this.value = this.alphaInput.value.replace(RegExp(this.filter), "");
      this.alphaInput.value = this.field.text = this.value;
      this.refreshCounters();
      this.onAdapt();
      this.showCursor();
      this.emit(TextBlockEvent.EDIT, this.value);
    }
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
  hideCursor(e = true) {
    clearTimeout(this.cursorTimer);
    if (this.isCursorShowed) {
      this.isCursorShowed = false;
      this.field.text = this.field.text.slice(0, this.field.text.length - 1);
      if (this.field.anchor) {
        this.field.x = this.fieldPos;
      }
      if (e) {
        this.cursorTimer = setTimeout(this.showCursor, 300);
      }
    }
  }
  onAdapt(e = false, t = false) {
    if (this.maxWidth && (e || this.field.textWidth > this.maxWidth)) {
      let list = "";
      if (t) {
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
    this.back.width = AppScene.fsWidth;
    this.back.height = AppScene.fsHeight;
    this.fieldPos = AppScene.centerX - 10;
    this.field.position.set(this.fieldPos, 220);
    this.descField.position.set(this.fieldPos, 220 + this.descField.textHeight + 20);
    this.maxWidth = AppScene.fsWidth - 160;
    this.container.pivot.set(AppScene.centerX, AppScene.centerY);
  }
}
