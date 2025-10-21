import Phaser from 'phaser';

export class Enemy {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public health: number;
  public maxHealth: number;
  private scene: Phaser.Scene;
  private type: string;
  private moveDirection: number = 1;
  private shootTimer: number = 0;
  private shootCooldown: number = 2000; // 2 seconds
  private speed: number = 50;
  private detectionRange: number = 200;

  constructor(scene: Phaser.Scene, x: number, y: number, type: string) {
    this.scene = scene;
    this.type = type;
    
    // Set properties based on enemy type
    switch (type) {
      case 'basic':
        this.health = 3;
        this.maxHealth = 3;
        this.speed = 50;
        break;
      case 'fast':
        this.health = 2;
        this.maxHealth = 2;
        this.speed = 100;
        this.shootCooldown = 1500;
        break;
      case 'heavy':
        this.health = 5;
        this.maxHealth = 5;
        this.speed = 25;
        this.shootCooldown = 3000;
        break;
      default:
        this.health = 3;
        this.maxHealth = 3;
    }

    // Create sprite
    this.sprite = scene.physics.add.sprite(x, y, 'enemy');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setBounce(0.2);
    this.sprite.setTint(0xFF4444); // Red color for enemies
    this.sprite.setScale(1.5);
    
    // Store reference to this enemy on the sprite
    this.sprite.setData('enemyRef', this);
  }

  update(time: number, playerX: number, playerY: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    
    // Basic AI movement
    const distanceToPlayer = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, playerX, playerY);
    
    if (distanceToPlayer < this.detectionRange) {
      // Move towards player
      if (this.sprite.x < playerX) {
        this.sprite.setVelocityX(this.speed);
        this.sprite.setFlipX(false);
      } else {
        this.sprite.setVelocityX(-this.speed);
        this.sprite.setFlipX(true);
      }
      
      // Shoot at player
      if (time > this.shootTimer) {
        this.shoot(playerX, playerY, bulletGroup);
        this.shootTimer = time + this.shootCooldown;
      }
    } else {
      // Patrol behavior
      this.sprite.setVelocityX(this.speed * this.moveDirection);
      
      // Change direction if hitting walls or edges
      if (body.touching.left || body.touching.right) {
        this.moveDirection *= -1;
        this.sprite.setFlipX(this.moveDirection < 0);
      }
    }

    // Simple edge detection - turn around at platform edges
    // (Note: This is a simplified version without raycast)
    const atEdge = (body.touching.down && (body.blocked.left || body.blocked.right));
    if (atEdge) {
      this.moveDirection *= -1;
      this.sprite.setFlipX(this.moveDirection < 0);
    }
  }

  private shoot(targetX: number, targetY: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    const bullet = bulletGroup.get();
    if (bullet) {
      bullet.setActive(true);
      bullet.setVisible(true);
      bullet.setPosition(this.sprite.x, this.sprite.y - 5);
      bullet.setTint(0xFF0000); // Red bullets for enemies
      
      // Calculate direction to player
      const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, targetX, targetY);
      const bulletSpeed = 150;
      
      bullet.setVelocityX(Math.cos(angle) * bulletSpeed);
      bullet.setVelocityY(Math.sin(angle) * bulletSpeed);
      
      console.log(`Enemy shot at player from ${Math.round(this.sprite.x)}, ${Math.round(this.sprite.y)}`);
    }
  }

  takeDamage(damage: number) {
    this.health -= damage;
    
    // Flash red when taking damage
    this.sprite.setTint(0xFFAAAA);
    this.scene.time.delayedCall(200, () => {
      this.sprite.setTint(0xFF4444);
    });
    
    console.log(`Enemy took ${damage} damage, health: ${this.health}/${this.maxHealth}`);
  }

  destroy() {
    this.sprite.destroy();
  }
}
