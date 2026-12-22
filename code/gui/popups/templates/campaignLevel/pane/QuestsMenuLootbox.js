import { Button } from "../../../../../com/valsap/ui/Button.js";
import { AppScene } from "../../../../../main/scene/AppScene.js";
import { QuestsMenuOptLoot } from "./loot/QuestsMenuOptLoot.js";
import { QuestMenuLoot } from "./loot/QuestMenuLoot.js";
import { LootHint } from "../../../../assets/loot/LootHint.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class QuestsMenuLootbox extends Container {
  async make(structure) {
    let container = new Container();
    this.button = new Button(container);
    this.addChild(this.button.view);
    let sprite = new Sprite(Texture.fromImage("shelter.png"));
    container.addChild(sprite);
    sprite.width = 200;
    sprite.height = 200;
    sprite.alpha = 0;
    sprite.anchor.set(0.5, 0.8);
    this.button.setExternalHint(new LootHint(structure.loot, this.button.view, AppScene.popupsContainer));
    if (structure.loot.card) {
      this.pic = new QuestsMenuOptLoot(structure);
    } else {
      this.pic = new QuestMenuLoot(structure);
    }
    this.pic.interactive = this.pic.interactiveChildren = false;
    container.addChild(this.pic);
    this.button.attachSound("snd_clickBase");
    return this.button;
  }
  activate() {
    this.pic.play();
  }
  deactivate() {
    this.pic.pause();
  }
}
