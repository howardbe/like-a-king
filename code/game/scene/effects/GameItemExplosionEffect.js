import { BaseSceneEffect } from "./BaseSceneEffect.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../GameConfig.js";
import { Collections } from "../../../collections/Collections.js";
const Spine = PIXI.spine.Spine;
export class GameItemExplosionEffect extends BaseSceneEffect {
  constructor(item, view) {
    if (item.isDynamic()) {
      throw new Error("Game item explosion effect error. Item is dynamic.");
    }
    let race = Collections.races.getById(item.structure.race);
    let spine = new Spine(StaticStore.getResource(race.hover).spineData);
    spine.skeleton.setSkinByName(GameConfig.COLORS[item.getColor()]);
    if (item.structure.cardType.equals(CardType.DECOR)) {
      spine.state.setAnimation(0, "destroyObstacle", true);
    } else {
      spine.state.setAnimation(0, "destroy", true);
    }
    super(spine, view);
  }
}
