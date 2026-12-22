export class Ability {
  constructor(id) {
    this.id = id;
  }
  static SPLASH = new Ability("splash");
  static DEATH_SPLASH = new Ability("death_splash");
  static CRITICAL = new Ability("critical");
  static RETURN = new Ability("return");
  static MARADEUR = new Ability("marauder");
  static MOVEDEF = new Ability("movedef");
  static ALLYDEF = new Ability("allydef");
  static ENEMYDEF = new Ability("enemydef");
  static BERSERK = new Ability("berserk");
  static MISS = new Ability("miss");
  static MINE_DECOR = new Ability("mine_decor");
  static MINE_DESTROYER = new Ability("mine_destroyer");
  static DEATH_SPAWN_KNIGHT = new Ability("deathspawn_hknight");
  static VAMPIRE = new Ability("vampire");
  static UNIT_REVENGE = new Ability("unit_revenge");
  static DEATH_SPAWN_SPIDER = new Ability("deathspawn_spider");
}
