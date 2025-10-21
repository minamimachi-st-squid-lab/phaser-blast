import Phaser from 'phaser';
import { useGame } from '../lib/stores/useGame';

export class StageSelectScene extends Phaser.Scene {
  private selectedStage: number = 0;
  private stageButtons: Phaser.GameObjects.Rectangle[] = [];
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'StageSelectScene' });
  }

  create() {
    const gameState = useGame.getState();
    
    // Title
    this.titleText = this.add.text(400, 80, 'STAGE SELECT', {
      fontSize: '32px',
      color: '#FFFF00',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Instructions
    this.instructionText = this.add.text(400, 140, 'Use Arrow Keys to select, ENTER to start', {
      fontSize: '16px',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    // Stage information
    const stageInfo = [
      { name: 'FIRE STAGE', boss: 'Fire Boss', weapon: 'Fire Storm', weakness: 'Ice Beam', color: 0xFF4500 },
      { name: 'ICE STAGE', boss: 'Ice Boss', weapon: 'Ice Beam', weakness: 'Thunder Bolt', color: 0x87CEEB },
      { name: 'THUNDER STAGE', boss: 'Thunder Boss', weapon: 'Thunder Bolt', weakness: 'Fire Storm', color: 0xFFFF00 }
    ];

    // Create stage selection boxes
    stageInfo.forEach((stage, index) => {
      const x = 200 + (index * 200);
      const y = 300;

      // Stage box
      const box = this.add.rectangle(x, y, 150, 200, stage.color, 0.3);
      box.setStrokeStyle(3, stage.color);
      this.stageButtons.push(box);

      // Stage name
      this.add.text(x, y - 70, stage.name, {
        fontSize: '14px',
        color: '#FFFFFF',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      // Boss name
      this.add.text(x, y - 20, stage.boss, {
        fontSize: '12px',
        color: '#FFFFFF'
      }).setOrigin(0.5);

      // Weakness
      this.add.text(x, y + 10, `Weak to:`, {
        fontSize: '10px',
        color: '#AAAAAA'
      }).setOrigin(0.5);

      this.add.text(x, y + 28, stage.weakness, {
        fontSize: '11px',
        color: '#FF8800'
      }).setOrigin(0.5);

      // Weapon reward
      this.add.text(x, y + 48, `Reward:`, {
        fontSize: '10px',
        color: '#AAAAAA'
      }).setOrigin(0.5);

      this.add.text(x, y + 66, stage.weapon, {
        fontSize: '12px',
        color: '#00FF00'
      }).setOrigin(0.5);

      // Check if weapon is already unlocked
      if (gameState.unlockedWeapons.includes(stage.weapon)) {
        this.add.text(x, y + 88, '✓ CLEARED', {
          fontSize: '12px',
          color: '#00FF00',
          fontStyle: 'bold'
        }).setOrigin(0.5);
      }
    });

    // Highlight first stage
    this.updateSelection();

    // Setup keyboard input
    const cursors = this.input.keyboard!.createCursorKeys();
    const enterKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Handle left/right arrow keys
    cursors.left?.on('down', () => {
      this.selectedStage = (this.selectedStage - 1 + 3) % 3;
      this.updateSelection();
    });

    cursors.right?.on('down', () => {
      this.selectedStage = (this.selectedStage + 1) % 3;
      this.updateSelection();
    });

    // Handle enter key to start stage
    enterKey.on('down', () => {
      useGame.getState().setStage(this.selectedStage);
      this.scene.start('GameScene');
    });
  }

  private updateSelection() {
    // Reset all boxes
    this.stageButtons.forEach((box, index) => {
      if (index === this.selectedStage) {
        box.setStrokeStyle(5, 0xFFFFFF);
        box.setAlpha(1);
      } else {
        const colors = [0xFF4500, 0x87CEEB, 0xFFFF00];
        box.setStrokeStyle(3, colors[index]);
        box.setAlpha(0.3);
      }
    });
  }
}
