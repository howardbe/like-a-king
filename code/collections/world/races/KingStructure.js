const Point = PIXI.Point;
export class KingStructure {
  constructor(
    id,
    race,
    skin,
    name,
    description,
    phrases,
    danceState,
    defeatState,
    idleState,
    menuState,
    throneBack,
    menuBorders,
    vipPosition,
  ) {
    this.id = id;
    this.skin = skin;
    this.race = race;
    this.name = name;
    this.description = description;
    this.phrases = phrases;
    this.danceState = danceState;
    this.defeatState = defeatState;
    this.idleState = idleState;
    this.menuState = menuState;
    this.throneBack = throneBack;
    this.menuBorders = menuBorders;
    this.vipPosition = new Point(vipPosition.x, vipPosition.y);
  }
}
