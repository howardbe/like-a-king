export class CardAttackType {
  constructor(value) {
    this.value = value;
    CardAttackType.map[value] = this;
  }
  equals(other) {
    return this.value == other.value;
  }
  static getByType(emo) {
    return CardAttackType.map[emo];
  }
  static map = [];
  static MELEE = new CardAttackType("melee");
  static RANGE = new CardAttackType("range");
}
