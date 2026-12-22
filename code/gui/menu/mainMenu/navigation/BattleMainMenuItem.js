import { BaseMainMenuItem } from "./BaseMainMenuItem.js";
export class BattleMainMenuItem extends BaseMainMenuItem {
  constructor(data) {
    super(data, "mainMenu_battleIcon_up.png", "mainMenu_battleIcon_check.png");
  }
}
