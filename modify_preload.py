with open('src/game/scenes/PreloaderScene.ts', 'r') as f:
    content = f.read()

import re

# Add imports
if 'getBossSVG' not in content:
    content = re.sub(
        r"import { getMascotSVG, getEnemySVG, getOrbSVG } from '../utils/generateAssets';",
        "import { getMascotSVG, getEnemySVG, getOrbSVG, getBossSVG, getPowerUpSVG, getHazardSVG } from '../utils/generateAssets';",
        content
    )

# Add loads
loads = """
    this.load.svg('boss', getBossSVG(), { width: 150, height: 150 });
    this.load.svg('powerup-double', getPowerUpSVG('double'), { width: 30, height: 30 });
    this.load.svg('powerup-invincible', getPowerUpSVG('invincible'), { width: 30, height: 30 });
    this.load.svg('powerup-magnet', getPowerUpSVG('magnet'), { width: 30, height: 30 });
    this.load.svg('powerup-rapid', getPowerUpSVG('rapid'), { width: 30, height: 30 });
    this.load.svg('hazard-warning', getHazardSVG('warning'), { width: 60, height: 60 });
"""
if 'boss' not in content:
    content = content.replace("this.load.svg('orb', getOrbSVG(), { width: 20, height: 20 });", "this.load.svg('orb', getOrbSVG(), { width: 20, height: 20 });" + loads)

with open('src/game/scenes/PreloaderScene.ts', 'w') as f:
    f.write(content)
