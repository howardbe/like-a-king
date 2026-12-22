import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Bounce = gsap.Bounce;
export class LeaguesMenuTitle extends PaneCell {
  constructor(infoCallback) {
    super(1, 3);
    this.infoCallback = infoCallback;
  }
  async init() {
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("leaguesMenu_titleBack.png"), 64, 1, 64, 1);
    nineSlicePlane.width = 1260;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2 + 15);
    this.addChild(nineSlicePlane);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("leaguesMenu_titleBtn.png"), 44, 1, 1, 1);
    nineSlicePlane.width = 350;
    nineSlicePlane.position.set(-nineSlicePlane.width + 620, -40);
    this.addChild(nineSlicePlane);
    this.infoContainer = new Container();
    this.addChild(this.infoContainer);
    this.iconContainer = new Container();
    this.addChild(this.iconContainer);
    this.infoContainer.y = this.iconContainer.y = -30;
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.LEAGUE_MENU_OPEN), Fonts.LEAGUE_MENU_TROPHY);
    bitmapText.x = nineSlicePlane.x + nineSlicePlane.width / 2 - bitmapText.textWidth / 2 + 20;
    this.infoContainer.addChild(bitmapText);
    bitmapText = new BitmapText(Locale.getByKey(LocaleMap.LEAGUE_MENU_TITLE_RATE), Fonts.LEAGUE_MENU_TROPHY);
    bitmapText.x = -380;
    this.infoContainer.addChild(bitmapText);
    let sprite = new Sprite(Texture.fromImage("yellowCrown.png"));
    sprite.position.set(bitmapText.textWidth + bitmapText.x + 20, 5);
    this.infoContainer.addChild(sprite);
    this.userTrophy = new BitmapText("", Fonts.LEAGUE_MENU_TROPHY);
    this.userTrophy.x = sprite.x + sprite.width + 10;
    this.infoContainer.addChild(this.userTrophy);
    this.userUpdTrophy = new BitmapText("", Fonts.LEAGUE_MENU_UPD_TROPHY);
    this.infoContainer.addChild(this.userUpdTrophy);
    this.leagueName = new BitmapText("", Fonts.LEAGUE_MENU_TITLE);
    this.leagueName.position.set(-380, -105);
    this.infoContainer.addChild(this.leagueName);
    this.leagueIcon = new Sprite(Texture.fromImage("leaguesMenu_crown.png"));
    this.infoContainer.addChild(this.leagueIcon);
    this.leagueTrophy = new BitmapText("", Fonts.LEAGUE_MENU_TROPHY);
    this.infoContainer.addChild(this.leagueTrophy);
  }
  async showData() {
    this.clearCurrent();
    let league = ProcessManager.user.league;
    this.leagueName.text = league.name;
    this.leagueIcon.position.set(this.leagueName.x + this.leagueName.textWidth + 20, this.leagueName.y + 20);
    this.leagueTrophy.text = league.to ? league.from + "-" + league.to : league.from + "+";
    this.leagueTrophy.position.set(this.leagueIcon.x + this.leagueIcon.width + 10, this.leagueName.y + 10);
    let sprite = new Sprite(Texture.fromImage(league.icon));
    sprite.anchor.set(0.5);
    this.iconContainer.addChild(sprite);
    this.iconContainer.position.set(0, -15);
    this.iconContainer.scale.set(0.9, 0.9);
    this.infoContainer.alpha = 0;
    TweenLite.to(this.iconContainer.scale, 0.4, {
      ease: Back.easeOut,
      x: 1.25,
      y: 1.25,
    });
    TweenLite.to(this.iconContainer, 0.4, {
      delay: 0.4,
      x: -500,
    });
    TweenLite.to(this.infoContainer, 0.2, {
      delay: 0.8,
      alpha: 1,
    });
    TweenLite.to(this.iconContainer.scale, 0.4, {
      ease: Bounce.easeOut,
      delay: 1,
      x: 1,
      y: 1,
    });
    this.userTrophy.text = ProcessManager.user.trophy.toString();
  }
  async updateTrophy(usr) {
    this.userUpdTrophy.x = this.userTrophy.x + this.userTrophy.textWidth + 10;
    this.userUpdTrophy.text =
      "+" + sprintf.sprintf(Locale.getByKey(LocaleMap.LEAGUE_MENU_TITLE_RATE_TODAY), usr ? usr.p : 0);
  }
  clearCurrent() {
    TweenLite.killTweensOf(this.userTrophy);
    TweenLite.killTweensOf(this.iconContainer);
    TweenLite.killTweensOf(this.iconContainer.scale);
    TweenLite.killTweensOf(this.infoContainer);
    this.iconContainer.removeChildren();
  }
  onTap() {
    this.infoCallback();
  }
  async activate() {
    this.interactive = true;
    this.addListener("pointertap", this.onTap, this);
    return super.activate();
  }
  async deactivate() {
    this.interactive = false;
    this.removeListener("pointertap", this.onTap, this);
    return super.deactivate();
  }
}
