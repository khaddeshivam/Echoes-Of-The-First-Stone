/** Lightweight horizontal companion-follow behaviour for physics sprites. */
export class CompanionController {
  constructor(companion, player, { followDistance = 82, speed = 180, jumpSpeed = 470 } = {}) {
    this.companion = companion;
    this.player = player;
    this.followDistance = followDistance;
    this.speed = speed;
    this.jumpSpeed = jumpSpeed;
    this.enabled = true;
  }

  update(isBlocked = false) {
    if (!this.enabled || isBlocked || !this.companion?.body?.enable) {
      this.companion?.setVelocityX(0);
      return;
    }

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
