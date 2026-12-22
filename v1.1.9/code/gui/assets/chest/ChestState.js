export class ChestState {
  constructor(state) {
    this.state = state;
  }
  static APPEAR = new ChestState("appear");
  static LOCKED = new ChestState("locked");
  static UNLOCKING = new ChestState("unlocking");
  static READY = new ChestState("opened");
  static UNLOCK_ME = new ChestState("unlockMe");
  static TAP_ME = new ChestState("tap_me");
  static GET_CARD = new ChestState("get_card");
  static CUP_TOP = new ChestState("idleCup");
  static POPUP = new ChestState("popup1");
}
