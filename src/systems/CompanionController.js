/**
 * Horizontal companion-follow behaviour with an explicit behaviour snapshot
 * for Mica's independent animation controller.
 */
export class CompanionController {
  constructor(companion, player, { followDistance = 82, speed = 180, jumpSpeed = 470 } = {}) {
    this.companion = companion;
    this.player = player;
    this.followDistance = followDistance;
    this.speed = speed;
    this.jumpSpeed = jumpSpeed;
    this.enabled = true;
    this.interest = null;
    this.state = 'waiting';
    this.direction = 1;
  }

  showInterest(x, { duration = 1800, stopDistance = 20 } = {}) {
    this.interest = { x, until: Date.now() + duration, stopDistance };
    this.state = 'exploring';
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) this.companion?.setVelocityX(0);
  }

  update(isBlocked = false) {
    const body = this.companion?.body;
    if (!this.companion?.active || !body?.enable) return this.getSnapshot();

    if (!this.enabled || isBlocked) {
      this.companion.setVelocityX(0);
      this.state = 'waiting';
      return this.getSnapshot();
    }

    if (this.interest && Date.now() < this.interest.until && Math.abs(this.player.x - this.interest.x) < 240) {
      const interestDistance = this.interest.x - this.companion.x;
      if (Math.abs(interestDistance) > this.interest.stopDistance) {
        const interestDirection = Math.sign(interestDistance);
        this.direction = interestDirection || this.direction;
        this.companion.setVelocityX(interestDirection * Math.min(this.speed, 115));
        this.companion.setFlipX(interestDirection < 0);
        this.state = 'exploring';
        return this.getSnapshot();
      }
      this.companion.setVelocityX(0);
      this.state = 'observing';
      return this.getSnapshot();
    }

    this.interest = null;
    const distance = this.player.x - this.companion.x;
    if (Math.abs(distance) <= this.followDistance) {
      this.companion.setVelocityX(0);
      this.state = 'waiting';
      return this.getSnapshot();
    }

    const direction = Math.sign(distance);
    this.direction = direction || this.direction;
    this.companion.setVelocityX(direction * this.speed);
    this.companion.setFlipX(direction < 0);
    this.state = Math.abs(distance) > this.followDistance * 2.2 ? 'rejoining' : 'following';

    // Jump only while grounded and when a height difference or obstacle needs it.
    const playerIsHigher = this.player.y < this.companion.y - 26;
    const blockedAhead = (direction > 0 && body.blocked.right) || (direction < 0 && body.blocked.left);
    if (body.blocked.down && (playerIsHigher || blockedAhead)) {
      this.companion.setVelocityY(-this.jumpSpeed);
    }

    return this.getSnapshot();
  }

  getSnapshot() {
    const body = this.companion?.body;
    const velocityX = body?.velocity?.x ?? 0;
    const velocityY = body?.velocity?.y ?? 0;
    const grounded = Boolean(body && (body.blocked.down || body.touching.down));
    return {
      state: this.state,
      direction: this.direction,
      velocityX,
      velocityY,
      grounded,
      moving: Math.abs(velocityX) > 16,
    };
  }

  destroy() {
    this.interest = null;
    this.companion = null;
    this.player = null;
  }
}
