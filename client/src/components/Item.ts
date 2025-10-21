import Phaser from 'phaser';

export class Item {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public itemType: 'health' | 'energy';
  public value: number;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, x: number, y: number, type: 'health' | 'energy' = 'health') {
    this.scene = scene;
    this.itemType = type;
    
    // Set item properties based on type
    if (type === 'health') {
      this.value = 5; // Restore 5 HP
      this.sprite = scene.physics.add.sprite(x, y, 'bullet');
      this.sprite.setTint(0xFF0000); // Red for health
      this.sprite.setScale(2);
    } else {
      this.value = 10; // Restore 10 energy
      this.sprite = scene.physics.add.sprite(x, y, 'bullet');
      this.sprite.setTint(0x00FF00); // Green for energy
      this.sprite.setScale(2);
    }
    
    this.sprite.setData('itemRef', this);
    this.sprite.setData('itemType', type);
    
    // Add floating animation
    scene.tweens.add({
      targets: this.sprite,
      y: y - 10,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  collect() {
    // Create particle effect
    const particles = this.scene.add.particles(this.sprite.x, this.sprite.y, 'bullet', {
      tint: this.itemType === 'health' ? 0xFF0000 : 0x00FF00,
      speed: { min: -100, max: 100 },
      scale: { start: 1, end: 0 },
      lifespan: 500,
      quantity: 10
    });
    
    this.scene.time.delayedCall(500, () => {
      particles.destroy();
    });
    
    this.destroy();
  }

  destroy() {
    this.sprite.destroy();
  }
}
