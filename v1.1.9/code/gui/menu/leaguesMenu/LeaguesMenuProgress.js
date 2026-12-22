import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../collections/locale/Locale.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class LeaguesMenuProgress extends PaneCell {
  constructor() {
    super(1, 2);
  }
  async init() {
    const value = 1238;
    let sprite = new Sprite(Texture.fromImage("leaguesMenu_progressBack.png"));
    let sprite2 = new Sprite(Texture.fromImage("leaguesMenu_progressFront.png"));
    sprite2.width = sprite.width = value;
    this.progress = new ProgressBar(sprite2, sprite, 0, 30);
    this.activeCell = new Sprite(Texture.fromImage("leaguesMenu_progressIcon.png"));
    this.activeCell.anchor.set(0.5);
    this.activeCell.y = 3;
    this.progress.addChild(this.activeCell);
    this.addChild(this.progress);
    this.items = [];
    let sprite3;
    let list = Collections.leagues.getList();
    this.progressMax = 0;
    for (let listItem of list) {
      sprite3 = new Sprite(Texture.fromImage(listItem.icon));
      sprite3.scale.set(0.4);
      sprite3.anchor.set(0.5);
      this.addChild(sprite3);
      this.items.push({
        id: listItem.id,
        icon: sprite3,
        league: listItem,
      });
      this.progressMax = listItem.from;
    }
    const value2 = value - 60;
    let item;
    for (let index = 0; index < this.items.length; index++) {
      item = this.items[index];
      item.icon.position.set(-value2 / 2 + (index / (this.items.length - 1)) * value2, -65);
    }
    this.progress.y = -65;
    this.tableTitle = new BitmapText(Locale.getByKey(LocaleMap.LEAGUE_MENU_TABLE_DESC), Fonts.LEAGUE_MENU_TABLE_TITLE);
    this.tableTitle.position.set(-value / 2, 15);
    this.addChild(this.tableTitle);
    this.scoreTitle = new BitmapText(Locale.getByKey(LocaleMap.LEAGUE_MENU_TABLE_ADD), Fonts.LEAGUE_MENU_TABLE_SCORE);
    this.scoreTitle.position.set(value / 2 - this.scoreTitle.textWidth, 15);
    this.addChild(this.scoreTitle);
    this.emptyTitle = new BitmapText(Locale.getByKey(LocaleMap.LEAGUE_MENU_EMPTY), Fonts.LEAGUE_MENU_EMPTY);
    this.emptyTitle.maxWidth = 1200;
    this.emptyTitle.position.set(-this.emptyTitle.textWidth / 2, 30);
    this.addChild(this.emptyTitle);
  }
  async update() {
    let count = 0;
    let lastIndex = this.items.length - 1;
    for (let item of this.items) {
      if (item.id == ProcessManager.user.league.id) {
        this.activeCell.x = item.icon.x;
        if (count == lastIndex) {
          this.progress.value = 100;
        } else {
          let league = item.league;
          let value = count / lastIndex;
          let value2 = (ProcessManager.user.trophy - league.from) / (league.to - league.from);
          this.progress.value = (value + value2 / lastIndex) * 100;
        }
        break;
      }
      count++;
    }
    this.scoreTitle.visible = this.tableTitle.visible = !!count;
    this.emptyTitle.visible = !count;
  }
}
