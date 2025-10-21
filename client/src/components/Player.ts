import Phaser from 'phaser';
import { Weapon } from './Weapon';

export class Player {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public health: number = 28;
  public maxHealth: number = 28;
  public isInvulnerable: boolean = false;
  public chargeLevel: number = 0;
  private isCharging: boolean = false;
  private chargeStartTime: number = 0;
  private scene: Phaser.Scene;
  private jumpCount: number = 0;
  private maxJumps: number = 1;
  private speed: number = 200;
  private jumpPower: number = 400;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    
    // Create sprite
    this.sprite = scene.physics.add.sprite(x, y, 'player');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setTint(0x0099FF); // Blue color for Mega Man style
    this.sprite.setScale(2); // Make player larger
    
    // Set bounce
    this.sprite.setBounce(0);
    this.sprite.setDrag(500, 0);
  }

  update(cursors: Phaser.Types.Input.Keyboard.CursorKeys, keys: any) {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    
    // Reset jump count when on ground
    if (body.touching.down) {
      this.jumpCount = 0;
    }

    // Horizontal movement
    if (cursors.left.isDown) {
      this.sprite.setVelocityX(-this.speed);
      this.sprite.setFlipX(true);
    } else if (cursors.right.isDown) {
      this.sprite.setVelocityX(this.speed);
      this.sprite.setFlipX(false);
    } else {
      this.sprite.setVelocityX(0);
    }

    // Jumping
    if (Phaser.Input.Keyboard.JustDown(keys.jump) && this.jumpCount < this.maxJumps) {
      this.sprite.setVelocityY(-this.jumpPower);
      this.jumpCount++;
    }

    // Charge shot system
    if (keys.shoot.isDown) {
      if (!this.isCharging) {
        this.isCharging = true;
        this.chargeStartTime = this.scene.time.now;
      }
      this.chargeLevel = Math.min(60, this.scene.time.now - this.chargeStartTime);
    } else {
      if (this.isCharging) {
        this.isCharging = false;
        this.chargeLevel = 0;
      }
    }

    // Update invulnerability
    if (this.isInvulnerable) {
      // Flash effect
      this.sprite.setAlpha(Math.sin(this.scene.time.now * 0.02) * 0.5 + 0.5);
    } else {
      this.sprite.setAlpha(1);
    }

    console.log(`Player position: ${Math.round(this.sprite.x)}, ${Math.round(this.sprite.y)}, Health: ${this.health}`);
  }

  shoot(bulletGroup: Phaser.Physics.Arcade.Group, weapon: Weapon) {
    const bullet = bulletGroup.get();
    if (bullet) {
      const direction = this.sprite.flipX ? -1 : 1;
      const offsetX = direction > 0 ? 20 : -20;
      
      bullet.setActive(true);
      bullet.setVisible(true);
      bullet.setPosition(this.sprite.x + offsetX, this.sprite.y - 5);
      
      // Determine bullet properties based on charge level
      let bulletSpeed = weapon.speed;
      let bulletDamage = weapon.damage;
      let bulletTint = weapon.color;
      
      if (this.chargeLevel >= 60) {
        // Fully charged shot
        bulletSpeed *= 1.5;
        bulletDamage *= 2;
        bullet.setScale(2);
        bulletTint = 0xFFFF00; // Yellow for charged shot
      } else if (this.chargeLevel >= 30) {
        // Half charged shot
        bulletSpeed *= 1.2;
        bulletDamage *= 1.5;
        bullet.setScale(1.5);
        bulletTint = 0xFFAA00; // Orange for half charged
      } else {
        bullet.setScale(1);
      }
      
      bullet.setTint(bulletTint);
      bullet.setVelocityX(bulletSpeed * direction);
      bullet.setVelocityY(0);
      
      // Store damage value on bullet
      bullet.setData('damage', bulletDamage);
      
      console.log(`Shot fired: charge=${this.chargeLevel}, damage=${bulletDamage}, speed=${bulletSpeed}`);
    }
  }

  takeDamage(damage: number) {
    if (!this.isInvulnerable) {
      this.health -= damage;
      this.isInvulnerable = true;
      
      // Remove invulnerability after 2 seconds
      this.scene.time.delayedCall(2000, () => {
        this.isInvulnerable = false;
      });
      
      console.log(`Player took ${damage} damage, health: ${this.health}`);
    }
  }

  destroy() {
    this.sprite.destroy();
  }
}
