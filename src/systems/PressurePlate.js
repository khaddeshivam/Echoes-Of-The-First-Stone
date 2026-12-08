/** A reusable proximity-driven pressure plate for simple environmental doors. */
export class PressurePlate {
  constructor({ x, y, radius, staysActivated = true, onActivate }) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.staysActivated = staysActivated;
    this.onActivate = onActivate;
    this.active = false;
  }

  update(player) {
    if (this.active && this.staysActivated) return false;
    const pressed = Math.hypot(player.x - this.x, player.y - this.y) <= this.radius;
    if (pressed && !this.active) {
      this.active = true;
      this.onActivate?.();
      return true;
    }
    if (!this.staysActivated) this.active = pressed;
    return false;
  }
}
