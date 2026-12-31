/** Stores rotatable stone states and reports a solution exactly once. */
export class StoneAlignmentPuzzle {
  constructor(stones, onSolved) {
    this.stones = stones.map((stone) => ({
      ...stone,
      state: Number.isInteger(stone.state) ? ((stone.state % 4) + 4) % 4 : 0,
    }));
    this.onSolved = onSolved;
    // Restored completed puzzles are already solved; loading must not replay
    // their completion callback or duplicate chapter progression.
    this.solved = this.stones.length > 0
      && this.stones.every((stone) => stone.state === stone.target);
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
