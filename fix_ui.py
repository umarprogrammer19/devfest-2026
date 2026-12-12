with open('src/game/scenes/UIScene.ts', 'r') as f:
    content = f.read()

update_logic = """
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
"""

if "this.bossText.setVisible(true);" not in content:
    content = content.replace("this.timerText.setText(Math.max(0, data.time).toFixed(2));", "this.timerText.setText(Math.max(0, data.time).toFixed(2));\n" + update_logic)

with open('src/game/scenes/UIScene.ts', 'w') as f:
    f.write(content)
