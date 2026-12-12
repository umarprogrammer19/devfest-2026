import Phaser from 'phaser';
import { getSoundEnabled } from '../../utils/storage';
import type { MascotId } from '../../types';
import { mascots } from '../../data/mascots';
import { BossSystem, PowerUpSystem, HazardSystem, ComboSystem } from '../systems';

export default class MainScene extends Phaser.Scene {
  public mascotId!: MascotId;
  public gameState: 'READY' | 'PLAYING' | 'PAUSED' | 'GAMEOVER' | 'VICTORY' = 'READY';
  
  private player!: Phaser.Physics.Arcade.Sprite;
  private enemies!: Phaser.Physics.Arcade.Group;
  private orbs!: Phaser.Physics.Arcade.Group;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private eKey!: Phaser.Input.Keyboard.Key;
  public bossSystem!: BossSystem;
  public powerUpSystem!: PowerUpSystem;
  public hazardSystem!: HazardSystem;
  public comboSystem!: ComboSystem;

  private score: number = 0;
  private maxCombo: number = 1;
  private combo: number = 1;
  private health: number = 3;
  private timeLeft: number = 60;
  
  private invulnerable: boolean = false;
  private nextEnemySpawn: number = 0;
  private nextOrbSpawn: number = 0;

  // Ability State
  private abilityCooldown: number = 0;
  private abilityActiveTime: number = 0;
  private powerBlastCooldown: number = 0;
  private isShielded: boolean = false;
  private playerSpeedMult: number = 1;
  private enemySpeedMult: number = 1;
  private shieldGraphics?: Phaser.GameObjects.Graphics;
  private idleTween!: Phaser.Tweens.Tween;
  private runTween!: Phaser.Tweens.Tween;
  private isRunning: boolean = false;
  private dinoTrailTimer?: Phaser.Time.TimerEvent;

