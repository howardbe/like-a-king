export class PopupMode {
  constructor(mode) {
    this.mode = mode;
  }
  static QUEUE_PUSH = new PopupMode("queue_push");
  static QUEUE_UNSHIFT = new PopupMode("queue_unshift");
  static POPUP = new PopupMode("popup");
}
