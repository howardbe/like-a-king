import { WaysConfig } from "./WaysConfig.js";
export class WayConfigItem {
  constructor(line, cross, layer, alpha, a, n, manageWayInactive) {
    this._line = line;
    this._lineInactive = a || line;
    this._cross = cross;
    this._crossInactive = n || cross;
    this._layer = layer;
    this._alpha = alpha;
    this._layerInactive = manageWayInactive || layer;
  }
  calculate(e, t) {
    this._shift = WaysConfig.SHIFTS[t][e];
  }
  get line() {
    return this._line;
  }
  get cross() {
    return this._cross;
  }
  get lineInactive() {
    return this._lineInactive;
  }
  get crossInactive() {
    return this._crossInactive;
  }
  get shift() {
    return this._shift;
  }
  get layer() {
    return this._layer;
  }
  get layerInactive() {
    return this._layerInactive;
  }
  get alpha() {
    return this._alpha;
  }
}
