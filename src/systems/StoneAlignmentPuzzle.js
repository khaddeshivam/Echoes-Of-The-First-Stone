/** Stores rotatable stone states and reports a solution exactly once. */
export class StoneAlignmentPuzzle {
  constructor(stones, onSolved) {
    this.stones = stones.map((stone) => ({ ...stone, state: 0 }));
    this.onSolved = onSolved;
    this.solved = false;
  }

  rotate(stoneId) {
    if (this.solved) return null;
    const stone = this.stones.find((item) => item.id === stoneId);
    if (!stone) return null;
    stone.state = (stone.state + 1) % 4;
    if (this.stones.every((item) => item.state === item.target)) {
      this.solved = true;
      this.onSolved?.();
    }
    return stone;
  }
}
