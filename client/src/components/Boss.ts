import Phaser from 'phaser';

export class Boss {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public health: number = 50;
  public maxHealth: number = 50;
  public bossType: string;
  public weakWeapon: string;
  private scene: Phaser.Scene;
  private attackTimer: number = 0;
  private currentAttack: number = 0;
  private attackCooldown: number = 3000;
  private moveDirection: number = 1;
  private speed: number = 75;
  private isAttacking: boolean = false;
  private attackPatterns: string[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number, type: string = 'fire') {
    this.scene = scene;
    this.bossType = type;
    
    // Set boss properties based on type
    // Weakness cycle: Fire weak to Ice, Ice weak to Thunder, Thunder weak to Fire
    switch (type) {
      case 'fire':
        this.health = 50;
        this.maxHealth = 50;
        this.weakWeapon = 'Ice Beam';      // Fire boss weak to Ice
        this.sprite = scene.physics.add.sprite(x, y, 'boss');
        this.sprite.setTint(0xFF4500); // Orange-red for fire
        this.attackPatterns = ['rapid_fire', 'spread_shot', 'charge_attack'];
        break;
      case 'ice':
        this.health = 60;
        this.maxHealth = 60;
        this.weakWeapon = 'Thunder Bolt';   // Ice boss weak to Thunder
        this.sprite = scene.physics.add.sprite(x, y, 'boss');
        this.sprite.setTint(0x87CEEB); // Light blue for ice
        this.attackPatterns = ['spread_shot', 'laser_beam', 'charge_attack'];
        break;
      case 'thunder':
        this.health = 55;
        this.maxHealth = 55;
        this.weakWeapon = 'Fire Storm';     // Thunder boss weak to Fire
        this.sprite = scene.physics.add.sprite(x, y, 'boss');
        this.sprite.setTint(0xFFFF00); // Yellow for thunder
        this.attackPatterns = ['rapid_fire', 'laser_beam', 'charge_attack'];
        break;
      default:
        this.health = 50;
        this.maxHealth = 50;
        this.weakWeapon = 'Mega Buster';
        this.sprite = scene.physics.add.sprite(x, y, 'boss');
        this.sprite.setTint(0xFF8800);
        this.attackPatterns = ['rapid_fire', 'spread_shot'];
    }
    
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setBounce(0.1);
    this.sprite.setScale(3);
    
    // Store reference to this boss on the sprite
    this.sprite.setData('bossRef', this);
    
    console.log(`${type} Boss created with health: ${this.health}, weak to: ${this.weakWeapon}`);
  }

  update(time: number, playerX: number, playerY: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    // Boss movement pattern
    if (!this.isAttacking) {
      this.sprite.setVelocityX(this.speed * this.moveDirection);
      
      // Change direction at world bounds
      if (this.sprite.x <= 100 || this.sprite.x >= 1100) {
        this.moveDirection *= -1;
      }
    }

    // Attack patterns
    if (time > this.attackTimer && !this.isAttacking) {
      this.executeAttack(playerX, playerY, bulletGroup);
      this.attackTimer = time + this.attackCooldown;
      this.currentAttack = (this.currentAttack + 1) % this.attackPatterns.length;
    }

    // Health-based behavior changes
    if (this.health < this.maxHealth * 0.5) {
      this.speed = 100; // Faster when below 50% health
      this.attackCooldown = 2000; // Attack more frequently
    }
    
    if (this.health < this.maxHealth * 0.25) {
      this.attackCooldown = 1500; // Even more aggressive when below 25% health
    }
  }

  private executeAttack(playerX: number, playerY: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    const attackType = this.attackPatterns[this.currentAttack];
    this.isAttacking = true;
    
    console.log(`Boss executing attack: ${attackType}`);
    
    switch (attackType) {
      case 'rapid_fire':
        this.rapidFire(playerX, playerY, bulletGroup);
        break;
      case 'spread_shot':
        this.spreadShot(bulletGroup);
        break;
      case 'charge_attack':
        this.chargeAttack(playerX, playerY);
        break;
      case 'laser_beam':
        this.laserBeam(playerX, playerY, bulletGroup);
        break;
    }

    // End attack after duration
    this.scene.time.delayedCall(1500, () => {
      this.isAttacking = false;
    });
  }

