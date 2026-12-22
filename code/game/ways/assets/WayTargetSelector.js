import { WayTargetSelectorItem } from "./WayTargetSelectorItem.js";
export class WayTargetSelector {
  constructor() {
    this.current = [];
  }
  showByTarget(target, t) {
    let currentItem = this.current[target.guide.key];
    if (currentItem) {
      currentItem.show();
      if (t) {
        currentItem.animate();
      }
      return;
    }
    currentItem = new WayTargetSelectorItem(target, this.onCompleteItem.bind(this));
    currentItem.show();
    if (t) {
      currentItem.animate();
    }
    this.current[currentItem.getKey()] = currentItem;
  }
  hideByPosition(e) {
    this.onCompleteItem(this.current[e]);
  }
  onCompleteItem(currentItem) {
    delete this.current[currentItem.getKey()];
    currentItem.hide();
  }
  destroy() {
    for (let currentItemKey in this.current) {
      this.current[currentItemKey].hide();
    }
  }
}
