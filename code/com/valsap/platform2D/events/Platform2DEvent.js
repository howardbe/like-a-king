export class Platform2DEvent extends Event {
  constructor(e, t) {
    super(e, t);
  }
  static DOWN = "down";
  static UP = "up";
  static OUT = "out";
  static MOVE = "move";
  static DELAYED_MOVE = "del_move";
  static TAP = "tap";
  static ADD_ITEM = "add_item";
  static REMOVE_ITEM = "remove_item";
  static REFRESH_SCENE = "refresh_scene";
}
