/** Lightweight horizontal companion-follow behaviour for physics sprites. */
export class CompanionController {
  constructor(companion, player, { followDistance = 82, speed = 180, jumpSpeed = 470 } = {}) {
    this.companion = companion;
    this.player = player;
    this.followDistance = followDistance;
    this.speed = speed;
    this.jumpSpeed = jumpSpeed;
    this.enabled = true;
    this.interest = null;
  }

  showInterest(x, { duration = 1800, stopDistance = 20 } = {}) {
    this.interest = { x, until: Date.now() + duration, stopDistance };
  }

  update(isBlocked = false) {
    if (!this.enabled || isBlocked || !this.companion?.body?.enable) {
      this.companion?.setVelocityX(0);
      return;
    }

    if (this.interest && Date.now() < this.interest.until && Math.abs(this.player.x - this.interest.x) < 240) {
      const interestDistance = this.interest.x - this.companion.x;
      if (Math.abs(interestDistance) > this.interest.stopDistance) {
        const interestDirection = Math.sign(interestDistance);
        this.companion.setVelocityX(interestDirection * Math.min(this.speed, 115));
        this.companion.setFlipX(interestDirection < 0);
        return;
      }
      this.companion.setVelocityX(0);
      return;
    }
    this.interest = null;
    const distance = this.player.x - this.companion.x;
    if (Math.abs(distance) <= this.followDistance) {
      this.companion.setVelocityX(0);
      return;
    }

    const direction = Math.sign(distance);
    this.companion.setVelocityX(direction * this.speed);
    this.companion.setFlipX(direction < 0);

    // Keep the companion with Kern across the low cliffs/platforms used by scenes.
    // A jump is only requested while grounded and meaningfully behind, avoiding
    // repeated mid-air velocity resets or idle hopping.
    const body = this.companion.body;
    const playerIsHigher = this.player.y < this.companion.y - 26;
    const blockedAhead = (direction > 0 && body.blocked.right) || (direction < 0 && body.blocked.left);
    if (body.blocked.down && (playerIsHigher || blockedAhead)) {
      this.companion.setVelocityY(-this.jumpSpeed);
    }
  }
}
