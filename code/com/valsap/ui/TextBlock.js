import { AppScene } from "../../../main/scene/AppScene.js";
import { TextBlockMobileAsset } from "./TextBlockMobileAsset.js";
import { Logger } from "../utils/Logger.js";
const Container = PIXI.Container;
const EventEmitter = PIXI.utils.EventEmitter;
export class TextBlock extends EventEmitter {
  constructor(field, backEnabled, backSelected, filter, maxLength = 10, cursorShift = false) {
    super();
    this._view = new Container();
    this.maxLength = maxLength;
    this.filter = filter;
    this.backEnabled = backEnabled;
    this._view.addChild(this.backEnabled);
    if (backSelected) {
      this.backSelected = backSelected;
      this._view.addChild(this.backSelected);
    }
    this.defaultValue = this.value = field.text;
    this.field = field;
    this.fieldPos = field.x;
    this.cursorShift = cursorShift;
    this._view.addChild(this.field);
    this.write = this.write.bind(this);
    this.special = this.special.bind(this);
  }
  async makeMobile(mainFont, descFont, backSkin, parent, desc = "") {
    if (PIXI.utils.isMobile.any) {
      this.mobileAsset = new TextBlockMobileAsset(this, this.maxLength, mainFont, descFont, backSkin, parent, desc);
    }
  }
  setDefault(defaultValue) {
    if (defaultValue) {
      this.defaultValue = defaultValue;
    }
    this.setValue(this.defaultValue);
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
      this.emit(TextBlockEvent.ENTER, this.value);
      return null;
    }
  }
  write(e) {
    let value;
    if (e.which == null) {
      if (e.keyCode < 32) {
        return null;
      }
      value = String.fromCharCode(e.keyCode);
    }
    if (e.which != 0 && e.charCode != 0) {
      if (e.which < 32) {
        return null;
      }
      value = String.fromCharCode(e.which);
    }
    value = value.replace(RegExp(this.filter), "");
    this.hideCursor();
    this.value += value;
    this.field.text = this.value;
    this.onAdapt();
    this.showCursor();
    this.emit(TextBlockEvent.EDIT, this.value);
  }
  showCursor() {
    clearTimeout(this.cursorTimer);
    if (!this.isCursorShowed) {
      this.isCursorShowed = true;
      if (this.cursorShift) {
        let textWidth = this.field.textWidth;
        this.field.text += TextBlock.CURSOR;
        this.field.x = this.fieldPos + (this.field.textWidth - textWidth) / 2;
      } else {
        this.field.text += TextBlock.CURSOR;
      }
      this.cursorTimer = setTimeout(this.hideCursor.bind(this), 300);
    }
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
        this.cursorTimer = setTimeout(this.showCursor.bind(this), 300);
      }
    }
  }
  onSelect() {
    if (this.mobileAsset) {
      this.mobileAsset.addListener(TextBlockEvent.HIDE_ASSET, this.onAssetSet, this);
      this.mobileAsset.addListener(TextBlockEvent.ENTER_ASSET, this.onEnterAsset, this);
      this.mobileAsset.activate().catch((error) => {
        Logger.warn("Show text block asset error:", error);
      });
    } else {
      this.view.removeListener("pointertap", this.onSelect, this);
      if (this.backSelected) {
        this.backEnabled.visible = false;
        this.backSelected.visible = true;
      }
      if (this.field.text == this.defaultValue) {
        this.field.text = this.value = "";
      }
      this.onAdapt(true);
      this.showCursor();
      document.addEventListener("keypress", this.write);
      document.addEventListener("keydown", this.special);
      AppScene.instance.container.addListener("pointerdown", this.onDeselect, this);
    }
  }
  onDeselect() {
    if (this.mobileAsset) {
      this.mobileAsset.removeListener(TextBlockEvent.HIDE_ASSET, this.onAssetSet, this);
      this.mobileAsset.removeListener(TextBlockEvent.ENTER_ASSET, this.onEnterAsset, this);
      this.mobileAsset.deactivate().catch((error) => {
        Logger.warn("Hide text block asset error:", error);
      });
    } else {
      this.view.addListener("pointertap", this.onSelect, this);
      if (this.backSelected) {
        this.backEnabled.visible = true;
        this.backSelected.visible = false;
      }
      this.hideCursor(false);
      if (this.value.length) {
        this.onAdapt(true, true);
      } else {
        this.field.text = this.value = this.defaultValue;
      }
      document.removeEventListener("keypress", this.write);
      document.removeEventListener("keydown", this.special);
      AppScene.instance.container.removeListener("pointerdown", this.onDeselect, this);
    }
  }
  onAssetSet(value) {
    this.setValue(value);
    this.onDeselect();
  }
  onEnterAsset() {
    this.emit(TextBlockEvent.ENTER, this.value);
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
  setValue(value) {
    let interactive = this._view.interactive;
    if (interactive) {
      this.deactivate();
    }
    this.field.text = this.value = value;
    if (interactive) {
      this.activate();
    }
  }
  getValue() {
    return this.value;
  }
  isDefault() {
    return this.defaultValue == this.value;
  }
  getDefault() {
    return this.defaultValue;
  }
  setMaxWidth(maxWidth) {
    this.maxWidth = maxWidth;
    this.onAdapt(true);
  }
  activate() {
    if (!this._view.interactive) {
      this._view.interactive = true;
      if (this.backSelected) {
        this.backEnabled.visible = true;
        this.backSelected.visible = false;
      }
      this.view.addListener("pointertap", this.onSelect, this);
    }
  }
  deactivate() {
    if (this._view.interactive) {
      this._view.interactive = false;
      this.onDeselect();
      this.view.removeListener("pointertap", this.onSelect, this);
    }
  }
  get view() {
    return this._view;
  }
  static CURSOR = "|";
}
export class TextBlockEvent {
  static ENTER = "enter";
  static EDIT = "edit";
  static HIDE_ASSET = "hide_asset";
  static ENTER_ASSET = "enter_asset";
}
