import { MapInteractives } from "./MapInteractives.js";
import { Button } from "../../com/valsap/ui/Button.js";
import { TextUtility } from "../../collections/assets/TextUtility.js";
import { UIComEvent } from "../../com/valsap/ui/UIComEvent.js";
import { UserCampaignLevelState } from "../../collections/user/userCampaigns/UserCampaignItem.js";
import { ProcessManager } from "../../main/ProcessManager.js";
const Sprite = PIXI.Sprite;
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class MapLevel extends MapInteractives {
  constructor(campaignId, structure) {
    super();
    this.campaignId = campaignId;
    this.structure = structure;
  }
  async init(container) {
    this.button = new Button(new Container());
    this.button.attachSound("snd_emoSplash");
    this.addChild(this.button.view);
    this.field = TextUtility.make(this.structure.displayId, 40);
    this.field.anchor = 0.5;
    this.button.view.addChild(this.field);
    this.position.set(this.structure.position.x, this.structure.position.y);
    return super.init(container);
  }
  select() {
    super.select();
    this.setState();
    TweenLite.killTweensOf(this.scale);
    TweenLite.to(this.scale, 0.2, {
      x: 1.5,
      y: 1.5,
      ease: Back.easeOut,
    });
    this.button.enabled = false;
  }
  deselect() {
    super.deselect();
    this.position.set(this.structure.position.x, this.structure.position.y);
    this.refreshState();
    TweenLite.killTweensOf(this.scale);
    TweenLite.to(this.scale, 0.2, {
      x: 1,
      y: 1,
    });
    this.button.enabled = true;
  }
  setState(state) {
    if (this.state != state) {
      this.state = state;
      if (this.skin) {
        this.skin.parent.removeChild(this.skin);
        delete this.skin;
      }
      switch (this.state) {
        case MapLevelState.CLOSED:
          this.field.visible = true;
          this.field.y = -60;
          this.field.tint = 12829652;
          this.skin = Sprite.fromImage("mapLevel_closed.png");
          break;
        case MapLevelState.NEW:
          this.field.visible = true;
          this.field.tint = null;
          this.field.y = -70;
          this.skin = Sprite.fromImage("mapLevel.png");
          break;
        case MapLevelState.DONE:
          this.field.visible = true;
          this.field.tint = null;
          this.field.y = -70;
          this.skin = Sprite.fromImage("mapLevel_done.png");
          break;
        case MapLevelState.DONE_FULL:
          this.field.visible = false;
          this.skin = Sprite.fromImage("mapLevel_doneFull.png");
          break;
        case undefined:
          this.field.y = -90;
          this.field.tint = null;
          this.field.visible = true;
          this.skin = Sprite.fromImage("mapLevel_current.png");
      }
      this.skin.scale.set(0.7);
      this.skin.anchor.set(0.5, 1);
      this.button.view.addChildAt(this.skin, 0);
    }
  }
  refreshState() {
    let campaign = ProcessManager.user.campaigns.getById(this.campaignId);
    let level = campaign.getLevel(this.structure.id);
    if (!level || level.state < UserCampaignLevelState.DONE) {
      if (this.structure.id != 1 && campaign.getLevelState(this.structure.id - 1) < UserCampaignLevelState.DONE) {
        this.setState(MapLevelState.CLOSED);
      } else {
        this.setState(MapLevelState.NEW);
      }
    } else if (level.loot.length >= this.structure.loot.length) {
      this.setState(MapLevelState.DONE_FULL);
    } else {
      this.setState(MapLevelState.DONE);
    }
  }
  onTap() {
    if (this.state > UserCampaignLevelState.CLOSED) {
      ProcessManager.instance.map.selectLevel(this.structure.id);
    }
  }
  show() {
    super.show();
    this.refreshState();
  }
  hide() {
    super.hide();
  }
  activate() {
    super.activate();
    this.button.enabled = true;
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
  }
  deactivate() {
    super.deactivate();
    this.button.enabled = false;
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
  }
}
export class MapLevelState {
  static CLOSED = 0;
  static NEW = 1;
  static DONE = 2;
  static DONE_FULL = 3;
}
