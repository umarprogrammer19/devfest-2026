with open('src/game/scenes/UIScene.ts', 'r') as f:
    content = f.read()

import re

# 1. Properties
if "private bossHpBar!:" not in content:
    content = content.replace("private attackText!: Phaser.GameObjects.Text;", "private attackText!: Phaser.GameObjects.Text;\n  private bossBg!: Phaser.GameObjects.Graphics;\n  private bossBar!: Phaser.GameObjects.Graphics;\n  private bossText!: Phaser.GameObjects.Text;\n  private comboDisplay!: Phaser.GameObjects.Text;\n  private pupIcons: Phaser.GameObjects.Image[] = [];")

# 2. Create HUD elements
if "this.bossBg = this.add.graphics();" not in content:
    boss_hud = """
    this.bossText = this.add.text(width / 2, 60, 'BOSS', { fontFamily: 'Orbitron', fontSize: '16px', color: '#ff0055' }).setOrigin(0.5).setVisible(false);
    this.bossBg = this.add.graphics().setVisible(false);
    this.bossBar = this.add.graphics().setVisible(false);
    this.comboDisplay = this.add.text(width - 20, 60, '', { fontFamily: 'JetBrains Mono', fontSize: '20px', color: '#fbbf24', fontStyle: 'bold' }).setOrigin(1, 0);
"""
    content = content.replace("this.timerText = this.add.text(width / 2, 20, '60.00', { fontFamily: 'Orbitron', fontSize: '32px', color: '#ffffff' }).setOrigin(0.5, 0);", "this.timerText = this.add.text(width / 2, 20, '60.00', { fontFamily: 'Orbitron', fontSize: '32px', color: '#ffffff' }).setOrigin(0.5, 0);\n" + boss_hud)

# 3. Update HUD Data Interface
if "bossHealth?: number" not in content:
    content = content.replace("attackCooldown: number", "attackCooldown: number, bossHealth?: number, bossMax?: number, activePowerUps?: {[key:string]:number}, comboCount?: number")

# 4. Render Updates
if "if (data.bossHealth !== undefined && data.bossHealth > 0)" not in content:
    update_logic = """
    // Boss Health
    if (data.bossHealth !== undefined && data.bossHealth > 0 && data.bossMax) {
        this.bossText.setVisible(true);
        this.bossBg.setVisible(true).clear().fillStyle(0x1e293b, 0.8).fillRect(width / 2 - 150, 80, 300, 15);
        this.bossBar.setVisible(true).clear().fillStyle(0xff0055, 1).fillRect(width / 2 - 150, 80, 300 * (data.bossHealth / data.bossMax), 15);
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
"""
    content = content.replace("this.timerText.setText(data.time.toFixed(2));", "this.timerText.setText(data.time.toFixed(2));\n" + update_logic)

with open('src/game/scenes/UIScene.ts', 'w') as f:
    f.write(content)
