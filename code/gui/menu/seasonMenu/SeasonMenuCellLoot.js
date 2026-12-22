import { Button } from "../../../com/valsap/ui/Button.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { ChestBase } from "../../assets/chest/ChestBase.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { SeasonMenuCellReadyAnim } from "./SeasonMenuCellReadyAnim.js";
import { ChestState } from "../../assets/chest/ChestState.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { LootHint } from "../../assets/loot/LootHint.js";
import { AdsManager } from "../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../main/ads/AdEventConfig.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class SeasonMenuCellLoot {
  constructor(container, loot, cell, index, position, isPassed) {
    this.container = container;
    this.loot = loot;
    this.cell = cell;
    this.index = index;
    this.position = position;
    this.isPassed = isPassed;
  }
  async init() {
    let container = new Container();
    this.button = new Button(container);
    this.buttonRound = new Sprite(Texture.fromImage("shelter.png"));
    container.addChild(this.buttonRound);
    this.buttonRound.width = 250;
    this.buttonRound.height = 300;
    this.buttonRound.alpha = 0;
    this.buttonRound.anchor.set(0.5, 0.8);
    this.button.attachSound("snd_clickBase");
    this.button.view.y = this.position;
    this.container.addChild(this.button.view);
    this.chest = new ChestBase(this.loot);
    await this.chest.init();
    this.chest.scale.set(0.8);
    this.chest.interactive = this.chest.interactiveChildren = false;
    this.button.view.addChild(this.chest);
    this.isInit = true;
    this.collectedIcon = new Sprite(Texture.fromImage("seasonMenu_cellAsset_done.png"));
    this.collectedIcon.anchor.set(0.5);
    this.collectedIcon.position.set(120, this.position - 150);
    this.collectedIcon.interactive = false;
    this.container.addChild(this.collectedIcon);
    this.readyAnimation = new SeasonMenuCellReadyAnim();
    this.readyAnimation.y = this.position - 150;
    this.container.addChild(this.readyAnimation);
    this.adIcon = Sprite.fromImage("adIcon.png");
    this.adIcon.anchor.set(0.5);
    this.adIcon.scale.set(0.7);
    this.adIcon.position.set(0, this.position + 100);
    this.container.addChild(this.adIcon);
  }
  changeState() {
    this.adIcon.visible = false;
    if (ProcessManager.user.season.hasCollected(this.index)) {
      if (this.state == SeasonMenuCellLootState.DONE) {
        return;
      }
      this.state;
      SeasonMenuCellLootState.DONE;
      this.collectedIcon.visible = true;
      this.readyAnimation.setIsActive(false);
      this.button.createHint(AppScene.frontMenuContainer, 1000);
      this.button.setHintValue(Locale.getByKey(LocaleMap.SEASON_MENU_EMPTY_CELL));
    } else if (this.cell.to <= ProcessManager.user.season.points) {
      if (this.state == SeasonMenuCellLootState.READY) {
        return;
      }
      this.state;
      SeasonMenuCellLootState.READY;
      this.collectedIcon.visible = false;
      this.adIcon.visible = this.isPassed;
      this.readyAnimation.setIsActive(true);
      this.button.removeHint();
      this.readyAnimation.play();
    } else {
      if (this.state == SeasonMenuCellLootState.DISABLED) {
        return;
      }
      this.state;
      SeasonMenuCellLootState.DISABLED;
      this.readyAnimation.setIsActive(false);
      this.collectedIcon.visible = false;
      this.button.setExternalHint(new LootHint(this.loot.loot, this.button.view, AppScene.frontMenuContainer));
    }
    this.chest.setState(ChestState.LOCKED);
  }
  onTap() {
    if (this.cell.to <= ProcessManager.user.season.points && !ProcessManager.user.season.hasCollected(this.index)) {
      if (this.isPassed) {
        AdsManager.showRewarded(
          AdEventConfig.SEASON,
          (e) => {
            if (e) {
              ProcessManager.user.season.collect(this.index, this.cell);
            }
          },
          {
            season: ProcessManager.user.season.id,
          },
        );
        return;
      }
      ProcessManager.user.season.collect(this.index, this.cell);
    }
  }
  async activate() {
    if (!this.isActive) {
      this.isActive = true;
      this.chest.play();
      this.changeState();
      this.readyAnimation.play();
      ProcessManager.user.addListener(UserEvent.CHANGE_PASS, this.changeState, this);
      ProcessManager.user.addListener(UserEvent.SEASON_POINTS, this.changeState, this);
      this.button.addListener(UIComEvent.TAP, this.onTap, this);
    }
  }
  async deactivate() {
    this.isActive = false;
    if (this.isInit) {
      this.readyAnimation.stop();
      this.chest.pause();
      this.button.removeListener(UIComEvent.TAP, this.onTap, this);
      ProcessManager.user.removeListener(UserEvent.CHANGE_PASS, this.changeState, this);
      ProcessManager.user.removeListener(UserEvent.SEASON_POINTS, this.changeState, this);
    }
  }
}
export class SeasonMenuCellLootState {
  constructor(key) {
    this.key = key;
  }
  static DISABLED = new SeasonMenuCellLootState("dis");
  static READY = new SeasonMenuCellLootState("ready");
  static DONE = new SeasonMenuCellLootState("done");
}
