import { GlobalScene } from "../../../main/scene/GlobalScene.js";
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
    if (this.backSelected) {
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
  async makeMobile(mobileTextInput, mobileTextInputDesc, backSkin, globalContainer, localeItem = "") {
    if (PIXI.utils.isMobile.any) {
      this.mobileAsset = new TextBlockMobileAsset(
        this,
        this.maxLength,
        mobileTextInput,
        mobileTextInputDesc,
        backSkin,
        globalContainer,
        localeItem,
      );
    }
  }
  setDefault(defaultValue) {
    this.hideCursor();
    this.onDeselect();
    if (!defaultValue) {
      this.field.text = this.value = this.defaultValue;
    } else {
      this.defaultValue = defaultValue;
      this.field.text = this.value = this.defaultValue;
    }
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
      this.emit(TextBlockEvent.ENTER, this.value);
      return null;
    }
  }
  write(unnamed) {
    let value;
    if (unnamed.which == null) {
      if (unnamed.keyCode < 32) {
        return null;
      }
      value = String.fromCharCode(unnamed.keyCode);
    }
    if (unnamed.which != 0 && unnamed.charCode != 0) {
      if (unnamed.which < 32) {
        return null;
      }
      value = String.fromCharCode(unnamed.which);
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
    if (this.isCursorShowed) {
      return;
    }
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
      this.cursorTimer = setTimeout(this.showCursor.bind(this), 300);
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
      GlobalScene.instance.globalContainer.addListener("pointerdown", this.onDeselect, this);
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
      if (!this.value.length) {
        this.field.text = this.value = this.defaultValue;
      } else {
        this.onAdapt(true, true);
      }
      document.removeEventListener("keypress", this.write);
      document.removeEventListener("keydown", this.special);
      GlobalScene.instance.globalContainer.removeListener("pointerdown", this.onDeselect, this);
    }
  }
  onAssetSet(value) {
    this.setValue(value);
    this.onDeselect();
  }
  onEnterAsset() {
    this.emit(TextBlockEvent.ENTER, this.value);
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
  setValue(value) {
    let interactive = this._view.interactive;
    if (interactive) {
      this.deactivate();
    } else {
      null;
    }
    this.field.text = this.value = value;
    if (interactive) {
      this.activate();
    } else {
      null;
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
    if (this._view.interactive) {
      return;
    }
    this._view.interactive = true;
    if (this.backSelected) {
      this.backEnabled.visible = true;
      this.backSelected.visible = false;
    }
    this.view.addListener("pointertap", this.onSelect, this);
  }
  deactivate() {
    if (!this._view.interactive) {
      return;
    }
    this._view.interactive = false;
    this.onDeselect();
    this.view.removeListener("pointertap", this.onSelect, this);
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
