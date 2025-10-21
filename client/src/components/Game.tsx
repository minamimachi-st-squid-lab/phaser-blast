import Phaser from 'phaser';
import { GameConfig } from '../lib/GameConfig';
import { Player } from './Player';
import { Enemy } from './Enemy';
import { Boss } from './Boss';
import { Weapon } from './Weapon';
import { useGame } from '../lib/stores/useGame';
import { StageSelectScene } from './StageSelect';
import { Item } from './Item';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies!: Phaser.Physics.Arcade.Group;
  private boss!: Boss;
  private playerBullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private items!: Phaser.Physics.Arcade.Group;
  private weapons!: Weapon[];
  private currentWeapon: number = 0;
  private ui!: {
    healthBar: Phaser.GameObjects.Graphics;
    bossHealthBar: Phaser.GameObjects.Graphics;
    weaponText: Phaser.GameObjects.Text;
    chargeBar: Phaser.GameObjects.Graphics;
    energyBar: Phaser.GameObjects.Graphics;
    scoreText: Phaser.GameObjects.Text;
  };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    shoot: Phaser.Input.Keyboard.Key;
    jump: Phaser.Input.Keyboard.Key;
    switchWeapon: Phaser.Input.Keyboard.Key;
  };
  private backgroundMusic!: Phaser.Sound.BaseSound;
  private hitSound!: Phaser.Sound.BaseSound;
  private successSound!: Phaser.Sound.BaseSound;
  private gamePhase: 'stage' | 'boss' = 'stage';
  private bossSpawned: boolean = false;
  private gameStore: any;

  constructor() {
    super({ key: 'GameScene' });
    this.gameStore = useGame.getState();
  }

  preload() {
    // Create simple colored rectangles for sprites since we don't have sprite assets
    this.load.image('player', 'data:image/png;base64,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');
    this.load.image('enemy', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAACklEQVR4AewaftIAAACdSURBVH3BMQqDQRBG4ffPjsQiEBsLwcJCG1tbwdZa8QpewCt4AW/gNbyCl7C1sLCwsLCwsBBYWFhYKFhYWCgYfJsNzuY//JvBH6y1fvrZ7j+B1lpfg7+z1vq6/bvWWl+Dv7PW+rr9u9ZaX4O/s9b6uv271lpfg7+z1vq6/bvWWl+Dv7PW+vr9u9ZaX4O/s9b6+v271lpfg7+z1vr6/bvWWl+DvwE7DQVJkx/rBwAAAABJRU5ErkJggg==');
    this.load.image('boss', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAACklEQVR4AewaftIAAACdSURBVH3BMQqDQRBG4ffPjsQiEBsLwcJCG1tbwdZa8QpewCt4AW/gNbyCl7C1sLCwsLCwsBBYWFhYKFhYWCgYfJsNzuY//JvBH6y1fvrZ7j+B1lpfg7+z1vq6/bvWWl+Dv7PW+rr9u9ZaX4O/s9b6uv271lpfg7+z1vq6/bvWWl+Dv7PW+vr9u9ZaX4O/s9b6+v271lpfg7+z1vr6/bvWWl+DvwE7DQVJkx/rBwAAAABJRU5ErkJggg==');
    this.load.image('bullet', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAACklEQVR4AewaftIAAABBSURBVBXBwQkAIAxDwf+M7iI7yEqyg+wgO8hKsoPs4Nsb1xeXJwkhJISQEEJCCAkhJISQEEJCCAkhJISQEEJCCAkhJA==');
    this.load.image('platform', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAACCAYAAABllJ3tAAAACklEQVR4AewaftIAAAApSURBVH3BQQEAAACAkP6v7ggKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AdUDAABOUx8zAAAAABJRU5ErkJggg==');
    
    // Load audio files
    this.load.audio('bgMusic', '/sounds/electric-rush.mp3');
    this.load.audio('hitSound', '/sounds/hit.mp3');
    this.load.audio('successSound', '/sounds/success.mp3');
  }

  create() {
    // Initialize audio
    this.backgroundMusic = this.sound.add('bgMusic', { loop: true, volume: 0.3 });
    this.hitSound = this.sound.add('hitSound', { volume: 0.5 });
    this.successSound = this.sound.add('successSound', { volume: 0.7 });
    
    // Start background music
    this.backgroundMusic.play();

    // Set stage-specific background color
    const gameState = useGame.getState();
    const stageColors = [0x2c3e50, 0x1a1a2e, 0x0f2027]; // Different colors for each stage
    this.cameras.main.setBackgroundColor(stageColors[gameState.currentStage % stageColors.length]);

    // Create world bounds
    this.physics.world.setBounds(0, 0, 1200, 600);

    // Create platforms
    this.platforms = this.physics.add.staticGroup();
    
    // Ground platform
    for (let x = 0; x < 1200; x += 64) {
      this.platforms.create(x, 580, 'platform').setScale(8, 20).refreshBody();
    }
    
    // Floating platforms
    this.platforms.create(200, 450, 'platform').setScale(6, 4).refreshBody();
    this.platforms.create(400, 350, 'platform').setScale(6, 4).refreshBody();
    this.platforms.create(600, 250, 'platform').setScale(6, 4).refreshBody();
    this.platforms.create(800, 350, 'platform').setScale(6, 4).refreshBody();
    this.platforms.create(1000, 450, 'platform').setScale(6, 4).refreshBody();

    // Initialize bullet groups
    this.playerBullets = this.physics.add.group({
      defaultKey: 'bullet',
      maxSize: 20
    });

    this.enemyBullets = this.physics.add.group({
      defaultKey: 'bullet',
      maxSize: 50
    });

    // Initialize items group
    this.items = this.physics.add.group();

    // Create player
    this.player = new Player(this, 100, 500);

    // Initialize weapons
    this.weapons = [
      new Weapon('Mega Buster', 0x00FFFF, 200, 1, false, 0),
      new Weapon('Fire Storm', 0xFF4500, 150, 2, true, 2),
      new Weapon('Ice Beam', 0x87CEEB, 180, 1.5, true, 1),
      new Weapon('Thunder Bolt', 0xFFFF00, 250, 0.8, true, 1)
    ];

    // Create enemies
    this.enemies = this.physics.add.group();
    this.spawnEnemies();

    // Spawn items
    this.spawnItems();

    // Setup input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = {
      shoot: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      jump: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      switchWeapon: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.C)
    };

    // Setup camera
    this.cameras.main.setBounds(0, 0, 1200, 600);
    this.cameras.main.startFollow(this.player.sprite);

    // Create UI
    this.createUI();

    // Setup collisions
    this.setupCollisions();

    console.log('Game initialized successfully');
  }

  private spawnEnemies() {

    
    // Spawn basic enemies throughout the stage
    const enemyPositions = [
      { x: 300, y: 400 },
      { x: 500, y: 300 },
      { x: 700, y: 200 },
      { x: 900, y: 300 },
    ];

    enemyPositions.forEach(pos => {
      const enemy = new Enemy(this, pos.x, pos.y, 'basic');
      this.enemies.add(enemy.sprite);
    });
  }

  private spawnItems() {
    // Spawn health and energy items
    const healthItem = new Item(this, 400, 330);
    const energyItem = new Item(this, 800, 330, 'energy');
    const healthItem2 = new Item(this, 600, 230);
    
    this.items.add(healthItem.sprite);
    this.items.add(energyItem.sprite);
    this.items.add(healthItem2.sprite);
  }

  private createUI() {
    // Player health bar and UI
    this.ui = {
      healthBar: this.add.graphics(),
      bossHealthBar: this.add.graphics(),
      weaponText: this.add.text(20, 50, `Weapon: ${this.weapons[this.currentWeapon].name}`, {
        fontSize: '14px',
        color: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 8, y: 4 }
      }),
      chargeBar: this.add.graphics(),
      energyBar: this.add.graphics(),
      scoreText: this.add.text(600, 20, 'Score: 0', {
        fontSize: '14px',
        color: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 8, y: 4 }
      })
    };

    // Make UI fixed to camera
    this.ui.healthBar.setScrollFactor(0);
    this.ui.bossHealthBar.setScrollFactor(0);
    this.ui.weaponText.setScrollFactor(0);
    this.ui.chargeBar.setScrollFactor(0);
    this.ui.energyBar.setScrollFactor(0);
    this.ui.scoreText.setScrollFactor(0);

    this.updateHealthBar();
    this.updateEnergyBar();
  }

  private updateHealthBar() {
    this.ui.healthBar.clear();
    
    // Player health background
    this.ui.healthBar.fillStyle(0x000000);
    this.ui.healthBar.fillRect(20, 20, 200, 20);
    
    // Player health
    const healthPercent = this.player.health / this.player.maxHealth;
    this.ui.healthBar.fillStyle(0x00FF00);
    this.ui.healthBar.fillRect(22, 22, 196 * healthPercent, 16);
    
    // Health text
    this.add.text(230, 20, `HP: ${this.player.health}/${this.player.maxHealth}`, {
      fontSize: '16px',
      color: '#FFFFFF',
      backgroundColor: '#000000',
      padding: { x: 5, y: 2 }
    }).setScrollFactor(0);
  }

  private updateBossHealthBar() {
    if (!this.boss) return;

    this.ui.bossHealthBar.clear();
    
    // Boss health background
    this.ui.bossHealthBar.fillStyle(0x000000);
    this.ui.bossHealthBar.fillRect(300, 20, 300, 25);
    
    // Boss health
    const healthPercent = this.boss.health / this.boss.maxHealth;
    this.ui.bossHealthBar.fillStyle(0xFF0000);
    this.ui.bossHealthBar.fillRect(302, 22, 296 * healthPercent, 21);
    
    // Boss name
    if (!this.ui.bossHealthBar.getData('bossText')) {
      const bossText = this.add.text(610, 20, 'BOSS', {
        fontSize: '16px',
        color: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 5, y: 5 }
      }).setScrollFactor(0);
      this.ui.bossHealthBar.setData('bossText', bossText);
    }
  }

  private updateChargeBar() {
    this.ui.chargeBar.clear();
    
    if (this.player.chargeLevel > 0) {
      // Charge bar background
      this.ui.chargeBar.fillStyle(0x000000);
      this.ui.chargeBar.fillRect(20, 95, 100, 10);
      
      // Charge level
      const chargeColor = this.player.chargeLevel >= 60 ? 0xFFFF00 : 0x00FFFF;
      this.ui.chargeBar.fillStyle(chargeColor);
      this.ui.chargeBar.fillRect(22, 97, (96 * this.player.chargeLevel / 60), 6);
    }
  }

  private updateEnergyBar() {
    this.ui.energyBar.clear();
    
    const currentWeapon = this.weapons[this.currentWeapon];
    const gameState = useGame.getState();
    const energy = gameState.weaponEnergy[currentWeapon.name] || 0;
    const maxEnergy = currentWeapon.name === 'Mega Buster' ? 999 : 28;
    
    // Only show energy bar for special weapons
    if (currentWeapon.name !== 'Mega Buster') {
      // Energy bar background
      this.ui.energyBar.fillStyle(0x000000);
      this.ui.energyBar.fillRect(20, 72, 120, 15);
      
      // Energy level
      const energyPercent = energy / maxEnergy;
      const energyColor = energyPercent > 0.5 ? 0x00FF00 : (energyPercent > 0.25 ? 0xFFFF00 : 0xFF0000);
      this.ui.energyBar.fillStyle(energyColor);
      this.ui.energyBar.fillRect(22, 74, 116 * energyPercent, 11);
      
      // Energy text
      this.add.text(145, 72, `${Math.floor(energy)}`, {
        fontSize: '12px',
        color: '#FFFFFF',
        backgroundColor: '#000000',
        padding: { x: 3, y: 2 }
      }).setScrollFactor(0);
    }
  }

  private setupCollisions() {
    // Player collisions
    this.physics.add.collider(this.player.sprite, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    
    // Player bullets vs enemies
    this.physics.add.overlap(this.playerBullets, this.enemies, (bullet, enemy) => {
      this.handleBulletHitEnemy(bullet as Phaser.Physics.Arcade.Sprite, enemy as Phaser.Physics.Arcade.Sprite);
    });

    // Enemy bullets vs player
    this.physics.add.overlap(this.enemyBullets, this.player.sprite, (player, bullet) => {
      this.handleBulletHitPlayer(bullet as Phaser.Physics.Arcade.Sprite);
    });

    // Player vs enemies (damage)
    this.physics.add.overlap(this.player.sprite, this.enemies, (player, enemy) => {
      this.handlePlayerEnemyCollision();
    });

    // Player vs items (collect)
    this.physics.add.overlap(this.player.sprite, this.items, (player, itemSprite) => {
      this.handleItemCollect(itemSprite as Phaser.Physics.Arcade.Sprite);
    });

    // Bullets vs platforms
    this.physics.add.collider(this.playerBullets, this.platforms, (bullet) => {
      (bullet as Phaser.Physics.Arcade.Sprite).destroy();
    });
    
    this.physics.add.collider(this.enemyBullets, this.platforms, (bullet) => {
      (bullet as Phaser.Physics.Arcade.Sprite).destroy();
    });
  }

  private handleBulletHitEnemy(bullet: Phaser.Physics.Arcade.Sprite, enemySprite: Phaser.Physics.Arcade.Sprite) {
    const enemy = enemySprite.getData('enemyRef') as Enemy;
    if (enemy) {
      const weapon = this.weapons[this.currentWeapon];
      enemy.takeDamage(weapon.damage);
      this.hitSound.play();
      
      if (enemy.health <= 0) {
        const enemyX = enemy.sprite.x;
        const enemyY = enemy.sprite.y;
        
        enemy.destroy();
        this.enemies.remove(enemySprite);
        
        // Add score for defeating enemy
        useGame.getState().addScore(100);
        
        // Chance to drop item (30%)
        if (Math.random() < 0.3) {
          const itemType = Math.random() < 0.5 ? 'health' : 'energy';
          const droppedItem = new Item(this, enemyX, enemyY, itemType);
          this.items.add(droppedItem.sprite);
        }
        
        // Check if all enemies are defeated and spawn boss
        if (this.enemies.children.size === 0 && !this.bossSpawned) {
          this.spawnBoss();
        }
      }
    }
    bullet.destroy();
  }

  private handleBulletHitPlayer(bullet: Phaser.Physics.Arcade.Sprite) {
    this.player.takeDamage(1);
    this.hitSound.play();
    this.updateHealthBar();
    bullet.destroy();
    
    if (this.player.health <= 0) {
      this.gameOver();
    }
  }

  private handlePlayerEnemyCollision() {
    if (!this.player.isInvulnerable) {
      this.player.takeDamage(1);
      this.hitSound.play();
      this.updateHealthBar();
      
      if (this.player.health <= 0) {
        this.gameOver();
      }
    }
  }

  private handleItemCollect(itemSprite: Phaser.Physics.Arcade.Sprite) {
    const item = itemSprite.getData('itemRef') as Item;
    const itemType = itemSprite.getData('itemType');
    
    if (item) {
      this.successSound.play();
      
      if (itemType === 'health') {
        // Restore health
        this.player.health = Math.min(this.player.maxHealth, this.player.health + item.value);
        this.updateHealthBar();
        console.log(`Collected health item! HP: ${this.player.health}`);
      } else if (itemType === 'energy') {
        // Restore energy for ALL special weapons (except Mega Buster)
        this.weapons.forEach(weapon => {
          if (weapon.name !== 'Mega Buster') {
            useGame.getState().restoreWeaponEnergy(weapon.name, item.value);
          }
        });
        this.updateEnergyBar();
        console.log(`Collected energy item! All weapon energy restored.`);
      }
      
      // Remove item
      item.collect();
      this.items.remove(itemSprite);
    }
  }

  private spawnBoss() {
    this.bossSpawned = true;
    this.gamePhase = 'boss';
    
    // Determine boss type based on current stage
    const gameState = useGame.getState();
    const bossTypes = ['fire', 'ice', 'thunder'];
    const bossType = bossTypes[gameState.currentStage % bossTypes.length];
    
    this.boss = new Boss(this, 1000, 400, bossType);
    
    // Boss vs player bullets
    this.physics.add.overlap(this.playerBullets, this.boss.sprite, (bullet, boss) => {
      this.handleBulletHitBoss(bullet as Phaser.Physics.Arcade.Sprite);
    });

    // Boss bullets vs player
    this.physics.add.overlap(this.enemyBullets, this.player.sprite, (player, bullet) => {
      this.handleBulletHitPlayer(bullet as Phaser.Physics.Arcade.Sprite);
    });

    // Boss vs platforms
    this.physics.add.collider(this.boss.sprite, this.platforms);
    
    console.log(`${bossType} Boss spawned!`);
  }

  private handleBulletHitBoss(bullet: Phaser.Physics.Arcade.Sprite) {
    if (this.boss) {
      const weapon = this.weapons[this.currentWeapon];
      this.boss.takeDamage(weapon.damage, weapon.name);
      this.hitSound.play();
      this.updateBossHealthBar();
      
      if (this.boss.health <= 0) {
        this.defeatBoss();
      }
    }
    bullet.destroy();
  }

  private defeatBoss() {
    this.successSound.play();
    
    // Weapon cycle: Fire → Fire Storm, Ice → Ice Beam, Thunder → Thunder Bolt
    // Weakness cycle: Fire weak to Ice, Ice weak to Thunder, Thunder weak to Fire
    // This creates a strategic loop where beating one boss helps with the next
    const bossToWeaponMap: { [key: string]: string } = {
      'fire': 'Fire Storm',      // Fire boss rewards Fire (which beats Thunder)
      'ice': 'Ice Beam',         // Ice boss rewards Ice (which beats Fire)
      'thunder': 'Thunder Bolt'  // Thunder boss rewards Thunder (which beats Ice)
    };
    
    const weaponName = bossToWeaponMap[this.boss.bossType] || 'Mega Buster';
    const weaponToUnlock = this.weapons.find(w => w.name === weaponName);
    
    if (weaponToUnlock) {
      useGame.getState().unlockWeapon(weaponToUnlock.name);
      console.log(`Weapon unlocked: ${weaponToUnlock.name}`);
    }
    
    // Add score for boss defeat
    useGame.getState().addScore(1000);
    
    // Show victory message
    const victoryText = this.add.text(400, 300, `BOSS DEFEATED!\n${weaponToUnlock?.name || 'WEAPON'} ACQUIRED!\n\nReturning to Stage Select...`, {
      fontSize: '20px',
      color: '#FFFF00',
      backgroundColor: '#000000',
      padding: { x: 20, y: 10 },
      align: 'center'
    }).setScrollFactor(0);
    
    // Clean up boss
    this.boss.destroy();
    
    // Return to stage select after delay
    this.time.delayedCall(3000, () => {
      this.scene.start('StageSelectScene');
    });
  }

  private gameOver() {
    const gameOverText = this.add.text(400, 300, 'GAME OVER\nPress R to return to Stage Select', {
      fontSize: '20px',
      color: '#FF0000',
      backgroundColor: '#000000',
      padding: { x: 20, y: 10 },
      align: 'center'
    }).setScrollFactor(0);

    this.input.keyboard!.addKey('R').on('down', () => {
      this.scene.start('StageSelectScene');
    });
  }

  update(time: number, delta: number) {
    // Update player
    this.player.update(this.cursors, this.keys);
    
    // Update enemies
    this.enemies.children.entries.forEach(enemySprite => {
      const enemy = (enemySprite as Phaser.Physics.Arcade.Sprite).getData('enemyRef') as Enemy;
      if (enemy) {
        enemy.update(time, this.player.sprite.x, this.player.sprite.y, this.enemyBullets);
      }
    });

    // Update boss
    if (this.boss) {
      this.boss.update(time, this.player.sprite.x, this.player.sprite.y, this.enemyBullets);
      this.updateBossHealthBar();
    }

    // Handle shooting
    if (Phaser.Input.Keyboard.JustDown(this.keys.shoot)) {
      const currentWeapon = this.weapons[this.currentWeapon];
      
      // Check if weapon has enough energy
      if (useGame.getState().useWeaponEnergy(currentWeapon.name, currentWeapon.energyCost)) {
        this.player.shoot(this.playerBullets, currentWeapon);
        this.updateEnergyBar();
      } else {
        console.log('Not enough energy! Switch to Mega Buster or find energy items.');
      }
    }

    // Handle weapon switching
    if (Phaser.Input.Keyboard.JustDown(this.keys.switchWeapon)) {
      const gameState = useGame.getState();
      let nextWeapon = (this.currentWeapon + 1) % this.weapons.length;
      let attempts = 0;
      
      // Find next unlocked weapon
      while (!gameState.unlockedWeapons.includes(this.weapons[nextWeapon].name) && attempts < this.weapons.length) {
        nextWeapon = (nextWeapon + 1) % this.weapons.length;
        attempts++;
      }
      
      if (gameState.unlockedWeapons.includes(this.weapons[nextWeapon].name)) {
        this.currentWeapon = nextWeapon;
        this.ui.weaponText.setText(`Weapon: ${this.weapons[this.currentWeapon].name}`);
        this.updateEnergyBar();
        console.log(`Switched to: ${this.weapons[this.currentWeapon].name}`);
      }
    }

    // Update charge bar and score
    this.updateChargeBar();
    this.ui.scoreText.setText(`Score: ${useGame.getState().score}`);

    // Clean up bullets that are out of bounds
    this.playerBullets.children.entries.forEach(bullet => {
      const b = bullet as Phaser.Physics.Arcade.Sprite;
      if (b.x < -50 || b.x > 1250 || b.y < -50 || b.y > 650) {
        b.destroy();
      }
    });

    this.enemyBullets.children.entries.forEach(bullet => {
      const b = bullet as Phaser.Physics.Arcade.Sprite;
      if (b.x < -50 || b.x > 1250 || b.y < -50 || b.y > 650) {
        b.destroy();
      }
    });
  }
}

export class Game {
  private game: Phaser.Game;

  constructor(parent: HTMLElement) {
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: parent,
      backgroundColor: '#000000',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 800, x: 0 },
          debug: false
        }
      },
      scene: [StageSelectScene, GameScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 800,
        height: 600
      }
    });
  }

  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}
