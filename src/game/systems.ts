import Phaser from 'phaser';

export class BossSystem {
    scene: any;
    boss?: Phaser.Physics.Arcade.Sprite;
    health: number = 100;
    maxHealth: number = 100;
    active: boolean = false;
    nextAttackTime: number = 0;
    defeated: boolean = false;

    constructor(scene: any) {
        this.scene = scene;
    }

    update(time: number, _delta: number) {
        if (!this.active && !this.defeated && this.scene.timeLeft <= 30 && this.scene.timeLeft > 29) {
            this.spawnBoss();
        }

        if (this.active && this.boss && this.boss.active) {
            // Basic follow player
            if (this.scene.player && this.scene.player.active) {
                this.scene.physics.moveToObject(this.boss, this.scene.player, 40 * (this.scene.mayhemActive ? 1.5 : 1));
            }

            if (time > this.nextAttackTime) {
                this.performAttack();
                this.nextAttackTime = time + (this.scene.mayhemActive ? 2000 : 3000);
            }
        }
    }

    spawnBoss() {
        this.active = true;
        this.health = 100;
        this.boss = this.scene.physics.add.sprite(1000, 200, 'boss');
        this.boss!.setCollideWorldBounds(true);
        this.boss!.setDepth(15);
        this.boss!.body!.setSize(100, 100);

        this.scene.physics.add.overlap(this.scene.player, this.boss, () => {
            this.scene.hitEnemy(this.scene.player, this.boss);
        });

        // Event for HUD
        this.scene.events.emit('boss-spawned', { maxHealth: this.maxHealth });
        
        // Effects
        this.scene.cameras.main.shake(500, 0.02);
        this.scene.playSound('warning');
        this.scene.events.emit('floating-text', { x: 1000, y: 150, text: 'BOSS INCOMING', color: '#ff0055' });
    }

    performAttack() {
        const attackType = Phaser.Math.Between(0, 2);
        if (!this.boss || !this.boss.active) return;
        
        if (attackType === 0) {
            // Radial projectile attack (simulated with warning zones)
            const ring = this.scene.add.circle(this.boss.x, this.boss.y, 10, 0xff0055, 0.2);
            ring.setStrokeStyle(2, 0xff0055, 1);
            this.scene.tweens.add({
                targets: ring, radius: 300, alpha: 0, duration: 1500,
                onUpdate: () => {
                    if (this.scene.player && this.scene.player.active && Phaser.Math.Distance.Between(this.boss!.x, this.boss!.y, this.scene.player.x, this.scene.player.y) <= ring.radius && Math.abs(Phaser.Math.Distance.Between(this.boss!.x, this.boss!.y, this.scene.player.x, this.scene.player.y) - ring.radius) < 10) {
                        this.scene.hitEnemy(this.scene.player, this.boss);
                    }
                },
                onComplete: () => ring.destroy()
            });
        } else if (attackType === 1) {
            // Ground danger zones
            for (let i = 0; i < 3; i++) {
                const tx = this.scene.player.x + Phaser.Math.Between(-200, 200);
                const ty = this.scene.player.y + Phaser.Math.Between(-200, 200);
                const warning = this.scene.add.sprite(tx, ty, 'hazard-warning').setAlpha(0.5);
                this.scene.time.delayedCall(1000, () => {
                    warning.destroy();
                    const blast = this.scene.add.circle(tx, ty, 60, 0xff0055, 0.8);
                    this.scene.tweens.add({ targets: blast, alpha: 0, duration: 300, onComplete: () => blast.destroy() });
                    if (Phaser.Math.Distance.Between(tx, ty, this.scene.player.x, this.scene.player.y) < 60) {
                        this.scene.hitEnemy(this.scene.player, this.boss);
                    }
                });
            }
        } else {
            // Shockwave
            const shock = this.scene.add.circle(this.boss.x, this.boss.y, 10, 0xff0055, 0.5);
            this.scene.tweens.add({
                targets: shock, radius: 200, alpha: 0, duration: 800,
                onUpdate: () => {
                    if (Phaser.Math.Distance.Between(this.boss!.x, this.boss!.y, this.scene.player.x, this.scene.player.y) < shock.radius) {
                        this.scene.hitEnemy(this.scene.player, this.boss);
                    }
                },
                onComplete: () => shock.destroy()
            });
        }
    }

