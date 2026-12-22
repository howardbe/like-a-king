export class CardInfoMenuParamType {
  constructor(value) {
    this.value = value;
  }
  static HP = new CardInfoMenuParamType("hp");
  static BUILD_TIME = new CardInfoMenuParamType("buildTime");
  static PRICE = new CardInfoMenuParamType("price");
  static MINE = new CardInfoMenuParamType("mine");
  static RANGE = new CardInfoMenuParamType("range");
  static DAMAGE_TO_BUILDINGS = new CardInfoMenuParamType("damage_to_buildings");
  static DAMAGE_TO_UNITS = new CardInfoMenuParamType("damage_to_units");
  static ATTACK_SPEED = new CardInfoMenuParamType("attack_speed");
  static RELOAD = new CardInfoMenuParamType("reload");
  static BULLET = new CardInfoMenuParamType("bullet");
  static RESPAWN_TIME = new CardInfoMenuParamType("respawn");
}
