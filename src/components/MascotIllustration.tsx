import type { MascotId } from '../types';
import { mascotSvgs } from '../data/mascotSvgs';

export const MascotIllustration = ({ id, className = '' }: { id: MascotId; className?: string }) => {
  const svgContent = mascotSvgs[id] || mascotSvgs['dino'];
  
  return (
    <div 
      className={`flex items-center justify-center ${className}`}
      dangerouslySetInnerHTML={{ __html: svgContent }} 
    />
  );
};
