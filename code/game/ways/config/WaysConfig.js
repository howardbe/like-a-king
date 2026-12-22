import { WayConfigItem } from "./WayConfigItem.js";
import { SceneConfig } from "../../scene/SceneConfig.js";
const Point = PIXI.Point;
export class WaysConfig {
  static DESELECT_WAY_ANIM_TIME = 1;
  static DESELECT_WAY_ANIM_DELAY = 0.5;
  static BUILDER_SKIN = new WayConfigItem(
    "wayManager_1.png",
    "wayManager_2.png",
    SceneConfig.MANAGE_WAY_LAYER,
    1,
    "wayManagerInactive_1.png",
    "wayManagerInactive_2.png",
    SceneConfig.MANAGE_WAY_INACTIVE,
  );
  static PLAYERS_WAYS = [
    new WayConfigItem("wayPlayer_0_1.png", "wayPlayer_0_2.png", SceneConfig.WAYS_LAYER, 0.6),
    new WayConfigItem("wayPlayer_1_1.png", "wayPlayer_1_2.png", SceneConfig.WAYS_LAYER, 0.4),
    new WayConfigItem("wayPlayer_2_1.png", "wayPlayer_2_2.png", SceneConfig.WAYS_LAYER, 0.4),
    new WayConfigItem("wayPlayer_3_1.png", "wayPlayer_3_2.png", SceneConfig.WAYS_LAYER, 0.4),
    new WayConfigItem("wayPlayer_4_1.png", "wayPlayer_4_2.png", SceneConfig.WAYS_LAYER, 0.4),
  ];
  static SHIFTS = {
    1: [new Point(0, 0)],
    2: [new Point(10, 10), new Point(-10, -10)],
    3: [new Point(0, 0), new Point(-20, -20), new Point(20, 20)],
    4: [new Point(10, 10), new Point(-10, -10), new Point(30, 30), new Point(-30, -30)],
  };
}
