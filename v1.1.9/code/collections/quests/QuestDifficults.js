export class QuestDifficults {
  constructor(id, icon) {
    this.id = id;
    this.icon = icon;
    QuestDifficults.list[id] = this;
  }
  static getById(dif) {
    return this.list[dif];
  }
  static list = {};
  static Q1 = new QuestDifficults(1, "mapQuestBox1.png");
  static Q2 = new QuestDifficults(2, "mapQuestBox2.png");
  static Q3 = new QuestDifficults(3, "mapQuestBox3.png");
  static Q4 = new QuestDifficults(4, "mapQuestBox4.png");
}
