import { UserStates, UserStatus } from "../../../../collections/user/UserStatus.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class UserOnlineIndicator extends Container {
  constructor() {
    super();
    this.back = new Sprite(Texture.fromImage("chatMenu_onlineIconBack.png"));
    this.back.anchor.set(0.5);
    this.addChild(this.back);
    this.online = new Sprite(Texture.fromImage("chatMenu_onlineIcon.png"));
    this.online.anchor.set(0.5);
    this.addChild(this.online);
    this.battle = new Sprite(Texture.fromImage("chatMenu_battleIconBack.png"));
    this.battle.anchor.set(0.5);
    this.addChild(this.battle);
    this.battle.visible = this.online.visible = false;
  }
  setUser(uid) {
    this.uid = uid;
    this.update();
  }
  update() {
    let user = UserStates.getUser(this.uid);
    this.battle.visible = user == UserStatus.IN_GAME;
    this.online.visible = user == UserStatus.ONLINE;
    this.back.visible = !this.battle.visible && !this.online.visible;
    return user;
  }
}
