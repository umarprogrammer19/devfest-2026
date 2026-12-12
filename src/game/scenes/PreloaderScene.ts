import Phaser from 'phaser';
import type { MascotId } from '../../types';
import { mascots } from '../../data/mascots';
import { getMascotSVG, getEnemySVG, getOrbSVG, getBossSVG, getPowerUpSVG, getHazardSVG } from '../utils/generateAssets';

export default class PreloaderScene extends Phaser.Scene {
  private mascotId!: MascotId;

  constructor() {
    super('PreloaderScene');
  }

  init(data: { mascot: MascotId }) {
    this.mascotId = data.mascot;
  }

  preload() {
    const { width, height } = this.scale;
    
    // Loading visual
    this.add.text(width / 2, height / 2, 'INITIALIZING ARENA...', {
      fontFamily: 'Orbitron',
      fontSize: '24px',
      color: '#00f0ff'
    }).setOrigin(0.5);

    // Get selected mascot data
    const mascotData = mascots.find(m => m.id === this.mascotId)!;
    
    // Generate and load SVG textures dynamically
    this.load.svg('player', getMascotSVG(this.mascotId, mascotData.color), { width: 64, height: 64 });
    this.load.svg('enemy-basic', getEnemySVG('basic'), { width: 40, height: 40 });
    this.load.svg('enemy-speed', getEnemySVG('speed'), { width: 40, height: 40 });
    this.load.svg('enemy-heavy', getEnemySVG('heavy'), { width: 60, height: 60 });
    this.load.svg('orb', getOrbSVG(), { width: 20, height: 20 });
    this.load.svg('boss', getBossSVG(), { width: 150, height: 150 });
    this.load.svg('powerup-double', getPowerUpSVG('double'), { width: 30, height: 30 });
    this.load.svg('powerup-invincible', getPowerUpSVG('invincible'), { width: 30, height: 30 });
    this.load.svg('powerup-magnet', getPowerUpSVG('magnet'), { width: 30, height: 30 });
    this.load.svg('powerup-rapid', getPowerUpSVG('rapid'), { width: 30, height: 30 });
    this.load.svg('hazard-warning', getHazardSVG('warning'), { width: 60, height: 60 });

    
    // Particle textures
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture('particle', 8, 8);
    g.clear();
    
    g.lineStyle(2, 0x00f0ff, 0.3);
    g.strokeRect(0, 0, 100, 100);
    g.generateTexture('grid-tile', 100, 100);
    g.destroy();
  }

  create() {
    this.scene.start('MainScene', { mascot: this.mascotId });
  }
}
