import Phaser from 'phaser';
import { mascots } from '../../data/mascots';
import type { MascotId } from '../../types';

export default class UIScene extends Phaser.Scene {
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Graphics[] = [];
  
  private overlay!: Phaser.GameObjects.Rectangle;
  private centerText!: Phaser.GameObjects.Text;
  private subText!: Phaser.GameObjects.Text;
  private restartBtn!: Phaser.GameObjects.Text;

  private abilityBg!: Phaser.GameObjects.Graphics;
  private abilityBar!: Phaser.GameObjects.Graphics;
  private abilityText!: Phaser.GameObjects.Text;
  private attackBg!: Phaser.GameObjects.Graphics;
  private attackBar!: Phaser.GameObjects.Graphics;
  private attackText!: Phaser.GameObjects.Text;
  private bossBg!: Phaser.GameObjects.Graphics;
  private bossBar!: Phaser.GameObjects.Graphics;
  private bossText!: Phaser.GameObjects.Text;
  private comboDisplay!: Phaser.GameObjects.Text;
  private pupIcons: Phaser.GameObjects.Image[] = [];
  
  private mascotId!: MascotId;
  private mascotColor!: string;
  private mascotAbilityName!: string;

  private mayhemWarningText!: Phaser.GameObjects.Text;
  private isMayhem: boolean = false;

  constructor() {
    super('UIScene');
  }

  init(data: { mascot: MascotId }) {
    this.mascotId = data.mascot;
    const mascotData = mascots.find(m => m.id === this.mascotId)!;
    this.mascotColor = mascotData.color;
    this.mascotAbilityName = mascotData.ability.split('-')[0].trim().toUpperCase();
    this.isMayhem = false;
  }