    takeDamage(amount: number) {
        if (!this.active || !this.boss || !this.boss.active) return;
        this.health -= amount;
        
        this.scene.tweens.add({ targets: this.boss, alpha: 0.5, yoyo: true, duration: 100 });
        this.scene.events.emit('boss-health-update', { health: this.health, maxHealth: this.maxHealth });
        this.scene.events.emit('floating-text', { x: this.boss.x, y: this.boss.y - 50, text: `-${amount}`, color: '#ffffff' });
        
        if (this.health <= 0) {
            this.active = false;
            this.defeated = true;
            this.scene.score += 100;
            this.scene.events.emit('floating-text', { x: this.boss.x, y: this.boss.y, text: 'BOSS DEFEATED +100', color: '#10b981' });
            
            const particles = this.scene.add.particles(this.boss.x, this.boss.y, 'particle', {
                speed: { min: 100, max: 500 }, scale: { start: 2, end: 0 }, tint: 0xff0055, lifespan: 1000, quantity: 100, emitting: false
            });
            particles.explode();
            this.scene.cameras.main.shake(1000, 0.05);
            this.boss.destroy();
        }
    }

    cleanUp() {
        if (this.boss && this.boss.active) this.boss.destroy();
        this.active = false;
        this.health = 100;
        this.defeated = false;
    }
}

export class PowerUpSystem {
    scene: any;
    powerUps!: Phaser.Physics.Arcade.Group;
    activePowerUps: { [key: string]: number } = {};
    nextSpawn: number = 0;

    constructor(scene: any) {
        this.scene = scene;
        this.powerUps = this.scene.physics.add.group();
        this.scene.physics.add.overlap(this.scene.player, this.powerUps, (_p: any, pup: any) => this.collectPowerUp(pup));
    }

    update(time: number, _delta: number) {
        if (time > this.nextSpawn) {
            this.spawnPowerUp();
            this.nextSpawn = time + Phaser.Math.Between(10000, 20000);
        }

        // Update active timers
        for (const key in this.activePowerUps) {
            if (this.activePowerUps[key] > 0) {
                this.activePowerUps[key] -= _delta;
                if (this.activePowerUps[key] <= 0) {
                    this.activePowerUps[key] = 0;
                    this.scene.events.emit('floating-text', { x: this.scene.player.x, y: this.scene.player.y - 40, text: `${key.toUpperCase()} EXPIRED`, color: '#ffffff' });
                }
            }
        }

        // Magnet effect
        if (this.isActive('magnet')) {
            const orbs = this.scene.orbs.getChildren();
            orbs.forEach((orb: any) => {
                if (Phaser.Math.Distance.Between(this.scene.player.x, this.scene.player.y, orb.x, orb.y) < 300) {
                    this.scene.physics.moveToObject(orb, this.scene.player, 400);
                }
            });
        }
    }

    isActive(type: string) {
        return this.activePowerUps[type] && this.activePowerUps[type] > 0;
    }

    spawnPowerUp() {
        const types = ['double', 'invincible', 'magnet', 'rapid'];
        const type = Phaser.Utils.Array.GetRandom(types);
        
        let tx = Phaser.Math.Between(200, 1800);
        let ty = Phaser.Math.Between(200, 1800);
        
        // Prevent spawning directly on player
        while (Phaser.Math.Distance.Between(tx, ty, this.scene.player.x, this.scene.player.y) < 200) {
            tx = Phaser.Math.Between(200, 1800);
            ty = Phaser.Math.Between(200, 1800);
        }

        const pup = this.powerUps.create(tx, ty, `powerup-${type}`);
        pup.setData('type', type);
        
        this.scene.tweens.add({
            targets: pup, y: pup.y - 10, yoyo: true, repeat: -1, duration: 1000, ease: 'Sine.easeInOut'
        });
        
        this.scene.time.delayedCall(15000, () => {
            if (pup.active) pup.destroy();
        });
    }

    collectPowerUp(pup: Phaser.Physics.Arcade.Sprite) {
        const type = pup.getData('type');
        let duration = 0;
        let color = '#ffffff';

        if (type === 'double') { duration = 7000; color = '#ef4444'; }
        if (type === 'invincible') { duration = 5000; color = '#eab308'; }
        if (type === 'magnet') { duration = 8000; color = '#8b5cf6'; }
        if (type === 'rapid') { duration = 7000; color = '#00f0ff'; }

        this.activePowerUps[type] = duration;
        this.scene.playSound('collect');
        this.scene.events.emit('floating-text', { x: pup.x, y: pup.y, text: `${type.toUpperCase()}!`, color });
        
        pup.destroy();
    }

    cleanUp() {
        this.powerUps.clear(true, true);
        this.activePowerUps = {};
    }
}

export class HazardSystem {
    scene: any;
    nextSpawn: number = 0;

    constructor(scene: any) {
        this.scene = scene;
    }

