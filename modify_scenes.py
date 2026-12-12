import re

def update_main_scene():
    with open('src/game/scenes/MainScene.ts', 'r') as f:
        content = f.read()

    # 1. Properties
    if 'private eKey!' not in content:
        content = content.replace(
            'private spaceKey!: Phaser.Input.Keyboard.Key;',
            'private spaceKey!: Phaser.Input.Keyboard.Key;\n  private eKey!: Phaser.Input.Keyboard.Key;'
        )

    if 'private powerBlastCooldown' not in content:
        content = content.replace(
            'private abilityActiveTime: number = 0;',
            'private abilityActiveTime: number = 0;\n  private powerBlastCooldown: number = 0;'
        )

    # 2. Init
    if 'this.powerBlastCooldown = 0;' not in content:
        content = content.replace(
            'this.abilityActiveTime = 0;',
            'this.abilityActiveTime = 0;\n    this.powerBlastCooldown = 0;'
        )

    # 3. Create Inputs
    if "this.eKey = this.input.keyboard.addKey('E');" not in content:
        content = content.replace(
            "this.spaceKey = this.input.keyboard.addKey('SPACE');",
            "this.spaceKey = this.input.keyboard.addKey('SPACE');\n      this.eKey = this.input.keyboard.addKey('E');"
        )

    # 4. Create UI Listeners
    if "uiScene.events.on('activate-attack'" not in content:
        content = content.replace(
            "uiScene.events.on('activate-ability', this.tryActivateAbility, this);",
            "uiScene.events.on('activate-ability', this.tryActivateAbility, this);\n       uiScene.events.off('activate-attack');\n       uiScene.events.on('activate-attack', this.tryPowerBlast, this);"
        )

    # 5. Update cooldowns
    if "if (this.powerBlastCooldown > 0) this.powerBlastCooldown -= delta;" not in content:
        content = content.replace(
            "if (this.abilityCooldown > 0) this.abilityCooldown -= delta;",
            "if (this.abilityCooldown > 0) this.abilityCooldown -= delta;\n    if (this.powerBlastCooldown > 0) this.powerBlastCooldown -= delta;"
        )

    # 6. Keyboard Update check
    if "Phaser.Input.Keyboard.JustDown(this.eKey)" not in content:
        content = content.replace(
            "if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {",
            "if (Phaser.Input.Keyboard.JustDown(this.eKey)) {\n      this.tryPowerBlast();\n    }\n\n    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {"
        )

    # 7. Emit HUD Update
    if "attackCooldown: this.powerBlastCooldown" not in content:
        content = re.sub(
            r"cooldown: this\.abilityCooldown, activeTime: this\.abilityActiveTime\s*\}\)",
            "cooldown: this.abilityCooldown, activeTime: this.abilityActiveTime, attackCooldown: this.powerBlastCooldown })",
            content
        )

    # 8. Power Blast function
    blast_func = """
  private tryPowerBlast() {
    if (this.gameState !== 'PLAYING' || this.powerBlastCooldown > 0) return;

    this.powerBlastCooldown = 5000;
    this.playSound('activate');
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
"""
    if "private tryPowerBlast" not in content:
        content = content.replace("private playSound", blast_func.lstrip() + "\n  private playSound")

    with open('src/game/scenes/MainScene.ts', 'w') as f:
        f.write(content)
        
def update_ui_scene():
    with open('src/game/scenes/UIScene.ts', 'r') as f:
        content = f.read()

    if 'private attackBg!' not in content:
        content = content.replace(
            'private abilityText!: Phaser.GameObjects.Text;',
            'private abilityText!: Phaser.GameObjects.Text;\n  private attackBg!: Phaser.GameObjects.Graphics;\n  private attackBar!: Phaser.GameObjects.Graphics;\n  private attackText!: Phaser.GameObjects.Text;'
        )

    # Replace the old HUD creation bottom part
    old_hud = """    this.abilityText = this.add.text(width / 2, height - 45, `${this.mascotAbilityName} [SPACE]`, { fontFamily: 'JetBrains Mono', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5);
    
    this.abilityBg = this.add.graphics();
    this.abilityBg.fillStyle(0x1e293b, 0.8);
    this.abilityBg.fillRect(width / 2 - 125, height - 30, 250, 10);
    
    this.abilityBar = this.add.graphics();

    const abilityZone = this.add.zone(width - 150, height - 150, 300, 300).setInteractive();
    if (this.sys.game.device.input.touch) {
        this.add.circle(120, height - 120, 60, 0xffffff, 0.05).setDepth(100);
        this.add.circle(120, height - 120, 30, 0xffffff, 0.1).setDepth(100);
        this.add.circle(width - 120, height - 120, 50, Phaser.Display.Color.HexStringToColor(this.mascotColor).color, 0.1).setDepth(100);
    }
    abilityZone.on('pointerdown', () => this.events.emit('activate-ability'));
    abilityZone.on('pointerover', () => this.abilityBg.setAlpha(1));
    abilityZone.on('pointerout', () => this.abilityBg.setAlpha(0.8));"""

    new_hud = """    this.abilityText = this.add.text(width / 2, height - 60, `${this.mascotAbilityName} [SPACE]`, { fontFamily: 'JetBrains Mono', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5);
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
        this.input.on('pointerdown', (pointer) => {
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
    attackZone.on('pointerout', () => this.attackBg.setAlpha(0.8));"""
    
    if "this.attackBg.fillStyle(0x1e293b, 0.8);" not in content:
        content = content.replace(old_hud, new_hud)

    # Update HUD Data type
    if "attackCooldown: number" not in content:
        content = content.replace(
            "cooldown: number, activeTime: number",
            "cooldown: number, activeTime: number, attackCooldown: number"
        )
        
    # Update HUD attack bar rendering
    old_update = """    if (data.activeTime > 0) {
       const pct = data.activeTime / maxActive;
       this.abilityBar.fillStyle(Phaser.Display.Color.HexStringToColor(this.mascotColor).color, 1);
       this.abilityBar.fillRect(width / 2 - 125, height - 30, 250 * pct, 10);
       this.abilityText.setText(`${this.mascotAbilityName} [ACTIVE]`);
       this.abilityText.setColor(this.mascotColor);
    } else if (data.cooldown > 0) {
       const pct = 1 - (data.cooldown / maxCooldown);
       this.abilityBar.fillStyle(0x64748b, 1);
       this.abilityBar.fillRect(width / 2 - 125, height - 30, 250 * pct, 10);
       this.abilityText.setText(`${this.mascotAbilityName} [COOLDOWN]`);
       this.abilityText.setColor('#64748b');
    } else {
       this.abilityBar.fillStyle(Phaser.Display.Color.HexStringToColor(this.mascotColor).color, 1);
       this.abilityBar.fillRect(width / 2 - 125, height - 30, 250, 10);
       this.abilityText.setText(`${this.mascotAbilityName} [READY - SPACE]`);
       this.abilityText.setColor('#ffffff');
    }"""
    
    new_update = """    if (data.activeTime > 0) {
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
    }"""
    
    if "this.attackBar.clear();" not in content:
        content = content.replace(old_update, new_update)

    with open('src/game/scenes/UIScene.ts', 'w') as f:
        f.write(content)

update_main_scene()
update_ui_scene()
