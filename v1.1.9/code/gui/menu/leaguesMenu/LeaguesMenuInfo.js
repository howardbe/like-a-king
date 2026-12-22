import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Collections } from "../../../collections/Collections.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { CardCategoryStructure } from "../../../collections/world/cards/CardCategoryStructure.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import * as sprintf from "sprintf";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Spine = PIXI.spine.Spine;
export class LeaguesMenuInfo extends PaneCell {
  constructor(hideCallback) {
    super(1, Collections.leagues.getList().length * 3 + 2);
    this.hideCallback = hideCallback;
  }
  async init() {
    const value = 164;
    let list = Collections.leagues.getList();
    let sprite = new Sprite(Texture.fromImage("leaguesMenu_infoBack.png"));
    const width = sprite.width;
    const value2 = list.length * LeaguesMenuInfoPage.HEIGHT + value;
    sprite.height = value2 + 10;
    sprite.position.set(-width / 2, -sprite.height / 2);
    this.addChild(sprite);
    let leaguesMenuInfoPage;
    for (let index = 0; index < list.length; index++) {
      leaguesMenuInfoPage = new LeaguesMenuInfoPage();
      await leaguesMenuInfoPage.init(list[index]);
      leaguesMenuInfoPage.position.set(-width / 2, index * LeaguesMenuInfoPage.HEIGHT - value2 / 2);
      this.addChild(leaguesMenuInfoPage);
    }
    this.closeButton = new TextButton(new Sprite(Texture.fromImage("leaguesMenu_hideInfoBtn.png")));
    this.closeButton.label = Locale.getByKey(LocaleMap.LEAGUE_MENU_HIDE);
    this.closeButton.view.y = (value2 - value) / 2;
    this.addChild(this.closeButton.view);
  }
  onClose() {
    this.hideCallback();
  }
  async activate() {
    this.closeButton.addListener(UIComEvent.TAP, this.onClose, this);
    return super.activate();
  }
  async deactivate() {
    this.closeButton.removeListener(UIComEvent.TAP, this.onClose, this);
    return super.deactivate();
  }
}
export class LeaguesMenuInfoPage extends Container {
  async init(unnamed) {
    let sprite;
    sprite = new Sprite(Texture.fromImage(unnamed.icon));
    sprite.scale.set(0.7);
    sprite.position.set(20, 20);
    this.addChild(sprite);
    let bitmapText = new BitmapText(unnamed.name, Fonts.LEAGUE_MENU_INFO_TITLE);
    bitmapText.position.set(180, 20);
    this.addChild(bitmapText);
    sprite = new Sprite(Texture.fromImage("yellowCrown.png"));
    sprite.position.set(1160, 25);
    this.addChild(sprite);
    bitmapText = new BitmapText(
      unnamed.to ? unnamed.from + "-" + unnamed.to : unnamed.from + "+",
      Fonts.LEAGUE_MENU_INFO_SCORE,
    );
    bitmapText.position.set(sprite.x - bitmapText.textWidth - 10, 20);
    this.addChild(bitmapText);
    let count = 0;
    let loot;
    let chest;
    for (let lootKey in unnamed.loots) {
      loot = Collections.loots.getById(lootKey);
      chest = await this.makeChest(loot, unnamed.icon);
      chest.view.position.set(250 + count * LeaguesMenuInfoPage.BOX_SPACE, LeaguesMenuInfoPage.HEIGHT - 90);
      count++;
    }
    let sprite2 = new Sprite(Texture.fromImage("leaguesMenu_infoBackLine.png"));
    sprite2.width = 1185;
    sprite2.position.set(26, LeaguesMenuInfoPage.HEIGHT);
    this.addChild(sprite2);
  }
  async makeChest(loot, icon) {
    let container = new Container();
    let button = new Button(container);
    this.addChild(button.view);
    let sprite = new Sprite(Texture.fromImage(icon));
    container.addChild(sprite);
    sprite.scale.set(0.6);
    button.createTip(GlobalScene.frontMenuContainer, 1000);
    sprite.scale.set(0.4);
    sprite.x = 30;
    let spine = new Spine(StaticStore.getResource(loot.pack).spineData);
    spine.skeleton.setSkinByName(loot.img);
    spine.scale.set(0.5);
    spine.y = 50;
    container.addChildAt(spine, 0);
    container.cacheAsBitmap = true;
    let localeItem = Locale.getByKey(LocaleMap.LEAGUE_MENU_CONTENT_DESC);
    if (loot.loot.resources) {
      let resource;
      let resource2;
      for (let resourceKey in loot.loot.resources) {
        resource2 = loot.loot.resources[resourceKey];
        resource = Collections.resources.getById(resourceKey);
        if (resource2[0] != resource2[1]) {
          localeItem +=
            "\n" + resource.names[0] + ": " + MathUtils.nbrToStr(resource2[0]) + "-" + MathUtils.nbrToStr(resource2[1]);
        } else {
          localeItem += "\n" + resource.names[0] + ": " + MathUtils.nbrToStr(resource2[0]);
        }
      }
    }
    if (loot.loot.cards) {
      let map = {};
      for (let card of loot.loot.cards) {
        if (card.category) {
          if (!map[card.category]) {
            map[card.category] = 0;
          }
          map[card.category] += card.count;
        }
      }
      let cardCategorye;
      for (let unnamed in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(unnamed));
        localeItem += "\n" + Locale.getByKey(cardCategorye.name) + ": " + MathUtils.nbrToStr(map[unnamed]);
      }
    }
    if (loot.loot.chance) {
      for (let chanceItem of loot.loot.chance) {
        switch (chanceItem.category) {
          case CardCategoryStructure.USUAL:
            localeItem +=
              "\n" + sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_USUAL), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.UNUSUAL:
            localeItem +=
              "\n" +
              sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_UNUSUAL), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.EPIC:
            localeItem +=
              "\n" + sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_EPIC), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.LEGENDARY:
            localeItem +=
              "\n" +
              sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_LEGENDARY), chanceItem.chance * 100 + "%");
            break;
        }
      }
    }
    button.setTipValue(localeItem);
    button.attachSound("snd_clickBase");
    return button;
  }
  static HEIGHT = 246;
  static BOX_SPACE = 210;
}
