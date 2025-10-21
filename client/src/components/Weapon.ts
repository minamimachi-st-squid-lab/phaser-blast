export class Weapon {
  public name: string;
  public color: number;
  public speed: number;
  public damage: number;
  public special: boolean;
  public energyCost: number;

  constructor(name: string, color: number, speed: number, damage: number, special: boolean = false, energyCost: number = 1) {
    this.name = name;
    this.color = color;
    this.speed = speed;
    this.damage = damage;
    this.special = special;
    this.energyCost = energyCost;
  }

  // Static method to create default weapons
  static getDefaultWeapons(): Weapon[] {
    return [
      new Weapon('Mega Buster', 0x00FFFF, 200, 1, false, 0),
      new Weapon('Fire Storm', 0xFF4500, 150, 2, true, 2),
      new Weapon('Ice Beam', 0x87CEEB, 180, 1.5, true, 1),
      new Weapon('Thunder Bolt', 0xFFFF00, 250, 0.8, true, 1),
      new Weapon('Wind Cutter', 0x90EE90, 220, 1.2, true, 1)
    ];
  }

  // Method to get weapon description
  getDescription(): string {
    return `${this.name}: DMG ${this.damage}, SPD ${this.speed}`;
  }

  // Method to check if weapon is unlocked based on game progress
  isUnlocked(bossesDefeated: number): boolean {
    if (this.name === 'Mega Buster') return true; // Default weapon always unlocked
    
    // Each special weapon unlocks after defeating a certain number of bosses
    const unlockThresholds: { [key: string]: number } = {
      'Fire Storm': 1,
      'Ice Beam': 2,
      'Thunder Bolt': 3,
      'Wind Cutter': 4
    };
    
    return bossesDefeated >= (unlockThresholds[this.name] || 999);
  }
}