  // Mayhem State
  private mayhemActive: boolean = false;
  private baseEnemySpeedMult: number = 1;
  private countdownState: number = 4;
  private gridBg!: Phaser.GameObjects.TileSprite;
  private boundsGlow!: Phaser.GameObjects.Graphics;
  private mayhemParticles?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('MainScene');
  }

  init(data: { mascot: MascotId }) {
    this.mascotId = data.mascot;
    this.score = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.health = 3;
    this.timeLeft = 60;
    this.gameState = 'READY';
    this.invulnerable = false;
    this.bossSystem?.cleanUp();
    this.powerUpSystem?.cleanUp();
    this.hazardSystem?.cleanUp();
    this.comboSystem?.resetChain();

    this.abilityCooldown = 0;
    this.abilityActiveTime = 0;
    this.powerBlastCooldown = 0;
    this.isShielded = false;
    this.playerSpeedMult = 1;
    this.enemySpeedMult = 1;
    
    this.mayhemActive = false;
    this.baseEnemySpeedMult = 1;
    this.countdownState = 4;
  }

  create() {
    const worldSize = 2000;
    this.physics.world.setBounds(0, 0, worldSize, worldSize);
    
    this.gridBg = this.add.tileSprite(worldSize/2, worldSize/2, worldSize, worldSize, 'grid-tile').setAlpha(0.2);
    
    this.boundsGlow = this.add.graphics();
    this.boundsGlow.lineStyle(10, 0x00f0ff, 0.5);
    this.boundsGlow.strokeRect(0, 0, worldSize, worldSize);

    this.player = this.physics.add.sprite(worldSize / 2, worldSize / 2, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.body?.setSize(40, 40);
    this.setupAnimations();
    this.player.setDepth(10);

    this.cameras.main.setBounds(0, 0, worldSize, worldSize);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.2);

    
    this.bossSystem = new BossSystem(this);
    this.powerUpSystem = new PowerUpSystem(this);
    this.hazardSystem = new HazardSystem(this);
    this.comboSystem = new ComboSystem(this);
    this.enemies = this.physics.add.group();
    this.orbs = this.physics.add.group();

    this.physics.add.overlap(this.player, this.enemies, (p, e) => this.hitEnemy(p as Phaser.Physics.Arcade.Sprite, e as Phaser.Physics.Arcade.Sprite));
    this.physics.add.overlap(this.player, this.orbs, (p, o) => this.collectOrb(p as Phaser.Physics.Arcade.Sprite, o as Phaser.Physics.Arcade.Sprite));

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as any;
      this.spaceKey = this.input.keyboard.addKey('SPACE');
      this.eKey = this.input.keyboard.addKey('E');
    }

    this.scene.stop('UIScene');
    this.scene.launch('UIScene', { mascot: this.mascotId });
    
    this.time.delayedCall(100, () => {
       const uiScene = this.scene.get('UIScene');
       uiScene.events.off('activate-ability');
       uiScene.events.on('activate-ability', this.tryActivateAbility, this);
       uiScene.events.off('activate-attack');
       uiScene.events.on('activate-attack', this.tryPowerBlast, this);
    });

    this.events.once('shutdown', () => {
       if (this.dinoTrailTimer) this.dinoTrailTimer.remove();
    });

    this.time.delayedCall(1000, () => {
      this.gameState = 'PLAYING';
      this.events.emit('state-change', 'PLAYING');
    });
  }

  update(time: number, delta: number) {
    if (this.gameState !== 'PLAYING') return;

    this.timeLeft -= delta / 1000;
    this.bossSystem.update(time, delta);
    this.powerUpSystem.update(time, delta);
    this.hazardSystem.update(time, delta);
    this.comboSystem.update(time, delta);
    
    // Check Mayhem Activation
    if (this.timeLeft <= 10 && !this.mayhemActive) {
      this.activateMayhemMode();
    }

    // Check Countdown
    if (this.timeLeft <= 3 && this.countdownState > 3) {
      this.countdownState = 3;
      this.triggerCountdown(3);
    } else if (this.timeLeft <= 2 && this.countdownState > 2) {
      this.countdownState = 2;
      this.triggerCountdown(2);
    } else if (this.timeLeft <= 1 && this.countdownState > 1) {
      this.countdownState = 1;
      this.triggerCountdown(1);
    }

    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.time.delayedCall(3000, () => {
        this.game.events.emit('game-end', { status: 'victory', score: this.score, maxCombo: this.maxCombo, time: 60 - this.timeLeft, mascot: this.mascotId, isMayhem: this.mayhemActive });
      });
      this.triggerVictory();
      return;
    }
    
    // Ability Logic
    if (this.abilityCooldown > 0) this.abilityCooldown -= delta;
    if (this.powerBlastCooldown > 0) this.powerBlastCooldown -= delta;
    if (this.abilityActiveTime > 0) {
      this.abilityActiveTime -= delta;
      if (this.abilityActiveTime <= 0) this.deactivateAbility();
    }

    if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
      this.tryPowerBlast();
    }

    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.tryActivateAbility();
    }

    if (this.isShielded && this.shieldGraphics) {
      this.shieldGraphics.x = this.player.x;
      this.shieldGraphics.y = this.player.y;
      this.shieldGraphics.rotation += 0.05;
    }

    this.events.emit('hud-update', { 
      score: this.score, 
      time: this.timeLeft, 
      combo: this.combo, 
      health: this.health,
      cooldown: Math.max(0, this.abilityCooldown),
      activeTime: Math.max(0, this.abilityActiveTime)
    });

    this.handlePlayerMovement();
    this.handleEnemyAI();
    this.handleSpawners(time);
  }

  private activateMayhemMode() {
    this.mayhemActive = true;
    this.baseEnemySpeedMult = 1.4;

    this.playSound('warning');
    this.cameras.main.flash(500, 255, 0, 0);
    this.cameras.main.shake(500, 0.03);

    this.events.emit('mayhem-activated');

    // Visual transformation
    this.gridBg.setTint(0xff0055);
    this.gridBg.setAlpha(0.4);
    
    this.boundsGlow.clear();
    this.boundsGlow.lineStyle(10, 0xff0055, 0.8);
    this.boundsGlow.strokeRect(0, 0, this.physics.world.bounds.width, this.physics.world.bounds.height);

    // Red electrical particles in the background
    this.mayhemParticles = this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: this.physics.world.bounds.width },
      y: { min: 0, max: this.physics.world.bounds.height },
      speed: { min: 20, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.5, end: 0 },
      tint: 0xff0055,
      blendMode: 'ADD',
      lifespan: 2000,
      frequency: 100
    });
    this.mayhemParticles.setDepth(0);
  }

  private triggerCountdown(num: number) {
    this.playSound('impact');
    this.events.emit('countdown-tick', num);
    this.cameras.main.zoomTo(1.25, 100, 'Sine.easeInOut', true, (cam, progress) => {
       if (progress === 1) cam.zoomTo(1.2, 200, 'Sine.easeInOut', true);
    });
  }

  private triggerVictory() {
    this.gameState = 'VICTORY';
    this.physics.pause();
      this.time.delayedCall(3000, () => {
        this.game.events.emit('game-end', { status: 'gameover', score: this.score, maxCombo: this.maxCombo, time: 60 - this.timeLeft, mascot: this.mascotId, isMayhem: this.mayhemActive });
      });
    
    this.runTween?.stop();
    this.idleTween?.stop();
    this.player.setAngle(0);
    this.tweens.add({
      targets: this.player,
      y: '-=100',
      rotation: Math.PI * 4,
      duration: 1000,
      ease: 'Power2',
      yoyo: true,
      repeat: -1
    });
    this.playSound('victory');

    this.events.emit('state-change', 'VICTORY', { score: this.score, maxCombo: this.maxCombo });

    // Confetti particles
    this.add.particles(this.player.x, this.player.y, 'particle', {
      speed: { min: 200, max: 400 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      tint: [ 0x00f0ff, 0xff2a85, 0x10b981, 0xf97316, 0xa855f7 ],
      lifespan: 3000,
      gravityY: 300,
      quantity: 100,
      emitting: false
    }).setDepth(100).explode();
  }

  private tryActivateAbility() {
    if (this.gameState !== 'PLAYING' || this.abilityCooldown > 0 || this.abilityActiveTime > 0) return;
    this.abilityCooldown = 8000;
    this.activateAbility();
  }

  private activateAbility() {
    const mascot = mascots.find(m => m.id === this.mascotId)!;
    const abilityName = mascot.ability.split('-')[0].trim().toUpperCase();
    
    
    this.playSound('activate');
    this.tweens.add({ targets: this.player, scale: 1.5, angle: '+=360', duration: 500, yoyo: true });

    this.events.emit('floating-text', { x: this.player.x, y: this.player.y - 60, text: abilityName, color: mascot.color });
    this.cameras.main.flash(200, Phaser.Display.Color.HexStringToColor(mascot.color).color);

    switch (this.mascotId) {
      case 'dino':
        this.playerSpeedMult = 1.8;
        this.abilityActiveTime = 3000;
        this.cameras.main.zoomTo(1.1, 500, 'Sine.easeInOut', true);
        this.dinoTrailTimer = this.time.addEvent({
          delay: 50, loop: true,
          callback: () => {
            const trail = this.add.sprite(this.player.x, this.player.y, 'player').setAlpha(0.5).setTint(0x00f0ff);
            this.tweens.add({ targets: trail, alpha: 0, scale: 0.5, duration: 300, onComplete: () => trail.destroy() });
          }
        });
        break;

      case 'bot':
        this.isShielded = true;
        this.abilityActiveTime = 4000;
        this.shieldGraphics = this.add.graphics();
        this.shieldGraphics.lineStyle(4, 0x84cc16, 0.8);
        this.shieldGraphics.strokeCircle(0, 0, 45);
        this.shieldGraphics.beginPath();
        this.shieldGraphics.arc(0, 0, 55, 0, Math.PI / 2, false);
        this.shieldGraphics.strokePath();
        this.shieldGraphics.beginPath();
        this.shieldGraphics.arc(0, 0, 55, Math.PI, Math.PI * 1.5, false);
        this.shieldGraphics.strokePath();
        this.shieldGraphics.setDepth(15);
        break;

      case 'flame':
        this.abilityActiveTime = 0;
    this.powerBlastCooldown = 0; // Instant
        const radius = 180;
        const circle = this.add.circle(this.player.x, this.player.y, 10, 0xf97316, 0.5);
        this.tweens.add({ targets: circle, radius: radius, alpha: 0, duration: 400, onComplete: () => circle.destroy() });
        this.cameras.main.shake(400, 0.04);
        
        const enemiesToDestroy: Phaser.Physics.Arcade.Sprite[] = [];
        this.enemies.getChildren().forEach(e => {
            const enemy = e as Phaser.Physics.Arcade.Sprite;
            if (Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y) <= radius) {
                enemiesToDestroy.push(enemy);
            }
        });
        
        enemiesToDestroy.forEach(enemy => {
            if (enemy.active) {
               enemy.destroy();
               this.score += 25;
               this.events.emit('floating-text', { x: enemy.x, y: enemy.y, text: `+25`, color: '#f97316' });
               const particles = this.add.particles(enemy.x, enemy.y, 'particle', {
                   speed: { min: 100, max: 200 }, scale: { start: 1.5, end: 0 }, tint: 0xf97316, lifespan: 400, quantity: 15, emitting: false
               });
               particles.explode();
            }
        });
        break;

      case 'star':
        this.enemySpeedMult = 0.3;
        this.abilityActiveTime = 4000;
        const pulse = this.add.rectangle(0, 0, this.physics.world.bounds.width, this.physics.world.bounds.height, 0xa855f7, 0.2).setOrigin(0);
        pulse.setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: pulse, alpha: 0, duration: 4000, onComplete: () => pulse.destroy() });
        break;
    }
  }

  private deactivateAbility() {
    switch (this.mascotId) {
      case 'dino':
        this.playerSpeedMult = 1;
        this.cameras.main.zoomTo(1.2, 500, 'Sine.easeInOut', true);
        if (this.dinoTrailTimer) this.dinoTrailTimer.remove();
        break;
      case 'bot':
        this.isShielded = false;
        if (this.shieldGraphics) this.shieldGraphics.destroy();
        break;
      case 'star':
        this.enemySpeedMult = 1;
        break;
    }
  }

  
  private setupAnimations() {
    this.idleTween = this.tweens.add({
      targets: this.player,
      y: '+=5',
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.runTween = this.tweens.add({
      targets: this.player,
      angle: { from: -10, to: 10 },
      duration: 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    this.runTween.pause();
  }
private handlePlayerMovement() {
    const speed = 350 * this.playerSpeedMult;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);
    let moved = false;
    if (this.wasd.A.isDown || this.cursors.left.isDown) { body.setVelocityX(-speed); moved = true; }
    if (this.wasd.D.isDown || this.cursors.right.isDown) { body.setVelocityX(speed); moved = true; }
    if (this.wasd.W.isDown || this.cursors.up.isDown) { body.setVelocityY(-speed); moved = true; }
    if (this.wasd.S.isDown || this.cursors.down.isDown) { body.setVelocityY(speed); moved = true; }
    const cam = this.cameras.main;
    const checkPointer = (p: Phaser.Input.Pointer) => {
      if (p.isDown && p.x < cam.width / 2) {
        const baseX = 120;
        const baseY = cam.height - 120;
        const dx = p.x - baseX;
        const dy = p.y - baseY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist > 10) {
          body.setVelocityX((dx/dist) * speed);
          body.setVelocityY((dy/dist) * speed);
          moved = true;
        }
      }
    };
    checkPointer(this.input.pointer1);
    if (!moved) checkPointer(this.input.pointer2);
    if (!moved) checkPointer(this.input.activePointer);
    
    if (moved) {
      if (!this.isRunning) {
         this.isRunning = true;
         this.idleTween.pause();
         this.runTween.resume();
      }
      if (body.velocity.x < 0) this.player.setFlipX(true);
      else if (body.velocity.x > 0) this.player.setFlipX(false);
    } else {
      if (this.isRunning) {
         this.isRunning = false;
         this.runTween.pause();
         this.player.setAngle(0);
         this.idleTween.resume();
      }
    }
    body.velocity.normalize().scale(speed);

  }


  private handleEnemyAI() {
    this.enemies.getChildren().forEach((e) => {
      const enemy = e as Phaser.Physics.Arcade.Sprite;
      if (enemy.active) {
         const speed = enemy.getData('speed') * this.enemySpeedMult * this.baseEnemySpeedMult;
         this.physics.moveToObject(enemy, this.player, speed);
      }
    });
  }

  private handleSpawners(time: number) {
    let spawnRate = Phaser.Math.Linear(500, 2000, this.timeLeft / 60);
    
    // Escalation during mayhem
    if (this.mayhemActive) {
      spawnRate *= 0.5; // Spawn twice as fast
    }

    if (time > this.nextEnemySpawn) {
      this.spawnEnemy();
      this.nextEnemySpawn = time + spawnRate;
    }

    if (time > this.nextOrbSpawn) {
      this.spawnOrb();
      this.nextOrbSpawn = time + 2000;
    }
  }

  private spawnEnemy() {
    const angle = Phaser.Math.Between(0, 360) * Math.PI / 180;
    const dist = Phaser.Math.Between(600, 800);
    const x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * dist, 50, 1950);
    const y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * dist, 50, 1950);

    const types = ['basic', 'speed', 'heavy'];
    const type = Phaser.Utils.Array.GetRandom(types) as string;
    
    const enemy = this.enemies.create(x, y, `enemy-${type}`) as Phaser.Physics.Arcade.Sprite;
    
    if (type === 'basic') {
      enemy.setData('speed', 150);
      enemy.body?.setSize(30, 30);
    } else if (type === 'speed') {
      enemy.setData('speed', 250);
      enemy.body?.setSize(25, 25);
    } else if (type === 'heavy') {
      enemy.setData('speed', 80);
      enemy.body?.setSize(50, 50);
    }
    
    const particles = this.add.particles(x, y, 'particle', {
      speed: { min: 50, max: 100 }, scale: { start: 1, end: 0 }, tint: this.mayhemActive ? 0xff0055 : 0xff0000, lifespan: 500, quantity: 10, emitting: false
    });
    particles.explode();
  }

  private spawnOrb() {
    const x = Phaser.Math.Between(100, 1900);
    const y = Phaser.Math.Between(100, 1900);
    this.orbs.create(x, y, 'orb');
  }

  private hitEnemy(_player: Phaser.Physics.Arcade.Sprite, _enemy: Phaser.Physics.Arcade.Sprite) {
    if (this.invulnerable || this.isShielded || this.gameState !== 'PLAYING' || this.powerUpSystem?.isActive('invincible')) return;
    this.comboSystem.resetChain();

    this.health--;
    this.combo = 1;
    this.invulnerable = true;
    
    this.playSound('hit');
    this.cameras.main.shake(200, 0.02);
    this.tweens.add({
      targets: this.player, alpha: 0, yoyo: true, repeat: 5, duration: 100,
      onComplete: () => { this.player.setAlpha(1); this.invulnerable = false;
    this.bossSystem?.cleanUp();
    this.powerUpSystem?.cleanUp();
    this.hazardSystem?.cleanUp();
    this.comboSystem?.resetChain(); }
    });

    if (this.health <= 0) {
      this.gameState = 'GAMEOVER';
      this.events.emit('state-change', 'GAMEOVER', { score: this.score, maxCombo: this.maxCombo });
      this.physics.pause();
      this.time.delayedCall(3000, () => {
        this.game.events.emit('game-end', { status: 'gameover', score: this.score, maxCombo: this.maxCombo, time: 60 - this.timeLeft, mascot: this.mascotId, isMayhem: this.mayhemActive });
      });
    }
  }

  private collectOrb(_player: Phaser.Physics.Arcade.Sprite, orb: Phaser.Physics.Arcade.Sprite) {
    orb.destroy();
    
    const points = 10 * this.combo;
    this.score += points;
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    this.playSound('collect');

    const particles = this.add.particles(orb.x, orb.y, 'particle', {
      speed: { min: 100, max: 200 }, scale: { start: 1, end: 0 }, tint: 0x00f0ff, lifespan: 400, quantity: 15, emitting: false
    });
    particles.explode();

    this.events.emit('floating-text', { x: orb.x, y: orb.y, text: `+${points}`, color: '#00f0ff' });
  }

  private tryPowerBlast() {
    if (this.gameState !== 'PLAYING' || this.powerBlastCooldown > 0) return;

    this.powerBlastCooldown = this.powerUpSystem?.isActive('rapid') ? 1500 : 5000;
    this.playSound('activate');
    const dmg = this.powerUpSystem?.isActive('double') ? 40 : 20;
    if (this.bossSystem?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.bossSystem.boss!.x, this.bossSystem.boss!.y) <= 200) { this.bossSystem.takeDamage(dmg); }
    this.cameras.main.shake(300, 0.03);

    const radius = 200;
    
    // Find mascot color
    const mascotData = mascots.find(m => m.id === this.mascotId);
    const mColor = mascotData ? mascotData.color : '#ffffff';
    
    const ring = this.add.circle(this.player.x, this.player.y, 10, Phaser.Display.Color.HexStringToColor(mColor).color, 0.5);
    ring.setStrokeStyle(4, 0xffffff, 1);
    this.tweens.add({
      targets: ring,
      radius: radius,
      alpha: 0,
      duration: 500,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy()
    });

    const particles = this.add.particles(this.player.x, this.player.y, 'particle', {
      speed: { min: 200, max: 400 },
      scale: { start: 1.5, end: 0 },
      tint: Phaser.Display.Color.HexStringToColor(mColor).color,
      lifespan: 600,
      quantity: 40,
      emitting: false
    });
    particles.explode();

    const enemies = this.enemies.getChildren() as Phaser.Physics.Arcade.Sprite[];
    let hitCount = 0;
    enemies.forEach(enemy => {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y) <= radius) {
        enemy.destroy();
        hitCount++;
        const multi = this.comboSystem.registerKill();
        this.score += (15 * multi) - 15;
        
        const impact = this.add.particles(enemy.x, enemy.y, 'particle', {
          speed: { min: 50, max: 150 },
          scale: { start: 1, end: 0 },
          tint: 0xffffff,
          lifespan: 300,
          quantity: 10,
          emitting: false
        });
        impact.explode();
      }
    });

    if (hitCount > 0) {
      const points = hitCount * 15;
      this.score += points;
      this.events.emit('floating-text', { x: this.player.x, y: this.player.y - 50, text: `BLAST +${points}`, color: '#ffffff' });
    }
  }

  private playSound(type: 'activate' | 'collect' | 'hit' | 'warning' | 'impact' | 'victory') {
    if (!getSoundEnabled()) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'activate') {
         osc.type = 'square';
         osc.frequency.setValueAtTime(400, ctx.currentTime);
         osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
         gain.gain.setValueAtTime(0.1, ctx.currentTime);
         gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
         osc.start(); osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'collect') {
         osc.type = 'sine';
         osc.frequency.setValueAtTime(600, ctx.currentTime);
         osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
         gain.gain.setValueAtTime(0.1, ctx.currentTime);
         gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
         osc.start(); osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'hit') {
         osc.type = 'sawtooth';
         osc.frequency.setValueAtTime(150, ctx.currentTime);
         osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.2);
         gain.gain.setValueAtTime(0.2, ctx.currentTime);
         gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
         osc.start(); osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'warning') {
         osc.type = 'sawtooth';
         osc.frequency.setValueAtTime(100, ctx.currentTime);
         osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.5);
         gain.gain.setValueAtTime(0.3, ctx.currentTime);
         gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
         osc.start(); osc.stop(ctx.currentTime + 0.5);
      } else if (type === 'impact') {
         osc.type = 'square';
         osc.frequency.setValueAtTime(200, ctx.currentTime);
         osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.2);
         gain.gain.setValueAtTime(0.4, ctx.currentTime);
         gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
         osc.start(); osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'victory') {
         osc.type = 'sine';
         osc.frequency.setValueAtTime(440, ctx.currentTime);
         osc.frequency.setValueAtTime(554, ctx.currentTime + 0.2);
         osc.frequency.setValueAtTime(659, ctx.currentTime + 0.4);
         osc.frequency.setValueAtTime(880, ctx.currentTime + 0.6);
         gain.gain.setValueAtTime(0.1, ctx.currentTime);
         gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.6);
         gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
         osc.start(); osc.stop(ctx.currentTime + 1.5);
      }
    } catch (e) { /* ignore web audio issues silently */ }
  }
}
