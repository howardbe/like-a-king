import { LocationMode } from "../collections/world/locations/LocationMode.js";
import { ProcessManager } from "./ProcessManager.js";
import { Collections } from "../collections/Collections.js";
import { UserCampaignLevelState } from "../collections/user/userCampaigns/UserCampaignItem.js";
import { UserLootState } from "../collections/user/userLoots/UserLootState.js";
import { GameConfig } from "../game/GameConfig.js";
import { SocProvider } from "../com/valsap/soc/SocProvider.js";
export class GamesOperator {
  static async registerScenary(e, mode, scenary, h) {
    let loot;
    let map = {};
    if (e) {
      let level = Collections.levels.getById(ProcessManager.user.level);
      let emptyCell = await ProcessManager.user.loots.getEmptyCell();
      switch (mode) {
        case LocationMode.P2P:
          if (emptyCell) {
            if (ProcessManager.user.loots.nextLootIndex >= level.lootLine.length) {
              ProcessManager.user.loots.nextLootIndex = 0;
            }
            let lootLineItem = level.lootLine[ProcessManager.user.loots.nextLootIndex];
            loot = Collections.loots.getById(lootLineItem);
            map.loot = {
              id: emptyCell,
              box: loot.id,
              state: UserLootState.LOCKED.key,
              time: 0,
            };
          } else {
            map.extra = level.lootExtra;
          }
          ProcessManager.user.season.registerWin(1);
          map.season = ProcessManager.user.season.getData();
          if (SocProvider.platform.key == "yandex") {
            map.trophy = GameConfig.TROPHY_WIN;
          }
          break;
        case LocationMode.CAMPAIGN:
        case LocationMode.TUTORIAL:
          let campaign = ProcessManager.user.campaigns.getById(scenary.campaign);
          let isLevelDone = campaign.isLevelDone(scenary.id);
          let m = campaign.completeLevel(scenary.id, UserCampaignLevelState.DONE);
          let level2 = Collections.campaigns.getById(campaign.id).getLevel(scenary.id);
          if (emptyCell) {
            let count = 0;
            for (let lootItem of level2.loot) {
              if (m.loot.indexOf(count) == -1) {
                loot = Collections.loots.getById(lootItem);
                if (loot.time) {
                  if (emptyCell) {
                    map.loot = {
                      id: emptyCell,
                      box: loot.id,
                      state: UserLootState.LOCKED.key,
                      time: 0,
                    };
                  }
                } else {
                  map.extra = lootItem;
                }
                m.loot.push(count);
              } else {
                count++;
              }
            }
            break;
          }
          if (!isLevelDone) {
            map.extra = level.lootExtra;
          }
          map.scenary = {
            id: scenary.campaign,
            level: scenary.id,
            result: h.status,
            loot: m.loot,
          };
      }
    } else if (mode === LocationMode.P2P && SocProvider.platform.key == "yandex") {
      map.trophy = GameConfig.TROPHY_LOSE;
    }
    h.result = map;
  }
}
