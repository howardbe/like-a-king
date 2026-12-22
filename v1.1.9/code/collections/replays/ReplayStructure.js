export class ReplayStructure {
  constructor(data) {
    this.gid = data.gid;
    this.data = data;
  }
  setStory(story) {
    this.story = story;
  }
}
