import { TutorialStep1_1 } from "./steps/tutorial1/TutorialStep1_1.js";
import { TutorialStepConf } from "./TutorialStepConf.js";
import { TutorialStep1_6 } from "./steps/tutorial1/TutorialStep1_6.js";
import { TutorialStep1_5 } from "./steps/tutorial1/TutorialStep1_5.js";
import { TutorialStep1_4 } from "./steps/tutorial1/TutorialStep1_4.js";
import { TutorialStep1_3 } from "./steps/tutorial1/TutorialStep1_3.js";
import { TutorialStep1_2 } from "./steps/tutorial1/TutorialStep1_2.js";
import { TutorialStep1_7 } from "./steps/tutorial1/TutorialStep1_7.js";
import { TutorialStep2_1 } from "./steps/tutorial2/TutorialStep2_1.js";
import { TutorialStep2_2 } from "./steps/tutorial2/TutorialStep2_2.js";
import { TutorialStep2_3 } from "./steps/tutorial2/TutorialStep2_3.js";
import { TutorialStep3_1 } from "./steps/tutorial3/TutorialStep3_1.js";
import { TutorialStep3_2 } from "./steps/tutorial3/TutorialStep3_2.js";
import { TutorialStep3_4 } from "./steps/tutorial3/TutorialStep3_4.js";
import { TutorialStep3_6 } from "./steps/tutorial3/TutorialStep3_6.js";
import { TutorialStep4_1 } from "./steps/tutorial4/TutorialStep4_1.js";
import { TutorialStep4_2 } from "./steps/tutorial4/TutorialStep4_2.js";
import { TutorialStep4_4 } from "./steps/tutorial4/TutorialStep4_4.js";
import { TutorialStep4_5 } from "./steps/tutorial4/TutorialStep4_5.js";
import { TutorialStep4_3 } from "./steps/tutorial4/TutorialStep4_3.js";
import { TutorialStep4_6 } from "./steps/tutorial4/TutorialStep4_6.js";
import { TutorialStep4_7 } from "./steps/tutorial4/TutorialStep4_7.js";
import { TutorialStep4_8 } from "./steps/tutorial4/TutorialStep4_8.js";
import { TutorialStep4_9 } from "./steps/tutorial4/TutorialStep4_9.js";
import { TutorialStep4_10 } from "./steps/tutorial4/TutorialStep4_10.js";
import { TutorialStep5_1 } from "./steps/tutorial5/TutorialStep5_1.js";
import { TutorialStep5_2 } from "./steps/tutorial5/TutorialStep5_2.js";
import { TutorialStep5_3 } from "./steps/tutorial5/TutorialStep5_3.js";
import { TutorialStep7_1 } from "./steps/tutorial7/TutorialStep7_1.js";
import { TutorialStep7_2 } from "./steps/tutorial7/TutorialStep7_2.js";
import { TutorialStep6_1 } from "./steps/tutorial6/TutorialStep6_1.js";
import { TutorialStep6_2 } from "./steps/tutorial6/TutorialStep6_2.js";
import { TutorialStep3_5 } from "./steps/tutorial3/TutorialStep3_5.js";
import { TutorialStep2_4 } from "./steps/tutorial2/TutorialStep2_4.js";
import { TutorialStep9_1 } from "./steps/tutorial9/TutorialStep9_1.js";
import { TutorialStep9_2 } from "./steps/tutorial9/TutorialStep9_2.js";
import { TutorialStep9_4 } from "./steps/tutorial9/TutorialStep9_4.js";
import { TutorialStep9_5 } from "./steps/tutorial9/TutorialStep9_5.js";
import { TutorialStep9_6 } from "./steps/tutorial9/TutorialStep9_6.js";
import { TutorialStep1_8 } from "./steps/tutorial1/TutorialStep1_8.js";
import { TutorialStep1_9 } from "./steps/tutorial1/TutorialStep1_9.js";
import { TutorialStep2_5 } from "./steps/tutorial2/TutorialStep2_5.js";
import { TutorialStep4_11 } from "./steps/tutorial4/TutorialStep4_11.js";
import { TutorialStep6_6 } from "./steps/tutorial6/TutorialStep6_6.js";
import { TutorialStep6_5 } from "./steps/tutorial6/TutorialStep6_5.js";
import { TutorialStep6_3 } from "./steps/tutorial6/TutorialStep6_3.js";
import { TutorialStep6_7 } from "./steps/tutorial6/TutorialStep6_7.js";
import { TutorialStep7_4 } from "./steps/tutorial7/TutorialStep7_4.js";
import { TutorialStep7_5 } from "./steps/tutorial7/TutorialStep7_5.js";
import { TutorialStep7_6 } from "./steps/tutorial7/TutorialStep7_6.js";
import { TutorialStep11_1 } from "./steps/tutorial11/TutorialStep11_1.js";
import { TutorialStep11_2 } from "./steps/tutorial11/TutorialStep11_2.js";
export class TutorialConf {
  constructor(id, scenario) {
    this.id = id;
    this.scenario = scenario;
    TutorialConf.LIST[id] = this;
  }
  static FINAL_LOOT = "tutorDone";
  static T1_1 = "t1_1";
  static T1_2 = "t1_2";
  static T1_3 = "t1_3";
  static T1_4 = "t1_4";
  static T1_5 = "t1_5";
  static T1_6 = "t1_6";
  static T1_7 = "t1_7";
  static T1_8 = "t1_8";
  static T1_9 = "t1_9";
  static T2_1 = "t2_1";
  static T2_2 = "t2_2";
  static T2_3 = "t2_3";
  static T2_4 = "t2_4";
  static T2_5 = "t2_5";
  static T3_1 = "t3_1";
  static T3_2 = "t3_2";
  static T3_4 = "t3_4";
  static T3_5 = "t3_5";
  static T3_6 = "t3_6";
  static T4_1 = "t4_1";
  static T4_2 = "t4_2";
  static T4_3 = "t4_3";
  static T4_4 = "t4_4";
  static T4_5 = "t4_5";
  static T4_6 = "t4_6";
  static T4_7 = "t4_7";
  static T4_8 = "t4_8";
  static T4_9 = "t4_9";
  static T4_10 = "t4_10";
  static T4_11 = "t4_11";
  static T5_1 = "t5_1";
  static T5_2 = "t5_2";
  static T5_3 = "t5_3";
  static T6_1 = "t6_1";
  static T6_2 = "t6_2";
  static T6_3 = "t6_3";
  static T6_5 = "t6_5";
  static T6_6 = "t6_6";
  static T6_7 = "t6_7";
  static T7_1 = "t7_1";
  static T7_2 = "t7_2";
  static T7_4 = "t7_4";
  static T7_5 = "t7_5";
  static T7_6 = "t7_6";
  static T9_1 = "t9_1";
  static T9_2 = "t9_2";
  static T9_4 = "t9_4";
  static T9_5 = "t9_5";
  static T9_6 = "t9_6";
  static T9_7 = "t9_7";
  static T11_1 = "t11_1";
  static T11_2 = "t11_2";
  static LIST = {};
  static TUTORIAL_1 = new TutorialConf("t1", [
    new TutorialStepConf(TutorialConf.T1_1, TutorialStep1_1, "01_battle1_hello"),
    new TutorialStepConf(TutorialConf.T1_2, TutorialStep1_2, "02_battle1_buildMinePoint"),
    new TutorialStepConf(TutorialConf.T1_3, TutorialStep1_3, "03_battle1_buildMine"),
    new TutorialStepConf(TutorialConf.T1_4, TutorialStep1_4, "04_battle1_buildBarracksPoint"),
    new TutorialStepConf(TutorialConf.T1_5, TutorialStep1_5, "05_battle1_buildBarracks"),
    new TutorialStepConf(TutorialConf.T1_6, TutorialStep1_6, "06_battle1_waitBarracks"),
    new TutorialStepConf(TutorialConf.T1_7, TutorialStep1_7, "07_battle1_buildWay"),
    new TutorialStepConf(TutorialConf.T1_8, TutorialStep1_8, "08_battle1_waitUnits"),
    new TutorialStepConf(TutorialConf.T1_9, TutorialStep1_9, "09_battle1_buildWay"),
  ]);
  static TUTORIAL_2 = new TutorialConf("t2", [
    new TutorialStepConf(TutorialConf.T2_1, TutorialStep2_1, "10_goToMenu"),
    new TutorialStepConf(TutorialConf.T2_2, TutorialStep2_2, "11_chestFocus"),
    new TutorialStepConf(TutorialConf.T2_3, TutorialStep2_3, "12_chestOpen"),
    new TutorialStepConf(TutorialConf.T2_4, TutorialStep2_4, "13_chestOpening"),
    new TutorialStepConf(TutorialConf.T2_5, TutorialStep2_5, "14_chestOpened"),
  ]);
  static TUTORIAL_3 = new TutorialConf("t3", [
    new TutorialStepConf(TutorialConf.T3_1, TutorialStep3_1, "15_deckFocus"),
    new TutorialStepConf(TutorialConf.T3_2, TutorialStep3_2, "16_cardFocus"),
    new TutorialStepConf(TutorialConf.T3_4, TutorialStep3_4, "18_cardUpgradeFocus"),
    new TutorialStepConf(TutorialConf.T3_5, TutorialStep3_5, "19_goToMenu"),
    new TutorialStepConf(TutorialConf.T3_6, TutorialStep3_6, "20_goToGame"),
  ]);
  static TUTORIAL_4 = new TutorialConf("t4", [
    new TutorialStepConf(TutorialConf.T4_1, TutorialStep4_1, "21_battle2_enter"),
    new TutorialStepConf(TutorialConf.T4_2, TutorialStep4_2, "22_battle2_buildMinePoint"),
    new TutorialStepConf(TutorialConf.T4_3, TutorialStep4_3, "23_battle2_buildMine"),
    new TutorialStepConf(TutorialConf.T4_4, TutorialStep4_4, "24_battle2_buildBarracksPoint"),
    new TutorialStepConf(TutorialConf.T4_5, TutorialStep4_5, "25_battle2_buildBarracks"),
    new TutorialStepConf(TutorialConf.T4_6, TutorialStep4_6, "26_battle2_waitBarracks"),
    new TutorialStepConf(TutorialConf.T4_7, TutorialStep4_7, "27_battle2_buildWay"),
    new TutorialStepConf(TutorialConf.T4_8, TutorialStep4_8, "28_battle2_buildTowerPoint"),
    new TutorialStepConf(TutorialConf.T4_9, TutorialStep4_9, "29_battle2_buildTower"),
    new TutorialStepConf(TutorialConf.T4_10, TutorialStep4_10, "30_battle2_goodLuck"),
    new TutorialStepConf(TutorialConf.T4_11, TutorialStep4_11, "31_battle2_buildWay"),
  ]);
  static TUTORIAL_5 = new TutorialConf("t5", [
    new TutorialStepConf(TutorialConf.T5_1, TutorialStep5_1, "32_chestFocus"),
    new TutorialStepConf(TutorialConf.T5_2, TutorialStep5_2, "33_chestOpen"),
    new TutorialStepConf(TutorialConf.T5_3, TutorialStep5_3, "34_chestWaiting"),
  ]);
  static TUTORIAL_6 = new TutorialConf("t6", [
    new TutorialStepConf(TutorialConf.T6_1, TutorialStep6_1, "35_message"),
    new TutorialStepConf(TutorialConf.T6_2, TutorialStep6_2, "36_deckFocus"),
    new TutorialStepConf(TutorialConf.T6_3, TutorialStep6_3, "37_cardFocus"),
    new TutorialStepConf(TutorialConf.T6_5, TutorialStep6_5, "39_cardUpgrade"),
    new TutorialStepConf(TutorialConf.T6_6, TutorialStep6_6, "40_goToMenu"),
    new TutorialStepConf(TutorialConf.T6_7, TutorialStep6_7, "41_goToGame"),
  ]);
  static TUTORIAL_7 = new TutorialConf("t7", [
    new TutorialStepConf(TutorialConf.T7_1, TutorialStep7_1, "42_deckFocus"),
    new TutorialStepConf(TutorialConf.T7_2, TutorialStep7_2, "43_cardFocus"),
    new TutorialStepConf(TutorialConf.T7_4, TutorialStep7_4, "45_cardUpgrade"),
    new TutorialStepConf(TutorialConf.T7_5, TutorialStep7_5, "46_goToMenu"),
    new TutorialStepConf(TutorialConf.T7_6, TutorialStep7_6, "47_goToGame"),
  ]);
  static TUTORIAL_8 = new TutorialConf("t8", []);
  static TUTORIAL_9 = new TutorialConf("t9", [
    new TutorialStepConf(TutorialConf.T9_1, TutorialStep9_1, "48_message"),
    new TutorialStepConf(TutorialConf.T9_2, TutorialStep9_2, "49_deckFocus"),
    new TutorialStepConf(TutorialConf.T9_4, TutorialStep9_4, "51_cardInfo"),
    new TutorialStepConf(TutorialConf.T9_5, TutorialStep9_5, "52_cardUpgrade"),
    new TutorialStepConf(TutorialConf.T9_6, TutorialStep9_6, "53_goToMenu"),
  ]);
  static TUTORIAL_10 = new TutorialConf("t10", []);
  static TUTORIAL_11 = new TutorialConf("t11", [
    new TutorialStepConf(TutorialConf.T11_1, TutorialStep11_1, "54_tutorialDone"),
    new TutorialStepConf(TutorialConf.T11_2, TutorialStep11_2, "55_showCampaign"),
  ]);
}
