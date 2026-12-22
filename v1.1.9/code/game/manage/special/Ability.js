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
}