  create() {
    const { width, height } = this.scale;
    
    // HUD - Top
    this.scoreText = this.add.text(20, 20, 'SCORE: 0', { fontFamily: 'JetBrains Mono', fontSize: '24px', color: '#00f0ff' });
    this.timerText = this.add.text(width / 2, 20, '60.00', { fontFamily: 'Orbitron', fontSize: '32px', color: '#ffffff' }).setOrigin(0.5, 0);

    this.bossText = this.add.text(width / 2, 60, 'BOSS', { fontFamily: 'Orbitron', fontSize: '16px', color: '#ff0055' }).setOrigin(0.5).setVisible(false);
    this.bossBg = this.add.graphics().setVisible(false);
    this.bossBar = this.add.graphics().setVisible(false);
    this.comboDisplay = this.add.text(width - 20, 60, '', { fontFamily: 'JetBrains Mono', fontSize: '20px', color: '#fbbf24', fontStyle: 'bold' }).setOrigin(1, 0);

    this.comboText = this.add.text(width - 20, 20, 'COMBO x1', { fontFamily: 'JetBrains Mono', fontSize: '24px', color: '#ff2a85' }).setOrigin(1, 0);
    
    // Hearts
    for (let i = 0; i < 3; i++) {
      const g = this.add.graphics();
      g.fillStyle(0xef4444, 1);
      g.fillRect(20 + i * 30, 60, 20, 20);
      this.hearts.push(g);
    }

    // HUD - Bottom (Ability)
    const mascotData = mascots.find(m => m.id === this.mascotId)!;
    this.add.text(width / 2, height - 70, mascotData.name, { fontFamily: 'Orbitron', fontSize: '18px', color: this.mascotColor }).setOrigin(0.5);
    
    this.abilityText = this.add.text(width / 2, height - 60, `${this.mascotAbilityName} [SPACE]`, { fontFamily: 'JetBrains Mono', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5);
    this.abilityBg = this.add.graphics();
    this.abilityBg.fillStyle(0x1e293b, 0.8);
    this.abilityBg.fillRect(width / 2 - 125, height - 45, 250, 10);
    this.abilityBar = this.add.graphics();

    this.attackText = this.add.text(width / 2, height - 25, `POWER BLAST [E]`, { fontFamily: 'JetBrains Mono', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5);
    this.attackBg = this.add.graphics();
    this.attackBg.fillStyle(0x1e293b, 0.8);
    this.attackBg.fillRect(width / 2 - 125, height - 10, 250, 10);
    this.attackBar = this.add.graphics();

    const abilityZone = this.add.zone(width - 150, height - 180, 300, 100).setInteractive();
    const attackZone = this.add.zone(width - 150, height - 80, 300, 100).setInteractive();
    
    if (this.sys.game.device.input.touch) {
        this.add.circle(120, height - 120, 60, 0xffffff, 0.05).setDepth(100);
        this.add.circle(120, height - 120, 30, 0xffffff, 0.1).setDepth(100);
        
        this.add.circle(width - 80, height - 160, 40, Phaser.Display.Color.HexStringToColor(this.mascotColor).color, 0.2).setDepth(100);
        this.add.text(width - 80, height - 160, 'SPEC', { fontFamily: 'JetBrains Mono', fontSize: '12px' }).setOrigin(0.5).setDepth(101);
        
        this.add.circle(width - 160, height - 80, 40, 0xffffff, 0.2).setDepth(100);
        this.add.text(width - 160, height - 80, 'ATK', { fontFamily: 'JetBrains Mono', fontSize: '12px' }).setOrigin(0.5).setDepth(101);
        
        // Touch events for mobile buttons directly
        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
             const specDist = Phaser.Math.Distance.Between(pointer.x, pointer.y, width - 80, height - 160);
             if (specDist <= 40) this.events.emit('activate-ability');
             const atkDist = Phaser.Math.Distance.Between(pointer.x, pointer.y, width - 160, height - 80);
             if (atkDist <= 40) this.events.emit('activate-attack');
        });
    }

    abilityZone.on('pointerdown', () => this.events.emit('activate-ability'));
    abilityZone.on('pointerover', () => this.abilityBg.setAlpha(1));
    abilityZone.on('pointerout', () => this.abilityBg.setAlpha(0.8));

    attackZone.on('pointerdown', () => this.events.emit('activate-attack'));
    attackZone.on('pointerover', () => this.attackBg.setAlpha(1));
    attackZone.on('pointerout', () => this.attackBg.setAlpha(0.8));

    // Overlays
    this.overlay = this.add.rectangle(0, 0, width, height, 0x04050c, 0.8).setOrigin(0).setVisible(false);
    this.centerText = this.add.text(width / 2, height / 2 - 50, '', { fontFamily: 'Orbitron', fontSize: '64px', color: '#ffffff' }).setOrigin(0.5).setVisible(false);
    this.subText = this.add.text(width / 2, height / 2 + 20, '', { fontFamily: 'JetBrains Mono', fontSize: '20px', color: '#cbd5e1' }).setOrigin(0.5).setVisible(false);
    
    this.restartBtn = this.add.text(width / 2, height / 2 + 150, '> RESTART <', { fontFamily: 'Orbitron', fontSize: '24px', color: '#00f0ff' })
      .setOrigin(0.5)
      .setVisible(false)
      .setInteractive()
      .on('pointerover', () => this.restartBtn.setColor('#ffffff'))
      .on('pointerout', () => this.restartBtn.setColor('#00f0ff'))
      .on('pointerdown', () => this.handleRestart());

    this.mayhemWarningText = this.add.text(width / 2, height / 2, '', {
      fontFamily: 'Orbitron',
      fontSize: '72px',
      color: '#ff0055',
      fontStyle: 'italic',
      stroke: '#000000',
      strokeThickness: 8
    }).setOrigin(0.5).setAlpha(0).setDepth(200);

    // Listen to MainScene
    const mainScene = this.scene.get('MainScene');
    mainScene.events.on('hud-update', this.updateHUD, this);
    mainScene.events.on('state-change', this.handleStateChange, this);
    mainScene.events.on('floating-text', this.showFloatingText, this);
    mainScene.events.on('mayhem-activated', this.showMayhemWarning, this);
    mainScene.events.on('countdown-tick', this.showCountdownTick, this);

    this.input.keyboard?.on('keydown-P', () => this.togglePause());
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
  }

