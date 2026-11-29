// Tide management for Tidepool Forge

export class Tide {
  constructor(period = 60) {
    this.period = period; // seconds for a full tide cycle (low -> high -> low)
    this.time = 0;
    this.baseY = 500; // ground shoreline reference Y
    this.lowOffset = 20; // water level above base at low tide
    this.highOffset = 180; // water level above base at high tide
  }

  update(dt) {
    this.time = (this.time + dt) % this.period;
  }

  getPhase() {
    // 0 to 1 over period
    return (this.time % this.period) / this.period;
  }

  getWaterHeight() {
    // Sine wave cycle: low (offset low) to high (offset high)
    const phase = this.getPhase();
    // 0 at low tide, 1 at high tide peak at phase = 0.5
    const factor = (1 - Math.cos(phase * Math.PI * 2)) / 2;
    return this.baseY - (this.lowOffset + (this.highOffset - this.lowOffset) * factor);
  }

  isHighTide() {
    const phase = this.getPhase();
    return phase >= 0.3 && phase <= 0.7;
  }
  
  reset() {
    this.time = 0;
  }
}
