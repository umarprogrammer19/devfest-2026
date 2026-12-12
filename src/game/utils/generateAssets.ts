import type { MascotId } from '../../types';
import { mascotSvgs } from '../../data/mascotSvgs';

export const getMascotSVG = (id: MascotId, _color: string) => {
  const content = mascotSvgs[id] || mascotSvgs['dino'];
  // Ensure the SVG string has a width and height assigned for Phaser to rasterize it properly
  const sizedContent = content.replace('<svg ', '<svg width="200" height="200" ');
  return `data:image/svg+xml;base64,${btoa(sizedContent.trim())}`;
};

export const getEnemySVG = (type: 'basic' | 'speed' | 'heavy') => {
  let content = '';
  let size = 40;
  if (type === 'basic') {
    content = `<rect x="5" y="5" width="30" height="30" fill="#ef4444" stroke="#ffbeb8" stroke-width="2"/>`;
  } else if (type === 'speed') {
    content = `<polygon points="20,5 35,35 5,35" fill="#eab308" stroke="#fef08a" stroke-width="2"/>`;
  } else if (type === 'heavy') {
    size = 60;
    content = `<polygon points="15,5 45,5 55,30 45,55 15,55 5,30" fill="#9333ea" stroke="#d8b4fe" stroke-width="3"/>`;
  }
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${content}</svg>`)}`;
};

export const getOrbSVG = () => {
  const content = `<circle cx="10" cy="10" r="8" fill="#00f0ff" stroke="#ffffff" stroke-width="1"/><circle cx="10" cy="10" r="4" fill="#ffffff"/>`;
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20">${content}</svg>`)}`;
};


export const getBossSVG = () => {
  const size = 150;
  const content = `
    <defs>
      <linearGradient id="bossGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ff0055"/>
        <stop offset="100%" stop-color="#4a0018"/>
      </linearGradient>
      <filter id="bossGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
    <polygon points="75,10 140,50 140,100 75,140 10,100 10,50" fill="url(#bossGrad)" stroke="#ff0055" stroke-width="4" filter="url(#bossGlow)"/>
    <circle cx="75" cy="50" r="15" fill="#ffffff"/>
    <circle cx="75" cy="50" r="5" fill="#000000"/>
    <rect x="50" y="80" width="50" height="20" rx="5" fill="#111111" stroke="#ff0055" stroke-width="2"/>
    <line x1="60" y1="80" x2="60" y2="100" stroke="#ff0055" stroke-width="2"/>
    <line x1="75" y1="80" x2="75" y2="100" stroke="#ff0055" stroke-width="2"/>
    <line x1="90" y1="80" x2="90" y2="100" stroke="#ff0055" stroke-width="2"/>
  `;
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${content}</svg>`)}`;
};

export const getPowerUpSVG = (type: 'double' | 'invincible' | 'magnet' | 'rapid') => {
  let content = '';
  const size = 30;
  if (type === 'double') {
    content = `<polygon points="15,2 28,28 2,28" fill="#ef4444" stroke="#ffffff" stroke-width="2"/><text x="15" y="22" font-family="sans-serif" font-size="12" font-weight="bold" fill="white" text-anchor="middle">2X</text>`;
  } else if (type === 'invincible') {
    content = `<polygon points="15,2 28,10 28,20 15,28 2,20 2,10" fill="#eab308" stroke="#ffffff" stroke-width="2"/><text x="15" y="20" font-family="sans-serif" font-size="12" font-weight="bold" fill="white" text-anchor="middle">S</text>`;
  } else if (type === 'magnet') {
    content = `<path d="M 5 25 L 5 15 C 5 5 25 5 25 15 L 25 25 L 20 25 L 20 15 C 20 10 10 10 10 15 L 10 25 Z" fill="#8b5cf6" stroke="#ffffff" stroke-width="1"/><rect x="5" y="20" width="5" height="8" fill="#ef4444"/><rect x="20" y="20" width="5" height="8" fill="#eab308"/>`;
  } else if (type === 'rapid') {
    content = `<circle cx="15" cy="15" r="13" fill="#00f0ff" stroke="#ffffff" stroke-width="2"/><polygon points="15,4 22,14 16,14 15,26 8,16 14,16" fill="#ffffff"/>`;
  }
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${content}</svg>`)}`;
};

export const getHazardSVG = (_type: 'warning') => {
  const size = 60;
  const content = `
    <polygon points="30,5 55,50 5,50" fill="#ff0000" fill-opacity="0.2" stroke="#ff0000" stroke-width="2"/>
    <text x="30" y="40" font-family="sans-serif" font-size="24" font-weight="bold" fill="#ff0000" text-anchor="middle">!</text>
  `;
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${content}</svg>`)}`;
};