  private updateHUD(data: { score: number, time: number, combo: number, health: number, cooldown: number, activeTime: number, attackCooldown: number, bossHealth?: number, bossMax?: number, activePowerUps?: {[key:string]:number}, comboCount?: number }) {
    this.scoreText.setText(`SCORE: ${Math.floor(data.score)}`);
    this.timerText.setText(Math.max(0, data.time).toFixed(2));

    // Boss Health
    if (data.bossHealth !== undefined && data.bossHealth > 0 && data.bossMax) {
        this.bossText.setVisible(true);
        this.bossBg.setVisible(true).clear().fillStyle(0x1e293b, 0.8).fillRect(this.scale.width / 2 - 150, 80, 300, 15);
        this.bossBar.setVisible(true).clear().fillStyle(0xff0055, 1).fillRect(this.scale.width / 2 - 150, 80, 300 * (data.bossHealth / data.bossMax), 15);
    } else {
        if (this.bossText) this.bossText.setVisible(false);
        if (this.bossBg) this.bossBg.setVisible(false);
        if (this.bossBar) this.bossBar.setVisible(false);
    }

    // Combo Count
    if (data.comboCount !== undefined && data.comboCount > 1) {
        this.comboDisplay.setText(`KILL CHAIN: ${data.comboCount}`);
    } else {
        if (this.comboDisplay) this.comboDisplay.setText('');
    }

    // Power Ups
    this.pupIcons.forEach(p => p.destroy());
    this.pupIcons = [];
    if (data.activePowerUps) {
        let px = 20;
        let py = 100;
        for (const [key, val] of Object.entries(data.activePowerUps)) {
            if (val > 0) {
                const img = this.add.image(px + 15, py + 15, `powerup-${key}`).setScale(1);
                this.pupIcons.push(img);
                px += 40;
            }
        }
    }

    this.comboText.setText(`COMBO x${data.combo}`);
    
    if (this.isMayhem) {
      this.timerText.setColor('#ff0055');
    }
    
    this.hearts.forEach((h, i) => h.setAlpha(i < data.health ? 1 : 0.2));

    const { width, height } = this.scale;
    const maxCooldown = 8000;
    const maxActive = this.mascotId === 'flame' ? 0 : (this.mascotId === 'bot' || this.mascotId === 'star' ? 4000 : 3000);

    this.abilityBar.clear();
    
    if (data.activeTime > 0) {
       const pct = data.activeTime / maxActive;
       this.abilityBar.fillStyle(Phaser.Display.Color.HexStringToColor(this.mascotColor).color, 1);
       this.abilityBar.fillRect(width / 2 - 125, height - 45, 250 * pct, 10);
       this.abilityText.setText(`${this.mascotAbilityName} [ACTIVE]`);
       this.abilityText.setColor(this.mascotColor);
    } else if (data.cooldown > 0) {
       const pct = 1 - (data.cooldown / maxCooldown);
       this.abilityBar.fillStyle(0x64748b, 1);
       this.abilityBar.fillRect(width / 2 - 125, height - 45, 250 * pct, 10);
       this.abilityText.setText(`${this.mascotAbilityName} [COOLDOWN]`);
       this.abilityText.setColor('#64748b');
    } else {
       this.abilityBar.fillStyle(Phaser.Display.Color.HexStringToColor(this.mascotColor).color, 1);
       this.abilityBar.fillRect(width / 2 - 125, height - 45, 250, 10);
       this.abilityText.setText(`${this.mascotAbilityName} [READY - SPACE]`);
       this.abilityText.setColor('#ffffff');
    }

    this.attackBar.clear();
    if (data.attackCooldown > 0) {
       const pct = 1 - (data.attackCooldown / 5000);
       this.attackBar.fillStyle(0x64748b, 1);
       this.attackBar.fillRect(width / 2 - 125, height - 10, 250 * pct, 10);
       this.attackText.setText(`POWER BLAST [COOLDOWN]`);
       this.attackText.setColor('#64748b');
    } else {
       this.attackBar.fillStyle(0xffffff, 1);
       this.attackBar.fillRect(width / 2 - 125, height - 10, 250, 10);
       this.attackText.setText(`POWER BLAST [READY - E]`);
       this.attackText.setColor('#ffffff');
    }
  }

