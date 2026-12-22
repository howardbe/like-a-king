const Point = PIXI.Point;
export class LocationStructure {
  constructor(listItem) {
    this.id = listItem.id;
    this.dimension = new Point(listItem.dimension.x, listItem.dimension.y);
    this.skins = listItem.skins;
    this.time = listItem.time;
    this.delay = listItem.delay ? listItem.delay : 0;
    this.scene = listItem.scene;
    this.resources = listItem.resources;
    this.playersCount = listItem.playersCount;
    this.playerPoints = [];
    this.fixedTeams = listItem.fixedTeams;
    for (let playerPointKey in listItem.playerPoints) {
      this.playerPoints[playerPointKey] ||= [];
      for (let playerPointItem of listItem.playerPoints[playerPointKey]) {
        this.playerPoints[playerPointKey].push(new Point(playerPointItem.x, playerPointItem.y));
      }
    }
    this.decorations = listItem.decorations;
    this.decorationsDensity = listItem.decorationsDensity;
  }
}