    update(time: number, _delta: number) {
        if (time > this.nextSpawn) {
            this.spawnHazard();
            this.nextSpawn = time + Phaser.Math.Between(this.scene.mayhemActive ? 4000 : 8000, this.scene.mayhemActive ? 8000 : 12000);
        }
    }

    spawnHazard() {
        const type = Phaser.Math.Between(0, 2);
        let tx = Phaser.Math.Between(200, 1800);
        let ty = Phaser.Math.Between(200, 1800);

        while (Phaser.Math.Distance.Between(tx, ty, this.scene.player.x, this.scene.player.y) < 300) {
            tx = Phaser.Math.Between(200, 1800);
            ty = Phaser.Math.Between(200, 1800);
        }

        if (type === 0) {
            // Laser
            const warning = this.scene.add.graphics();
            warning.lineStyle(2, 0xff0000, 0.3);
            warning.beginPath();
            warning.moveTo(0, ty);
            warning.lineTo(2000, ty);
            warning.strokePath();

            this.scene.time.delayedCall(2000, () => {
                warning.clear();
                const laser = this.scene.add.graphics();
                laser.lineStyle(10, 0xff0000, 0.8);
                laser.beginPath();
                laser.moveTo(0, ty);
                laser.lineTo(2000, ty);
                laser.strokePath();
                
                if (Math.abs(this.scene.player.y - ty) < 20) {
                    this.scene.hitEnemy(this.scene.player, null);
                }
                
                const enemies = this.scene.enemies.getChildren();
                enemies.forEach((e: any) => {
                    if (Math.abs(e.y - ty) < 20) e.destroy();
                });

                this.scene.tweens.add({ targets: laser, alpha: 0, duration: 300, onComplete: () => laser.destroy() });
            });
        } else if (type === 1) {
            // Explosion Zone
            const warning = this.scene.add.sprite(tx, ty, 'hazard-warning').setAlpha(0.5);
            const zone = this.scene.add.circle(tx, ty, 150, 0xff0000, 0.1);
            
            this.scene.time.delayedCall(2000, () => {
                warning.destroy();
                zone.destroy();
                const blast = this.scene.add.circle(tx, ty, 150, 0xff0000, 0.8);
                
                if (Phaser.Math.Distance.Between(tx, ty, this.scene.player.x, this.scene.player.y) < 150) {
                    this.scene.hitEnemy(this.scene.player, null);
                }
                
                const enemies = this.scene.enemies.getChildren();
                enemies.forEach((e: any) => {
                    if (Phaser.Math.Distance.Between(tx, ty, e.x, e.y) < 150) e.destroy();
                });

                this.scene.tweens.add({ targets: blast, alpha: 0, duration: 300, onComplete: () => blast.destroy() });
            });
        } else {
            // Energy Strike
            const warning = this.scene.add.circle(tx, ty, 50, 0xff0000, 0.2);
            this.scene.time.delayedCall(1500, () => {
                warning.destroy();
                const strike = this.scene.add.circle(tx, ty, 60, 0xffffff, 1);
                
                if (Phaser.Math.Distance.Between(tx, ty, this.scene.player.x, this.scene.player.y) < 60) {
                    this.scene.hitEnemy(this.scene.player, null);
                }

                this.scene.tweens.add({ targets: strike, alpha: 0, duration: 200, onComplete: () => strike.destroy() });
            });
        }
    }

    cleanUp() {}
}

export class ComboSystem {
    scene: any;
    killCount: number = 0;
    lastKillTime: number = 0;
    chainTimeout: number = 3000; // 3 seconds to chain kills

    constructor(scene: any) {
        this.scene = scene;
    }

    update(time: number, _delta: number) {
        if (this.killCount > 0 && time > this.lastKillTime + this.chainTimeout) {
            this.resetChain();
        }
    }

    registerKill() {
        this.killCount++;
        this.lastKillTime = this.scene.time.now;

        let multiplier = 1;
        let text = '';
        let color = '#ffffff';

        if (this.killCount === 2) { text = 'DOUBLE KILL'; multiplier = 2; color = '#3b82f6'; }
        else if (this.killCount === 3) { text = 'TRIPLE KILL'; multiplier = 3; color = '#8b5cf6'; }
        else if (this.killCount === 5) { text = 'RAMPAGE'; multiplier = 5; color = '#f97316'; }
        else if (this.killCount === 10) { text = 'UNSTOPPABLE'; multiplier = 10; color = '#ef4444'; }
        else if (this.killCount > 10) { multiplier = 10; }

        if (text) {
            this.scene.events.emit('floating-text', { x: this.scene.player.x, y: this.scene.player.y - 80, text, color });
        }
        
        return multiplier;
    }

    resetChain() {
        this.killCount = 0;
    }
}
