import { GameItem } from "./GameItem.js";
import { GameItemAssetType } from "./assets/GameItemAssetType.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { GameItemState } from "./GameItemState.js";
export class CastleItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.9);
  }
  onDamage(unnamed) {
    if (
      this.hp == this.structure.hp &&
      this.getOwnerUID() == ProcessManager.user.uid &&
      !this.state.equals(GameItemState.LEAVE)
    ) {
      SoundManager.playSound(["snd_firstBlood"], SoundMode.SOUND, true, this);
    }
    super.onDamage(unnamed);
  }
  async init(id) {
    await super.init(id);
    await this.ui.append(GameItemAssetType.EMO);
    await this.ui.append(GameItemAssetType.HP);
    await this.ui.append(GameItemAssetType.COINS);
    if (this.owner.playerName) {
      await this.ui.append(GameItemAssetType.NAME);
    }
  }
  showEmo(emo, pack) {
    let unnamed = this.ui.getByType(GameItemAssetType.EMO);
    unnamed.add(emo, pack);
  }
}