  private handleStateChange(state: string, data?: { score: number, maxCombo: number }) {
    if (state === 'PLAYING') {
      this.overlay.setVisible(false);
      this.centerText.setVisible(false);
      this.subText.setVisible(false);
      this.restartBtn.setVisible(false);
    } else if (state === 'PAUSED') {
      this.showMenu('PAUSED', 'Press P to resume');
    } else if (state === 'GAMEOVER') {
      const title = this.isMayhem ? 'MAYHEM CLAIMED YOU' : 'SYSTEM FAILURE';
      const sub = `FINAL SCORE: ${data?.score || 0}  //  MAX COMBO: x${data?.maxCombo || 1}`;
      this.showMenu(title, sub, true);
      this.centerText.setColor('#ef4444');
    } else if (state === 'VICTORY') {
      const title = 'MAYHEM CONQUERED';
      const sub = `SURVIVOR! \nFINAL SCORE: ${data?.score || 0}  //  MAX COMBO: x${data?.maxCombo || 1}`;
      this.showMenu(title, sub, true);
      this.centerText.setColor('#10b981');
    }
  }

  private showMenu(title: string, sub: string, showRestart: boolean = false) {
    this.overlay.setVisible(true);
    this.centerText.setText(title).setVisible(true).setColor('#ffffff');
    this.subText.setText(sub).setVisible(true);
    this.restartBtn.setVisible(showRestart);
  }

  private togglePause() {
    const mainScene = this.scene.get('MainScene') as any;
    if (mainScene.gameState === 'PLAYING') {
      mainScene.gameState = 'PAUSED';
      this.scene.pause('MainScene');
      this.handleStateChange('PAUSED');
    } else if (mainScene.gameState === 'PAUSED') {
      mainScene.gameState = 'PLAYING';
      this.scene.resume('MainScene');
      this.handleStateChange('PLAYING');
    }
  }

  private handleRestart() {
    const mainScene = this.scene.get('MainScene') as any;
    mainScene.scene.restart({ mascot: mainScene.mascotId });
  }

  private showFloatingText(data: { x: number, y: number, text: string, color: string }) {
    const mainScene = this.scene.get('MainScene');
    const cam = mainScene.cameras.main;
    const screenX = (data.x - cam.worldView.x) * cam.zoom;
    const screenY = (data.y - cam.worldView.y) * cam.zoom;

    const t = this.add.text(screenX, screenY, data.text, {
      fontFamily: 'JetBrains Mono',
      fontSize: '24px',
      fontStyle: 'bold',
      color: data.color,
      stroke: '#04050c',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.tweens.add({
      targets: t,
      y: screenY - 60,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => t.destroy()
    });
  }

  private showMayhemWarning() {
    this.isMayhem = true;
    this.mayhemWarningText.setText('MAYHEM MODE\nACTIVATED');
    this.mayhemWarningText.setAlpha(1).setScale(0.5);
    
    this.tweens.add({
      targets: this.mayhemWarningText,
      scale: 1.2,
      duration: 500,
      ease: 'Back.easeOut',
      yoyo: true,
      hold: 1000,
      onComplete: () => {
        this.tweens.add({
          targets: this.mayhemWarningText,
          alpha: 0,
          scale: 2,
          duration: 300
        });
      }
    });
  }

  private showCountdownTick(num: number) {
    const text = num === 0 ? 'SURVIVE' : num.toString();
    this.mayhemWarningText.setText(text);
    this.mayhemWarningText.setAlpha(1).setScale(2);
    this.mayhemWarningText.setColor('#ffffff');
    
    this.tweens.add({
      targets: this.mayhemWarningText,
      scale: 1,
      alpha: 0,
      duration: 800,
      ease: 'Power3'
    });
  }
}
