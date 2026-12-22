export class SceneEvent extends Event {
  constructor(e, t) {
    super(e, t);
  }
  static REFRESH_SCENE = "refresh_scene";
  static DEATH_ITEM = "death_item";
  static REFRESH_USER_PLACES = "refresh_user_places";
  static ACTION = "action";
  static CASTLE_ACTIVATED = "castle_activated";
  static SHOW_ACTIONS_MENU = "show_actions_menu";
  static HIDE_ACTIONS_MENU = "hide_actions_menu";
  static STATE_COMPLETE = "state_complete";
  static WAY_ADDED = "way_added";
}
