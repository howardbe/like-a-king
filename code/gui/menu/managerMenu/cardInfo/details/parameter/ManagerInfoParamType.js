export class ManagerInfoParamType {
  constructor(value) {
    this.value = value;
  }
  static HP_BUILDING = new ManagerInfoParamType("hp_building");
  static HP_UNIT = new ManagerInfoParamType("hp_unit");
  static BUILD_TIME = new ManagerInfoParamType("buildTime");
  static PRICE = new ManagerInfoParamType("price");
  static MINE = new ManagerInfoParamType("mine");
  static RANGE = new ManagerInfoParamType("range");
  static DAMAGE_TO_BUILDINGS = new ManagerInfoParamType("damage_to_buildings");
  static DAMAGE_TO_UNITS = new ManagerInfoParamType("damage_to_units");
  static ATTACK_SPEED = new ManagerInfoParamType("attack_speed");
  static RELOAD = new ManagerInfoParamType("reload");
  static BULLET = new ManagerInfoParamType("bullet");
  static RESPAWN_TIME = new ManagerInfoParamType("respawn");
  static POWER = new ManagerInfoParamType("power");
}
