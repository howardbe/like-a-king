export class GlobalEvent extends Event {
  constructor(e, t) {
    super(e, t);
  }
  static RESIZE = "resize";
  static CHANGE_MODE = "ch_game_mode";
  static BACK_BUTTON = "back_button";
}
