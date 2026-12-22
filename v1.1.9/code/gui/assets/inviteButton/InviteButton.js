import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { SocProvider } from "../../../soc/SocProvider.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { SocUserData } from "../../../soc/SocUserData.js";
import { StaticStore, LoaderEvent } from "../../../com/valsap/net/sources/StaticStore.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { InvitePopup } from "../../popups/templates/invitePopup/InvitePopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Waiter } from "../../../../../code/gui/assets/Waiter.js";
import { QuestType } from "../../../collections/quests/QuestType.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class InviteButton extends Container {
  constructor(container, callback) {
    super();
    this.callback = callback;
    this.container = container;
    let container2 = new Container();
    this.picContainer = new Container();
    let sprite = new Sprite(Texture.fromImage("inviteFriendButtonMask.png"));
    let sprite2 = new Sprite(Texture.fromImage("inviteFriendButton.png"));
    let sprite3 = new Sprite(Texture.fromImage("inviteFriendButtonEmpty.png"));
    container2.addChild(sprite3, this.picContainer, sprite, sprite2);
    this.picContainer.position.set(sprite2.width / 2, sprite2.height / 2 - 5);
    this.picContainer.mask = sprite;
    this.button = new Button(container2);
    this.waiter = new Waiter(container2);
    this.waiter.scale.set(0.5);
    this.waiter.position.set(container2.width / 2, container2.height / 2);
    this.waiter.show();
    this.current = -1;
    let dataItem;
    let list = [];
    let list2 = [];
    for (let inviteableFriend of SocProvider.data.inviteableFriends) {
      dataItem = SocProvider.data.data[inviteableFriend];
      if (dataItem && dataItem.gender == SocUserData.MALE) {
        list.push(dataItem);
      }
      list2.push(dataItem);
    }
    this.list = list.length < InviteButton.MIN_MEN_TO_SHOW ? list2 : list;
    ArrayUtils.swapAll(this.list);
  }
  loadNext() {
    this.isLoaded = false;
    if (!this.list.length) {
      Logger.warn("Invite button list is empty");
      return;
    }
    this.current = this.current == this.list.length - 1 ? 0 : this.current + 1;
    let listItem = this.list[this.current];
    if (StaticStore.getResource(listItem.img)) {
      this.loaded();
      return;
    }
    let map = {
      url: listItem.img,
      name: listItem.img,
    };
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.loaded, this);
    StaticStore.add([map], "soc").catch((error) => {
      Logger.warn("User pic was't load. Error:", error);
    });
  }
  loaded() {
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.loaded, this);
    let img = this.list[this.current].img;
    if (!StaticStore.getResource(img)) {
      this.list.splice(this.current, 1);
      this.current--;
      this.loadNext();
      return;
    }
    this.isLoaded = true;
    if (!this.isShowedPic) {
      return;
    }
    this.showPic(img);
  }
  showComplete() {
    this.isShowedPic = true;
    if (!this.isLoaded) {
      return;
    }
    this.showPic(this.list[this.current].img);
  }
  showPic(img) {
    const value = 125;
    const value2 = 125;
    const value3 = 10;
    this.isShowedPic = false;
    try {
      if (!StaticStore.getResource(img)) {
        this.loadNext();
        return;
      }
      this.waiter.hide();
      this.picContainer.removeChildren();
      let sprite = new Sprite(Texture.fromImage(img));
      sprite.width = value;
      sprite.scale.y = sprite.scale.x;
      if (sprite.height < value2) {
        sprite.height = value2;
        sprite.scale.x = sprite.scale.y;
      }
      sprite.anchor.set(0.5);
      this.picContainer.alpha = 0;
      this.picContainer.addChild(sprite);
      TweenLite.to(this.picContainer, 0.3, {
        alpha: 1,
      });
      TweenLite.to(this, value3, {
        onComplete: this.showComplete.bind(this),
      });
      this.loadNext();
    } catch (error) {
      Logger.warn("Invite button using user pick error:", error);
      this.loadNext();
    }
  }
  onTap() {
    if (this.callback) {
      this.callback();
    } else if (InviteButton.isAvailableForMain()) {
      PopupsManager.addPopup(InvitePopup, PopupMode.QUEUE_PUSH, {});
    } else {
      SocProvider.operator.inviteFriends();
    }
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.container.addChild(this.display);
    this.isShowedPic = true;
    this.loadNext();
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.picContainer);
    this.container.removeChild(this.display);
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
  }
  get display() {
    return this.button.view;
  }
  static isAvailableForMain() {
    let list = ProcessManager.user.quests.getByType(QuestType.VIRAL);
    if (!list.length) {
      return false;
    }
    return SocProvider.instance.isLocal || SocProvider.data.inviteableFriends.length > 0;
  }
  static isAvailableForInvite() {
    return SocProvider.instance.isLocal || SocProvider.data.inviteableFriends.length > 0;
  }
  static MIN_TO_SHOW = 5;
  static MIN_MEN_TO_SHOW = 5;
}