  private rapidFire(playerX: number, playerY: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    let shotCount = 0;
    const maxShots = 5;
    
    const fireInterval = this.scene.time.addEvent({
      delay: 200,
      callback: () => {
        this.shootAtPlayer(playerX, playerY, bulletGroup, 200);
        shotCount++;
        
        if (shotCount >= maxShots) {
          fireInterval.destroy();
        }
      },
      repeat: maxShots - 1
    });
  }

  private spreadShot(bulletGroup: Phaser.Physics.Arcade.Group) {
    const angles = [-45, -22.5, 0, 22.5, 45];
    
    angles.forEach(angle => {
      const bullet = bulletGroup.get();
      if (bullet) {
        bullet.setActive(true);
        bullet.setVisible(true);
        bullet.setPosition(this.sprite.x, this.sprite.y);
        bullet.setTint(0xFF8800); // Orange boss bullets
        bullet.setScale(1.5);
        
        const radians = Phaser.Math.DegToRad(angle);
        const speed = 180;
        
        bullet.setVelocityX(Math.cos(radians) * speed);
        bullet.setVelocityY(Math.sin(radians) * speed);
      }
    });
  }

  private chargeAttack(playerX: number, playerY: number) {
    // Flash to indicate charge
    this.sprite.setTint(0xFFFFAA);
    
    this.scene.time.delayedCall(500, () => {
      // Charge towards player
      const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, playerX, playerY);
      const chargeSpeed = 300;
      
      this.sprite.setVelocityX(Math.cos(angle) * chargeSpeed);
      this.sprite.setVelocityY(Math.sin(angle) * chargeSpeed);
      
      // Reset color and velocity after charge
      this.scene.time.delayedCall(800, () => {
        this.sprite.setTint(0xFF8800);
        this.sprite.setVelocityY(0);
      });
    });
  }

  private laserBeam(playerX: number, playerY: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    // Create multiple bullets in a line towards the player
    const startX = this.sprite.x;
    const startY = this.sprite.y;
    const distance = Phaser.Math.Distance.Between(startX, startY, playerX, playerY);
    const steps = Math.floor(distance / 20); // Bullet every 20 pixels
    
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = Phaser.Math.Linear(startX, playerX, t);
      const y = Phaser.Math.Linear(startY, playerY, t);
      
      this.scene.time.delayedCall(i * 50, () => {
        const bullet = bulletGroup.get();
        if (bullet) {
          bullet.setActive(true);
          bullet.setVisible(true);
          bullet.setPosition(x, y);
          bullet.setTint(0xFFFF00); // Yellow laser
          bullet.setScale(0.5);
          bullet.setVelocityX(0);
          bullet.setVelocityY(0);
          
          // Destroy laser segment after short time
          this.scene.time.delayedCall(500, () => {
            bullet.destroy();
          });
        }
      });
    }
  }

  private shootAtPlayer(playerX: number, playerY: number, bulletGroup: Phaser.Physics.Arcade.Group, speed: number = 180) {
    const bullet = bulletGroup.get();
    if (bullet) {
      bullet.setActive(true);
      bullet.setVisible(true);
      bullet.setPosition(this.sprite.x, this.sprite.y);
      bullet.setTint(0xFF4444); // Red boss bullets
      bullet.setScale(1.2);
      
      const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, playerX, playerY);
      
      bullet.setVelocityX(Math.cos(angle) * speed);
      bullet.setVelocityY(Math.sin(angle) * speed);
    }
  }

  takeDamage(damage: number, weaponName?: string) {
    let finalDamage = damage;
    
    // Check for weakness bonus
    if (weaponName && weaponName === this.weakWeapon) {
      finalDamage = damage * 2;
      console.log(`WEAKNESS! ${weaponName} deals double damage!`);
    }
    
    this.health -= finalDamage;
    
    // Flash white when taking damage
    this.sprite.setTint(0xFFFFFF);
    const originalTint = this.bossType === 'fire' ? 0xFF4500 : 
                        this.bossType === 'ice' ? 0x87CEEB : 
                        this.bossType === 'thunder' ? 0xFFFF00 : 0xFF8800;
    this.scene.time.delayedCall(150, () => {
      this.sprite.setTint(originalTint);
    });
    
    // Screen shake effect on boss damage
    this.scene.cameras.main.shake(100, 0.01);
    
    console.log(`Boss took ${finalDamage} damage, health: ${this.health}/${this.maxHealth}`);
  }

  destroy() {
    this.sprite.destroy();
  }
}
