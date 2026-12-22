export class TimerEvent extends Event {
  constructor(e, t) {
    super(e, t);
  }
  static TICK = "tick";
}
