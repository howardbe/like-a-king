export class PopupEvent extends Event {
  constructor(e, t) {
    super(e, t);
  }
  static CLOSE = "close";
  static CLOSE_COMPLETE = "close_complete";
  static OPEN = "open";
  static OPEN_COMPLETE = "open_complete";
}
