export class AIBase {
  constructor(id, game) {
    this.id = id;
    this.game = game;
    this.player = game.getPlayer(id);
    this.targets = [];
    this.ways = [];
  }
  async init() {}
  async onTick(deltaMs, clientSession) {}
  async onAction(gameActionData, gameActionData2) {}
  async destroy() {
    delete this.game;
    delete this.targets;
    delete this.ways;
    delete this.player;
  }
}
