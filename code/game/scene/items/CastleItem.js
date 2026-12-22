import { GameItemAssetType } from "./assets/GameItemAssetType.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { GameItemState } from "./GameItemState.js";
import { MineItem } from "./MineItem.js";
export class CastleItem extends MineItem {
  constructor(view, structure) {
    super(view, structure, 0.9);
  }
  onDamage(e) {
    if (this.hp == this.structure.hp && this.owner.isOwner && !this.state.equals(GameItemState.LEAVE)) {
      SoundManager.playSound(["snd_firstBlood"], SoundMode.SOUND, true, this);
    }
    super.onDamage(e);
  }
  async init(id) {
    await super.init(id);
    await this.ui.append(GameItemAssetType.EMO);
    await this.ui.append(GameItemAssetType.COINS);
    if (this.owner.playerName || this.owner.isOwner) {
      await this.ui.append(GameItemAssetType.NAME);
    }
  }
  showEmo(emo, pack) {
    this.ui.getByType(GameItemAssetType.EMO).add(emo, pack);
  }
}
