import { Logger } from "../../com/valsap/utils/Logger.js";
export class SeasonBank {
  constructor(bank) {
    this.totalGold = bank.totalCoins;
    this.partCrown = bank.partCrown;
    this.partCoins = bank.partCoins;
    this.totalCrowns = (this.totalGold / this.partCoins) * this.partCrown;
    SeasonBank.test(bank);
  }
  static test(bank) {
    if (!bank.hasOwnProperty("totalCoins") || !bank.hasOwnProperty("partCrown") || !bank.hasOwnProperty("partCoins")) {
      Logger.warn("Bad Season Bank configuration!");
    }
  }
}
