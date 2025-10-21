export const GameConfig = {
  // Game dimensions
  width: 800,
  height: 600,
  
  // World settings
  worldWidth: 1200,
  worldHeight: 600,
  gravity: 800,
  
  // Player settings
  player: {
    speed: 200,
    jumpPower: 400,
    maxHealth: 28,
    maxJumps: 1,
    invulnerabilityTime: 2000
  },
  
  // Weapon settings
  weapons: {
    chargeTime: 60, // frames to fully charge
    defaultSpeed: 200,
    defaultDamage: 1
  },
  
  // Enemy settings
  enemy: {
    detectionRange: 200,
    basicHealth: 3,
    basicSpeed: 50,
    shootCooldown: 2000
  },
  
  // Boss settings
  boss: {
    maxHealth: 50,
    speed: 75,
    attackCooldown: 3000,
    attackPatterns: ['rapid_fire', 'spread_shot', 'charge_attack', 'laser_beam']
  },
  
  // Audio settings
  audio: {
    musicVolume: 0.3,
    sfxVolume: 0.5
  },
  
  // UI settings
  ui: {
    healthBarWidth: 200,
    healthBarHeight: 20,
    bossHealthBarWidth: 300,
    bossHealthBarHeight: 25,
    fontSize: '16px',
    backgroundColor: '#000000',
    textColor: '#FFFFFF'
  },
  
  // Control settings
  controls: {
    moveLeft: ['LEFT', 'A'],
    moveRight: ['RIGHT', 'D'],
    jump: ['UP', 'W', 'SPACE'],
    shoot: ['X'],
    switchWeapon: ['C']
  },
  
  // Visual effects
  effects: {
    screenShakeDuration: 100,
    screenShakeIntensity: 0.01,
    flashDuration: 200,
    invulnerabilityFlashSpeed: 0.02
  }
};

export type GameConfigType = typeof GameConfig;
