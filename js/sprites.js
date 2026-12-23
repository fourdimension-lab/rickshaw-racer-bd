/**
 * Original hand-crafted Canvas & SVG artwork for Rickshaw Racer BD.
 * Contains 8 traditional Bangladeshi rickshaw skins, 11 traffic/obstacle sprites,
 * Taka coins, 5 power-ups, and clean SVG UI icon definitions (zero emojis).
 */

export const RICKSHAW_SKINS = [
  {
    id: 'classic',
    price: 0,
    achReq: null,
    hood: '#B8402F',
    hoodStripe: '#F2C94C',
    hoodInner: '#6E2219',
    body: '#2A8C82',
    panel: '#1E4D3B',
    accent: '#F2C94C',
    floral: '#F4E7CE',
    wheelRim: '#E8D5A8',
    tassel: '#F2C94C',
    motif: 'lotus'
  },
  {
    id: 'village',
    price: 150,
    achReq: null,
    hood: '#2A7B4F',
    hoodStripe: '#F2C94C',
    hoodInner: '#17482E',
    body: '#D99B26',
    panel: '#1E4D3B',
    accent: '#F4E7CE',
    floral: '#E35B47',
    wheelRim: '#F2E5C6',
    tassel: '#E35B47',
    motif: 'paddy'
  },
  {
    id: 'redgreen',
    price: 300,
    achReq: null,
    hood: '#17623E',
    hoodStripe: '#C8372D',
    hoodInner: '#0E3D26',
    body: '#B8342A',
    panel: '#12492E',
    accent: '#F2C94C',
    floral: '#F2C94C',
    wheelRim: '#F4E7CE',
    tassel: '#F2C94C',
    motif: 'sun'
  },
  {
    id: 'royalblue',
    price: 450,
    achReq: null,
    hood: '#235A8C',
    hoodStripe: '#F2C94C',
    hoodInner: '#143757',
    body: '#3C8DB8',
    panel: '#1B3E66',
    accent: '#F4E7CE',
    floral: '#F2C94C',
    wheelRim: '#E8E3D5',
    tassel: '#E86F51',
    motif: 'peacock'
  },
  {
    id: 'golden',
    price: 700,
    achReq: 'distance_master',
    hood: '#C78A18',
    hoodStripe: '#F9E086',
    hoodInner: '#784E0A',
    body: '#8F2D22',
    panel: '#6E1E16',
    accent: '#FCE89D',
    floral: '#F4E7CE',
    wheelRim: '#F2C94C',
    tassel: '#FCE89D',
    motif: 'crown'
  },
  {
    id: 'floral',
    price: 600,
    achReq: null,
    hood: '#A8385D',
    hoodStripe: '#46B1A6',
    hoodInner: '#5E1A32',
    body: '#2A8C82',
    panel: '#782240',
    accent: '#F2C94C',
    floral: '#FFD6A5',
    wheelRim: '#F4E7CE',
    tassel: '#46B1A6',
    motif: 'flower'
  },
  {
    id: 'oldtown',
    price: 850,
    achReq: 'old_dhaka',
    hood: '#8C3B2B',
    hoodStripe: '#E5A93A',
    hoodInner: '#4F1E15',
    body: '#C96838',
    panel: '#2B3A42',
    accent: '#F2C94C',
    floral: '#46B1A6',
    wheelRim: '#E6D0A3',
    tassel: '#46B1A6',
    motif: 'arch'
  },
  {
    id: 'festival',
    price: 1200,
    achReq: 'golden_owner',
    hood: '#C93A2B',
    hoodStripe: '#F2C94C',
    hoodInner: '#751D15',
    body: '#1E6E64',
    panel: '#A62D21',
    accent: '#F9E086',
    floral: '#FFFFFF',
    wheelRim: '#F9E086',
    tassel: '#46B1A6',
    motif: 'festival'
  }
];

export function getSkinById(id) {
  return RICKSHAW_SKINS.find((s) => s.id === id) || RICKSHAW_SKINS[0];
}

/** Draw folk-art motif onto rear rickshaw hood/panel */
function drawFolkMotif(ctx, skin, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  if (skin.motif === 'sun') {
    ctx.fillStyle = '#C8372D';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.accent;
    ctx.lineWidth = Math.max(1.2, r * 0.14);
    ctx.stroke();
  } else if (skin.motif === 'peacock') {
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = i % 2 === 0 ? skin.accent : '#46B1A6';
      ctx.beginPath();
      ctx.ellipse(i * r * 0.36, -Math.abs(i) * r * 0.08, r * 0.2, r * 0.56, i * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1B3E66';
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.motif === 'crown' || skin.motif === 'festival') {
    ctx.fillStyle = skin.accent;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.35);
    ctx.lineTo(-r * 0.65, -r * 0.45);
    ctx.lineTo(-r * 0.2, r * 0.02);
    ctx.lineTo(0, -r * 0.68);
    ctx.lineTo(r * 0.2, r * 0.02);
    ctx.lineTo(r * 0.65, -r * 0.45);
    ctx.lineTo(r * 0.85, r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#C93A2B';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic lotus / floral rosette
    const petals = skin.motif === 'flower' ? 8 : 6;
    ctx.fillStyle = skin.floral;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(a) * r * 0.42,
        Math.sin(a) * r * 0.42,
        r * 0.34,
        r * 0.18,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = skin.accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw the player's traditional Bangladeshi cycle rickshaw from rear 2.5D chase view.
 * Local origin (0, 0) sits at road contact center between the two rear wheels.
 */
import { drawRickshawCharm } from './crafts.js';

export function drawPlayerRickshaw(ctx, skin, opts = {}) {
  const {
    wheelAngle = 0,
    tilt = 0,
    bounce = 0,
    pedalPhase = 0,
    hasShield = false,
    speedBoost = false,
    time = 0,
    blink = false,
    headlight = false,
    charmId = 'none'
  } = opts;

  ctx.save();
  if (blink && Math.floor(time * 16) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }

  // Ground contact shadow
  ctx.fillStyle = 'rgba(18, 28, 22, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Optional warm headlight glow forward (rainy / dusk mood)
  if (headlight) {
    const beam = ctx.createLinearGradient(0, -40, 0, -160);
    beam.addColorStop(0, 'rgba(255, 232, 165, 0.28)');
    beam.addColorStop(1, 'rgba(255, 232, 165, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-10, -40);
    ctx.lineTo(-56, -155);
    ctx.lineTo(56, -155);
    ctx.lineTo(10, -40);
    ctx.closePath();
    ctx.fill();
  }

  // Apply gentle bounce & steering lean
  ctx.translate(0, bounce);
  ctx.rotate(tilt);

  // Puller head & fluttering red gamchha peeking above the front saddle
  const sway = Math.sin(pedalPhase) * 2.4;
  ctx.save();
  ctx.translate(sway * 0.7, -97 + Math.abs(Math.cos(pedalPhase)) * 1.8);
  // Gamchha scarf fluttering in the breeze
  ctx.fillStyle = '#C84231';
  ctx.beginPath();
  ctx.moveTo(-5, -2);
  ctx.quadraticCurveTo(-20 - Math.sin(time * 9) * 3, 2, -27 - Math.sin(time * 11) * 4, 9);
  ctx.lineTo(-16, 10);
  ctx.quadraticCurveTo(-8, 4, -2, 1);
  ctx.closePath();
  ctx.fill();
  // Shoulders (kurta/shirt)
  ctx.fillStyle = '#F4E7CE';
  ctx.strokeStyle = '#1E2C24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-13, -3, 26, 14, 6);
  ctx.fill();
  ctx.stroke();
  // Head & hair
  ctx.fillStyle = '#8A5A3C';
  ctx.beginPath();
  ctx.arc(0, -11, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1B1917';
  ctx.beginPath();
  ctx.arc(0, -13.5, 7.8, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rear Left & Right Spoked Wheels (seen in tight 2.5D edge perspective)
  const drawRearWheel = (wx) => {
    ctx.save();
    ctx.translate(wx, -21);
    // Mudguard
    ctx.fillStyle = skin.panel;
    ctx.strokeStyle = '#14241D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-7, -27, 14, 22, 6);
    ctx.fill();
    ctx.stroke();
    // Tire
    ctx.fillStyle = '#232422';
    ctx.strokeStyle = skin.wheelRim;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.2, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rotating tread & spoke gleam
    const spokeOff = Math.sin(wheelAngle) * 14;
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, spokeOff);
    ctx.lineTo(4, spokeOff);
    ctx.moveTo(-3.5, -spokeOff * 0.65);
    ctx.lineTo(3.5, -spokeOff * 0.65);
    ctx.stroke();
    // Brass hub cap
    ctx.fillStyle = skin.accent;
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawRearWheel(-37);
  drawRearWheel(37);

  // Rear axle beam + leaf springs
  ctx.strokeStyle = '#1B2822';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-34, -20);
  ctx.lineTo(34, -20);
  ctx.stroke();

  // Rear decorative lower apron (`পাছার টিন`)
  ctx.fillStyle = skin.body;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-32, -16);
  ctx.lineTo(-34, -44);
  ctx.lineTo(34, -44);
  ctx.lineTo(32, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Painted inner panel rectangle
  ctx.fillStyle = skin.panel;
  ctx.strokeStyle = skin.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-27, -40, 54, 21, 5);
  ctx.fill();
  ctx.stroke();

  // Traditional painted plate motif on rear board
  drawFolkMotif(ctx, skin, 0, -29.5, 9.2);

  // Small vintage brass reflectors / tail dots
  ctx.fillStyle = '#E64632';
  ctx.strokeStyle = '#F4E7CE';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-22, -29.5, 3.2, 0, Math.PI * 2);
  ctx.arc(22, -29.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Small hanging Dhaka-style number plate
  ctx.fillStyle = '#1D332B';
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-14, -18, 28, 10, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F4E7CE';
  ctx.font = 'bold 6.5px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ঢাকা-৯৪', 0, -12.7);

  // Player's equipped traditional Bangladeshi craft charm!
  if (charmId && charmId !== 'none') {
    drawRickshawCharm(ctx, charmId, time, -tilt);
  }

  // Cushioned rear seat lip (subtle peek)
  ctx.fillStyle = '#8F2D22';
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-30, -49, 60, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Side metal armrest rails
  ctx.strokeStyle = '#E8D8B5';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-33, -44);
  ctx.lineTo(-35, -62);
  ctx.moveTo(33, -44);
  ctx.lineTo(35, -62);
  ctx.stroke();

  // Iconic Folding Decorative Hood Canopy
  ctx.fillStyle = skin.hood;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-37, -45);
  ctx.quadraticCurveTo(-40, -78, -28, -94);
  ctx.quadraticCurveTo(0, -106, 28, -94);
  ctx.quadraticCurveTo(40, -78, 37, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved hood inner ribbing lines
  ctx.strokeStyle = skin.hoodStripe;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-34, -56);
  ctx.quadraticCurveTo(0, -70, 34, -56);
  ctx.moveTo(-31, -72);
  ctx.quadraticCurveTo(0, -87, 31, -72);
  ctx.stroke();

  // Central painted hood medallion
  ctx.fillStyle = skin.panel;
  ctx.strokeStyle = skin.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -76, 17, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawFolkMotif(ctx, skin, 0, -76, 8.2);

  // Scalloped decorative fringe across hood rim
  ctx.fillStyle = skin.accent;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(i * 10, -45, 3.6, 0, Math.PI);
    ctx.fill();
  }

  // Hanging corner tassels that sway with tilt
  const tasselSway = -tilt * 22 + Math.sin(time * 8) * 1.6;
  ctx.strokeStyle = skin.tassel;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-35, -45);
  ctx.lineTo(-35 + tasselSway, -31);
  ctx.moveTo(35, -45);
  ctx.lineTo(35 + tasselSway, -31);
  ctx.stroke();
  ctx.fillStyle = skin.tassel;
  ctx.beginPath();
  ctx.arc(-35 + tasselSway, -30, 3.2, 0, Math.PI * 2);
  ctx.arc(35 + tasselSway, -30, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Speed Boost golden wind flare around base
  if (speedBoost) {
    ctx.strokeStyle = 'rgba(242, 201, 76, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-46, -12);
    ctx.lineTo(-54, 14 + Math.sin(time * 24) * 5);
    ctx.moveTo(46, -12);
    ctx.lineTo(54, 14 + Math.cos(time * 24) * 5);
    ctx.stroke();
  }

  // Glossy Iridescent Protective Shield Dome (`সুরক্ষা ঢাল`)
  if (hasShield) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 5.2) * 0.038;
    ctx.scale(pulse, pulse);

    // Soft outer glowing halo ring
    const outerGlow = ctx.createRadialGradient(0, -52, 34, 0, -52, 68);
    outerGlow.addColorStop(0, 'rgba(64, 244, 224, 0)');
    outerGlow.addColorStop(0.75, 'rgba(42, 214, 255, 0.24)');
    outerGlow.addColorStop(1, 'rgba(130, 255, 214, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.ellipse(0, -52, 66, 74, 0, 0, Math.PI * 2);
    ctx.fill();

    // Translucent jewel-like glass bubble body
    const bubbleGrad = ctx.createRadialGradient(-18, -82, 8, 0, -52, 62);
    bubbleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    bubbleGrad.addColorStop(0.28, 'rgba(110, 245, 232, 0.26)');
    bubbleGrad.addColorStop(0.7, 'rgba(32, 178, 214, 0.16)');
    bubbleGrad.addColorStop(1, 'rgba(255, 226, 128, 0.32)');
    ctx.fillStyle = bubbleGrad;
    ctx.beginPath();
    ctx.ellipse(0, -52, 55, 63, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous dual rim (aqua + inner white shimmer)
    ctx.strokeStyle = '#73FFF0';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -52, 55, 63, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -52, 52.2, 60.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating dotted energy orbit ring
    ctx.save();
    ctx.translate(0, -52);
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = 'rgba(255, 240, 150, 0.78)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 58, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Glossy window specular arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-14, -76, 26, Math.PI * 1.08, Math.PI * 1.48);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.ellipse(-34, -56, 3.5, 6.5, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting 4-point sparkles
    for (let i = 0; i < 3; i++) {
      const a = time * 2.4 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 55;
      const sy = -52 + Math.sin(a) * 63;
      const sr = 5.5 + Math.sin(time * 8 + i) * 1.8;
      ctx.fillStyle = i === 0 ? '#FFFFFF' : i === 1 ? '#FFE97D' : '#8CFFF4';
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.quadraticCurveTo(sx + sr * 0.2, sy - sr * 0.2, sx + sr, sy);
      ctx.quadraticCurveTo(sx + sr * 0.2, sy + sr * 0.2, sx, sy + sr);
      ctx.quadraticCurveTo(sx - sr * 0.2, sy + sr * 0.2, sx - sr, sy);
      ctx.quadraticCurveTo(sx - sr * 0.2, sy - sr * 0.2, sx, sy - sr);
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw a side-3/4 view of a traditional Bangladeshi cycle rickshaw
 * used in the Main Menu badge, Side Panel, and Garage preview cards.
 */
export function drawRickshawSidePreview(ctx, skin, w, h, animTime = 0) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  const scale = Math.min(w / 220, h / 120);
  ctx.translate(w / 2, h * 0.84);
  ctx.scale(scale, scale);

  const bob = Math.sin(animTime * 4.5) * 1.8;
  const wheelAngle = animTime * 4.2;

  // Ground road line & shadow
  ctx.strokeStyle = 'rgba(30, 77, 59, 0.3)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = animTime * 35;
  ctx.beginPath();
  ctx.moveTo(-98, 4);
  ctx.lineTo(98, 4);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(18, 36, 28, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-2, 3, 66, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  const drawSpokedWheel = (wx, wy, r) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.fillStyle = '#252625';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 231, 206, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.panel;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const a = wheelAngle + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    ctx.fillStyle = skin.accent;
    ctx.strokeStyle = '#14241D';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // Chassis frame connecting front and rear
  ctx.strokeStyle = '#1D2C25';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-48, -22);
  ctx.lineTo(8, -24);
  ctx.lineTo(42, -52);
  ctx.moveTo(8, -24);
  ctx.lineTo(22, -46);
  ctx.moveTo(42, -52);
  ctx.lineTo(54, -20);
  ctx.stroke();

  // Puller seat & handlebar
  ctx.fillStyle = '#5C3A21';
  ctx.beginPath();
  ctx.roundRect(14, -50, 16, 6, 3);
  ctx.fill();
  ctx.strokeStyle = '#E8D8B5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, -54);
  ctx.lineTo(48, -57);
  ctx.stroke();
  // Brass bell
  ctx.fillStyle = '#F2C94C';
  ctx.beginPath();
  ctx.arc(41, -59, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Rear passenger carriage box
  ctx.fillStyle = skin.body;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-62, -26);
  ctx.lineTo(-64, -54);
  ctx.lineTo(4, -54);
  ctx.lineTo(6, -34);
  ctx.lineTo(-10, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Side decorative panel
  ctx.fillStyle = skin.panel;
  ctx.strokeStyle = skin.accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-58, -49, 44, 18, 4);
  ctx.fill();
  ctx.stroke();
  drawFolkMotif(ctx, skin, -36, -40, 7.5);

  // Folding hood canopy (iconic curved shell)
  ctx.fillStyle = skin.hood;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-64, -50);
  ctx.quadraticCurveTo(-70, -90, -22, -92);
  ctx.lineTo(6, -66);
  ctx.lineTo(-6, -50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hood ribbing lines
  ctx.strokeStyle = skin.hoodStripe;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, -54);
  ctx.quadraticCurveTo(-40, -82, -22, -91);
  ctx.moveTo(-24, -54);
  ctx.quadraticCurveTo(-24, -76, -12, -84);
  ctx.stroke();

  // Tassel & scalloped edge
  ctx.fillStyle = skin.accent;
  for (let i = -2; i <= 0; i++) {
    ctx.beginPath();
    ctx.arc(i * 10 - 12, -52, 3, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = skin.tassel;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -65);
  ctx.lineTo(6, -54);
  ctx.stroke();

  // Rear & Front wheels
  drawSpokedWheel(-44, -21, 22);
  drawSpokedWheel(54, -19, 20);

  // Pedal crank spinning
  const px = 12 + Math.cos(wheelAngle * 1.4) * 9;
  const py = -22 + Math.sin(wheelAngle * 1.4) * 9;
  ctx.strokeStyle = '#1D2C25';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(12, -22);
  ctx.lineTo(px, py);
  ctx.stroke();
  ctx.fillStyle = skin.accent;
  ctx.beginPath();
  ctx.arc(px, py, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw any of the 11 distinct traffic vehicles & road obstacles.
 * Origin (0, 0) is bottom-center contact point on the road.
 */
export function drawObstacle(ctx, item, time = 0) {
  const { type, variant = 0, wheelAngle = 0 } = item;
  ctx.save();

  switch (type) {
    case 'bus':
      drawVintageBus(ctx, variant);
      break;
    case 'cng':
      drawCNG(ctx, variant, wheelAngle);
      break;
    case 'rickshaw':
      drawTrafficRickshaw(ctx, variant, wheelAngle, time);
      break;
    case 'bicycle':
      drawBicycle(ctx, variant, wheelAngle);
      break;
    case 'van':
      drawPullVan(ctx, variant);
      break;
    case 'delivery':
      drawDeliveryTempo(ctx, variant);
      break;
    case 'cart':
      drawRoadCart(ctx, variant);
      break;
    case 'pothole':
      drawPothole(ctx);
      break;
    case 'branch':
      drawFallenBranch(ctx);
      break;
    case 'barrier':
      drawRoadBarrier(ctx);
      break;
    case 'puddle':
      drawPuddle(ctx, time);
      break;
    default:
      drawRoadBarrier(ctx);
  }

  ctx.restore();
}

function drawGroundShadow(ctx, rx, ry) {
  ctx.fillStyle = 'rgba(16, 22, 18, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 1, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawVintageBus(ctx, variant) {
  const palettes = [
    { top: '#E0A42A', mid: '#B83D2D', shade: '#8C2A1E', trim: '#F4E7CE', label: 'মুরাদপুর', motto: 'মা-বাবার দোয়া' },
    { top: '#31968B', mid: '#1E4D3B', shade: '#133327', trim: '#F2C94C', label: 'গুলিস্তান', motto: 'নিরাপদ যাত্রা' },
    { top: '#D16E3B', mid: '#8F2D22', shade: '#661E16', trim: '#F4E7CE', label: 'সদরঘাট', motto: 'শুভ সকাল' }
  ];
  const p = palettes[variant % palettes.length];
  drawGroundShadow(ctx, 56, 13);

  // Side mirrors
  ctx.strokeStyle = '#202622';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-46, -86); ctx.lineTo(-55, -88); ctx.lineTo(-55, -74);
  ctx.moveTo(46, -86); ctx.lineTo(55, -88); ctx.lineTo(55, -74);
  ctx.stroke();
  ctx.fillStyle = '#36413C';
  ctx.fillRect(-58, -86, 5, 13);
  ctx.fillRect(53, -86, 5, 13);

  // Dual wide tires with subtle treads
  ctx.fillStyle = '#1B1C1B';
  ctx.beginPath();
  ctx.roundRect(-45, -20, 17, 20, 4);
  ctx.roundRect(28, -20, 17, 20, 4);
  ctx.fill();

  // Bus body with subtle curved crown & shading
  ctx.fillStyle = p.top;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-48, -114, 96, 98, [16, 16, 8, 8]);
  ctx.fill();
  ctx.stroke();

  // Glossy roof highlight strip
  ctx.fillStyle = 'rgba(255, 248, 224, 0.28)';
  ctx.beginPath();
  ctx.roundRect(-38, -111, 76, 12, 6);
  ctx.fill();

  // Side bevel shadow along lower skirt
  ctx.fillStyle = p.mid;
  ctx.beginPath();
  ctx.roundRect(-47, -58, 94, 41, [0, 0, 7, 7]);
  ctx.fill();
  ctx.fillStyle = p.shade;
  ctx.fillRect(-47, -30, 94, 13);

  // Hand-painted dual racing stripe & brass rivets
  ctx.fillStyle = p.trim;
  ctx.fillRect(-47, -63, 94, 6);
  ctx.fillStyle = '#F2C94C';
  ctx.fillRect(-47, -56, 94, 2.5);

  // Luggage rack & rope-tied bundles on roof
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(-37, -124, 74, 10);
  ctx.fillStyle = '#7A5234';
  ctx.beginPath(); ctx.roundRect(-29, -130, 23, 11, 4); ctx.fill();
  ctx.fillStyle = '#2A8C82';
  ctx.beginPath(); ctx.roundRect(0, -128, 24, 9, 4); ctx.fill();
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-22, -130); ctx.lineTo(-22, -119);
  ctx.moveTo(12, -128); ctx.lineTo(12, -119);
  ctx.stroke();

  // Two-pane retro windshield with gradient sky reflection + wipers
  const glass = ctx.createLinearGradient(0, -98, 0, -68);
  glass.addColorStop(0, '#5B879B');
  glass.addColorStop(1, '#273F4A');
  ctx.fillStyle = glass;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-40, -99, 38, 31, 4);
  ctx.roundRect(2, -99, 38, 31, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 248, 230, 0.3)';
  ctx.beginPath();
  ctx.moveTo(-36, -96); ctx.lineTo(-20, -96); ctx.lineTo(-32, -70); ctx.lineTo(-38, -70); ctx.closePath();
  ctx.moveTo(6, -96); ctx.lineTo(22, -96); ctx.lineTo(10, -70); ctx.lineTo(4, -70); ctx.closePath();
  ctx.fill();

  // Windshield wipers
  ctx.strokeStyle = '#141A18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, -69); ctx.lineTo(-14, -85);
  ctx.moveTo(16, -69); ctx.lineTo(28, -85);
  ctx.stroke();

  // Route banner box
  ctx.fillStyle = '#1E4D3B';
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-32, -112, 64, 11, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F2C94C';
  ctx.font = 'bold 7.6px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.label, 0, -106.2);

  // Subtle painted folk motto above bumper
  ctx.fillStyle = '#F4E7CE';
  ctx.font = 'bold 6.2px "Hind Siliguri", sans-serif';
  ctx.fillText(p.motto, 0, -48);

  // Glowing vintage headlights with warm outer halo
  for (const hx of [-33, 33]) {
    const hg = ctx.createRadialGradient(hx, -33, 2, hx, -33, 15);
    hg.addColorStop(0, 'rgba(255, 240, 172, 0.72)');
    hg.addColorStop(1, 'rgba(255, 240, 172, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, -33, 15, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#FFF0B8';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx, -33, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Amber turn indicator pips
  ctx.fillStyle = '#F28B26';
  ctx.beginPath();
  ctx.arc(-41, -43, 2.8, 0, Math.PI * 2);
  ctx.arc(41, -43, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Slatted chrome radiator grille
  ctx.fillStyle = '#18211C';
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-19, -40, 38, 16, 4);
  ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let y = -36; y <= -28; y += 4) {
    ctx.beginPath(); ctx.moveTo(-15, y); ctx.lineTo(15, y); ctx.stroke();
  }

  // Heavy painted bumper with floral studs
  ctx.fillStyle = '#DED4BE';
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-50, -21, 100, 8, 3);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#B8402F';
  ctx.beginPath();
  ctx.arc(-28, -17, 2.1, 0, Math.PI * 2);
  ctx.arc(28, -17, 2.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawCNG(ctx, variant) {
  const mainGreen = variant % 2 === 0 ? '#1E704A' : '#257B5D';
  const darkGreen = '#12462E';
  drawGroundShadow(ctx, 38, 10);

  // 3 wheels with mudflaps
  ctx.fillStyle = '#1D1E1D';
  ctx.beginPath();
  ctx.roundRect(-32, -16, 12, 16, 4);
  ctx.roundRect(20, -16, 12, 16, 4);
  ctx.roundRect(-6, -14, 12, 14, 4);
  ctx.fill();

  // Metal side cage trim peeking behind canopy
  ctx.strokeStyle = '#D5D8D2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-29, -58); ctx.lineTo(-29, -38);
  ctx.moveTo(29, -58); ctx.lineTo(29, -38);
  ctx.stroke();

  // Curved yellow/mustard iconic hood canopy
  const hoodG = ctx.createLinearGradient(-28, -76, 28, -38);
  hoodG.addColorStop(0, '#F0BD38');
  hoodG.addColorStop(1, '#C98E1A');
  ctx.fillStyle = hoodG;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-30, -38);
  ctx.quadraticCurveTo(-29, -76, 0, -79);
  ctx.quadraticCurveTo(29, -76, 30, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Green body shell with depth shade
  ctx.fillStyle = mainGreen;
  ctx.beginPath();
  ctx.roundRect(-31, -45, 62, 35, [7, 7, 9, 9]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = darkGreen;
  ctx.beginPath();
  ctx.roundRect(-30, -21, 60, 10, [0, 0, 8, 8]);
  ctx.fill();

  // Rounded front nose cowl
  ctx.fillStyle = '#2B8E5E';
  ctx.beginPath();
  ctx.arc(0, -29, 17.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Windshield with glossy diagonal glare
  const cg = ctx.createLinearGradient(0, -68, 0, -45);
  cg.addColorStop(0, '#628B9C');
  cg.addColorStop(1, '#2D4652');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.roundRect(-22, -68, 44, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 250, 232, 0.28)';
  ctx.beginPath();
  ctx.moveTo(-16, -66); ctx.lineTo(-4, -66); ctx.lineTo(-14, -48); ctx.lineTo(-20, -48);
  ctx.closePath();
  ctx.fill();

  // Iconic central glowing headlamp
  const hg = ctx.createRadialGradient(0, -29, 2, 0, -29, 16);
  hg.addColorStop(0, 'rgba(255, 240, 175, 0.78)');
  hg.addColorStop(1, 'rgba(255, 240, 175, 0)');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.arc(0, -29, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFF2C2';
  ctx.strokeStyle = '#1A2420';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -29, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Side amber blinkers
  ctx.fillStyle = '#F28B26';
  ctx.beginPath();
  ctx.arc(-22, -33, 3.2, 0, Math.PI * 2);
  ctx.arc(22, -33, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Number plate
  ctx.fillStyle = '#122920';
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-14, -18, 28, 8);
  ctx.strokeRect(-14, -18, 28, 8);
  ctx.fillStyle = '#F2C94C';
  ctx.font = 'bold 5.6px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ঢাকা-মে', 0, -13.9);
}

function drawTrafficRickshaw(ctx, variant, wheelAngle, time) {
  const canopies = ['#2A8C82', '#C96838', '#3F6EA8', '#963D69'];
  const hoodColor = canopies[variant % canopies.length];
  drawGroundShadow(ctx, 34, 9.5);

  // Puller head & shoulders peeking over front fork
  ctx.fillStyle = '#8A5A3C';
  ctx.beginPath(); ctx.arc(0, -78 + Math.sin(time * 9) * 0.8, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1D1A18';
  ctx.beginPath(); ctx.arc(0, -80 + Math.sin(time * 9) * 0.8, 6.2, Math.PI, Math.PI * 2); ctx.fill();

  // Wheels with silver rim gleam
  ctx.fillStyle = '#202120';
  ctx.strokeStyle = '#EFE2C0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-27, -17, 6, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(27, -17, 6, 17, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Painted body carriage
  ctx.fillStyle = '#D99B26';
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-25, -40, 50, 24, 5);
  ctx.fill(); ctx.stroke();

  // Curved decorative hood
  ctx.fillStyle = hoodColor;
  ctx.beginPath();
  ctx.moveTo(-28, -37);
  ctx.quadraticCurveTo(-30, -72, 0, -78);
  ctx.quadraticCurveTo(30, -72, 28, -37);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Gold ribs & lotus medallion
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -52); ctx.quadraticCurveTo(0, -64, 24, -52);
  ctx.stroke();
  ctx.fillStyle = '#F4E7CE';
  ctx.beginPath(); ctx.arc(0, -63, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#B8402F';
  ctx.beginPath(); ctx.arc(0, -63, 2.5, 0, Math.PI * 2); ctx.fill();

  // Front handlebar & tiny glowing lantern
  ctx.strokeStyle = '#E8D8B5';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(14, -36); ctx.stroke();
  ctx.fillStyle = '#FFE4A1';
  ctx.beginPath();
  ctx.arc(0, -24, 3.8 + Math.sin(time * 8 + wheelAngle) * 0.25, 0, Math.PI * 2);
  ctx.fill();
}

function drawBicycle(ctx, variant, wheelAngle) {
  drawGroundShadow(ctx, 19, 6);
  // Chrome rim tire edge
  ctx.strokeStyle = '#1D1E1D';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.ellipse(0, -18, 3.8, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#DCE2DE';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Frame, handlebar & woven front basket
  ctx.strokeStyle = '#2E6659';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -18); ctx.lineTo(0, -49);
  ctx.moveTo(-18, -48); ctx.lineTo(18, -48);
  ctx.stroke();
  // Basket
  ctx.fillStyle = '#C99652';
  ctx.strokeStyle = '#5C3A16';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-10, -44, 20, 13, 3);
  ctx.fill(); ctx.stroke();

  // Rider
  ctx.fillStyle = variant % 2 === 0 ? '#C96838' : '#3C7A89';
  ctx.strokeStyle = '#1A241E';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-13, -66, 26, 26, 8);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8A5A3C';
  ctx.beginPath();
  ctx.arc(0, -75 + Math.sin(wheelAngle) * 0.9, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1D1A18';
  ctx.beginPath();
  ctx.arc(0, -77.5 + Math.sin(wheelAngle) * 0.9, 7.2, Math.PI, Math.PI * 2);
  ctx.fill();
}

function drawPullVan(ctx) {
  drawGroundShadow(ctx, 45, 10.5);
  // Spoked wheels
  ctx.fillStyle = '#1E1F1E';
  ctx.strokeStyle = '#E0CFA6';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-35, -16, 5.5, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(35, -16, 5.5, 16, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Planked wooden flatbed
  ctx.fillStyle = '#9C6636';
  ctx.strokeStyle = '#2C1B0E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-41, -30, 82, 13, 3);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#5C3A1E';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-39, -23.5); ctx.lineTo(39, -23.5); ctx.stroke();

  // Stacked burlap sacks, green mangoes basket & red cloth bundle bound with rope
  ctx.fillStyle = '#CFA96D';
  ctx.strokeStyle = '#4A3118';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-35, -54, 32, 25, 7);
  ctx.roundRect(1, -50, 34, 21, 7);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#B8402F';
  ctx.beginPath();
  ctx.roundRect(-20, -70, 36, 19, 6);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-28, -30); ctx.lineTo(-10, -70);
  ctx.moveTo(28, -30); ctx.lineTo(8, -70);
  ctx.stroke();
}

function drawDeliveryTempo(ctx, variant) {
  const col = variant % 2 === 0 ? '#2C6E91' : '#D99B26';
  drawGroundShadow(ctx, 44, 10.5);
  ctx.fillStyle = '#1E1F1E';
  ctx.beginPath();
  ctx.roundRect(-39, -17, 14, 17, 4);
  ctx.roundRect(25, -17, 14, 17, 4);
  ctx.fill();

  // Arched canvas cargo box behind cab
  ctx.fillStyle = '#F4E7CE';
  ctx.strokeStyle = '#1C2822';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-40, -86, 80, 66, [12, 12, 4, 4]);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(30, 77, 59, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-36, -68); ctx.lineTo(36, -68); ctx.stroke();

  // Cab front
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.roundRect(-36, -60, 72, 45, 7);
  ctx.fill(); ctx.stroke();

  // Glass windshield
  const tg = ctx.createLinearGradient(0, -55, 0, -35);
  tg.addColorStop(0, '#628B9C');
  tg.addColorStop(1, '#2D4652');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.roundRect(-28, -55, 56, 19, 4);
  ctx.fill(); ctx.stroke();

  // Headlights & chrome bumper
  for (const hx of [-23, 23]) {
    ctx.fillStyle = '#FFF0B8';
    ctx.strokeStyle = '#1D2520';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(hx, -26, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#D5CEBC';
  ctx.fillRect(-37, -18, 74, 5);
}

function drawRoadCart(ctx) {
  drawGroundShadow(ctx, 42, 9.5);
  ctx.fillStyle = '#26201B';
  ctx.strokeStyle = '#D9C49B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-31, -14, 5.2, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(31, -14, 5.2, 14, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Wooden slatted cart box
  ctx.fillStyle = '#A86E3B';
  ctx.strokeStyle = '#3B2312';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-37, -38, 74, 24, 4);
  ctx.fill(); ctx.stroke();

  // Pyramid of vibrant mangoes, watermelons & clay pitchers
  const produce = [
    [-22, -43, 10, '#C96838'],
    [-4, -46, 11.5, '#B8402F'],
    [16, -43, 10.5, '#4A8C43'],
    [-12, -56, 9, '#F2B830'],
    [6, -56, 9.5, '#D99B26']
  ];
  for (const [px, py, pr, col] of produce) {
    ctx.fillStyle = col;
    ctx.strokeStyle = '#3B2312';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function drawPothole(ctx) {
  // Cracked jagged outer asphalt lip
  ctx.fillStyle = '#6E5A44';
  ctx.beginPath();
  ctx.moveTo(-36, -1); ctx.lineTo(-24, -12); ctx.lineTo(0, -14); ctx.lineTo(25, -11);
  ctx.lineTo(38, 0); ctx.lineTo(24, 11); ctx.lineTo(-2, 12); ctx.lineTo(-26, 9);
  ctx.closePath();
  ctx.fill();
  // Deep exposed mud cavity
  ctx.fillStyle = '#2B2017';
  ctx.beginPath();
  ctx.ellipse(0, -1, 27, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tiny reflective rainwater pool inside
  ctx.fillStyle = 'rgba(98, 148, 174, 0.45)';
  ctx.beginPath();
  ctx.ellipse(3, -1, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFallenBranch(ctx) {
  drawGroundShadow(ctx, 39, 7.5);
  ctx.strokeStyle = '#4F3019';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, -6);
  ctx.quadraticCurveTo(0, -16, 36, -5);
  ctx.stroke();
  ctx.strokeStyle = '#754C2A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, -8); ctx.quadraticCurveTo(0, -15, 28, -7);
  ctx.stroke();

  ctx.strokeStyle = '#4F3019';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, -10); ctx.lineTo(-20, -25);
  ctx.moveTo(10, -10); ctx.lineTo(23, -24);
  ctx.stroke();

  // Layered 3-shade leaf clusters with sunlit highlights
  const leaves = [[-24, -24, '#2E6E35'], [-12, -23, '#468E40'], [18, -24, '#2E6E35'], [28, -16, '#58A348'], [0, -19, '#468E40']];
  for (const [lx, ly, col] of leaves) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 11.5, 6.5, lx * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoadBarrier(ctx) {
  drawGroundShadow(ctx, 41, 8);
  // Sturdy bamboo/iron A-frame legs
  ctx.strokeStyle = '#252825';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.lineTo(-28, -36);
  ctx.moveTo(30, 0); ctx.lineTo(28, -36);
  ctx.stroke();

  // Striped retro hazard plank
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-40, -39, 80, 18, 4);
  ctx.clip();
  ctx.fillStyle = '#F4E7CE';
  ctx.fillRect(-40, -39, 80, 18);
  ctx.fillStyle = '#B83D2D';
  for (let x = -50; x < 50; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, -39); ctx.lineTo(x + 11, -39); ctx.lineTo(x + 2, -21); ctx.lineTo(x - 9, -21);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-40, -39, 80, 18, 4);
  ctx.stroke();

  // Blinking amber warning lantern perched on top!
  const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.01);
  const lg = ctx.createRadialGradient(0, -47, 1, 0, -47, 16);
  lg.addColorStop(0, `rgba(255, 198, 72, ${0.8 * pulse})`);
  lg.addColorStop(1, 'rgba(255, 198, 72, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(0, -47, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F2C94C';
  ctx.strokeStyle = '#1E2420';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, -47, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function drawPuddle(ctx, time) {
  const wg = ctx.createRadialGradient(0, -2, 6, 0, -1, 40);
  wg.addColorStop(0, 'rgba(130, 184, 208, 0.72)');
  wg.addColorStop(0.7, 'rgba(66, 112, 136, 0.62)');
  wg.addColorStop(1, 'rgba(42, 74, 92, 0.35)');
  ctx.fillStyle = wg;
  ctx.strokeStyle = 'rgba(210, 238, 250, 0.68)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, -1, 39, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Two staggered rain ripples
  for (let i = 0; i < 2; i++) {
    const rp = (time * 0.9 + i * 0.5) % 1;
    ctx.strokeStyle = `rgba(235, 248, 255, ${(1 - rp) * 0.65})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(i === 0 ? -8 : 10, -1, 4 + rp * 20, 1.5 + rp * 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Small 4-point star sparkle helper */
function drawSparkleStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}

/** Draw Colorful, Glossy, Sparkling Taka Coins & Rare Rainbow-Gold Star Tokens */
export function drawCoin(ctx, coin, time = 0) {
  const { kind = 'taka', phase = 0 } = coin;
  const spinX = Math.abs(Math.cos(time * 4.2 + phase));
  const hover = Math.sin(time * 5.2 + phase) * 4.8;
  const r = kind === 'golden' ? 21 : kind === 'bonus' ? 18 : 15.8;

  // Vibrant distinctive color themes for each coin tier
  const theme = kind === 'golden'
    ? {
        glow: 'rgba(255, 224, 92, 0.56)',
        glow2: 'rgba(255, 118, 178, 0.28)',
        rim: '#7A3800',
        edge: '#FFAE19',
        c1: '#FFFFFF',
        c2: '#FFF066',
        c3: '#FF9924',
        c4: '#F04E8E',
        innerRing: '#FFFBE0',
        symbol: '#6E2600'
      }
    : kind === 'bonus'
      ? {
          glow: 'rgba(255, 92, 152, 0.44)',
          glow2: 'rgba(255, 200, 72, 0.22)',
          rim: '#6B133A',
          edge: '#FFE066',
          c1: '#FFE2F0',
          c2: '#FF5C98',
          c3: '#D9266B',
          c4: '#8C144A',
          innerRing: '#FFE97D',
          symbol: '#FFF7B8'
        }
      : {
          glow: 'rgba(255, 214, 68, 0.42)',
          glow2: 'rgba(66, 232, 208, 0.16)',
          rim: '#6B3F04',
          edge: '#FFF4A3',
          c1: '#FFFCE0',
          c2: '#FFD83B',
          c3: '#F29F18',
          c4: '#C96A08',
          innerRing: '#FFF6C8',
          symbol: '#542D02'
        };

  ctx.save();
  // Tinted glossy ground reflection shadow
  ctx.fillStyle = kind === 'bonus' ? 'rgba(130, 22, 68, 0.26)' : 'rgba(16, 26, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, r * 0.78 * (0.65 + spinX * 0.35), 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -19 + hover);

  // Outer multi-color glowing halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.65);
  halo.addColorStop(0, theme.glow);
  halo.addColorStop(0.55, theme.glow2);
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Rotating sparkle star around rare/bonus coins
  if (kind !== 'taka' || Math.sin(time * 5 + phase) > 0.2) {
    const sa = time * (kind === 'golden' ? 3.2 : 2.1) + phase;
    drawSparkleStar(
      ctx,
      Math.cos(sa) * (r + 6),
      Math.sin(sa) * (r * 0.85 + 4),
      kind === 'golden' ? 6.5 : 4.8,
      kind === 'bonus' ? '#FFE97D' : '#FFFFFF'
    );
    if (kind === 'golden') {
      drawSparkleStar(
        ctx,
        Math.cos(sa + Math.PI) * (r + 7),
        Math.sin(sa + Math.PI) * (r * 0.85 + 4),
        5.6,
        '#7CF7E8'
      );
    }
  }

  // 3D Coin body thickness lip during spin
  const sx = Math.max(0.3, spinX);
  ctx.save();
  ctx.scale(sx, 1);

  ctx.fillStyle = theme.edge;
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(2.2, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rich glossy radial face gradient
  const face = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.1, 0, 0, r * 1.05);
  face.addColorStop(0, theme.c1);
  face.addColorStop(0.28, theme.c2);
  face.addColorStop(0.72, theme.c3);
  face.addColorStop(1, theme.c4);
  ctx.fillStyle = face;
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Embossed jewel inner ring
  ctx.strokeStyle = theme.innerRing;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp Bengali Taka (`৳`) / Star symbol with tiny shine offset
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = `800 ${Math.round(r * 1.12)}px "Hind Siliguri", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kind === 'golden' ? '★' : '৳', 0.8, 2.2);

  ctx.fillStyle = theme.symbol;
  ctx.fillText(kind === 'golden' ? '★' : '৳', 0, 0.8);

  // Glossy curved upper glass highlight reflection
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, -r * 0.4, r * 0.46, r * 0.22, -0.45, 0, Math.PI * 2);
  ctx.fill();

  // Bright sweeping diagonal glint bar
  const sheenPos = ((time * 1.3 + phase) % 2.4) - 1.2;
  if (sheenPos > -0.6 && sheenPos < 0.6) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.translate(sheenPos * r * 1.8, 0);
    ctx.rotate(-0.45);
    ctx.fillRect(-3.5, -r * 1.4, 7, r * 2.8);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

/** Draw Glossy Jewel Power-Up Pickups on road (with extra-shiny `সুরক্ষা ঢাল`!) */
export function drawPowerup(ctx, pu, time = 0) {
  const palettes = {
    speed:      { c1: '#FFE08A', c2: '#FF5A36', c3: '#A81C14', rim: '#FFE670', glow: 'rgba(255, 112, 62, 0.52)' },
    magnet:     { c1: '#B3F2FF', c2: '#1C8CE6', c3: '#10448A', rim: '#A3F0FF', glow: 'rgba(56, 178, 255, 0.5)' },
    shield:     { c1: '#E6FFF9', c2: '#14D4C4', c3: '#096B6B', rim: '#99FFF4', glow: 'rgba(64, 244, 224, 0.66)' },
    slow:       { c1: '#F0D9FF', c2: '#8F5CE6', c3: '#441C85', rim: '#E2BFFF', glow: 'rgba(155, 102, 255, 0.5)' },
    multiplier: { c1: '#FFF8B8', c2: '#FFB81C', c3: '#B85A00', rim: '#FFE97D', glow: 'rgba(255, 200, 48, 0.58)' }
  };
  const c = palettes[pu.kind] || palettes.shield;
  const hover = Math.sin(time * 4.5 + pu.phase) * 5.2;
  const isShield = pu.kind === 'shield';

  ctx.save();
  // Ground shadow
  ctx.fillStyle = isShield ? 'rgba(10, 92, 92, 0.34)' : 'rgba(18, 28, 22, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, isShield ? 21 : 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -25 + hover);

  // Lush radiant outer aura halo
  const auraR = isShield ? 38 : 32;
  const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, auraR);
  aura.addColorStop(0, c.glow);
  aura.addColorStop(0.6, isShield ? 'rgba(120, 255, 240, 0.24)' : 'rgba(255, 255, 255, 0.1)');
  aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Outer rotating glowing ring(s)
  ctx.save();
  ctx.rotate(time * (isShield ? 2.6 : 2.1));
  ctx.strokeStyle = c.rim;
  ctx.lineWidth = isShield ? 3 : 2.4;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, isShield ? 27 : 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  if (isShield) {
    ctx.save();
    ctx.rotate(-time * 1.8);
    ctx.strokeStyle = 'rgba(255, 232, 130, 0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Glossy jewel-sphere badge
  const br = isShield ? 22 : 19.5;
  const badgeGrad = ctx.createRadialGradient(-br * 0.35, -br * 0.38, 2, 0, 0, br * 1.05);
  badgeGrad.addColorStop(0, c.c1);
  badgeGrad.addColorStop(0.42, c.c2);
  badgeGrad.addColorStop(1, c.c3);
  ctx.fillStyle = badgeGrad;
  ctx.strokeStyle = c.rim;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle dark inner rim contrast
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, br - 3.2, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp luminous vector emblem inside
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pu.kind === 'speed') {
    ctx.beginPath();
    ctx.moveTo(2, -10.5);
    ctx.lineTo(-6.5, 1);
    ctx.lineTo(1, 1);
    ctx.lineTo(-2, 10.5);
    ctx.lineTo(7.5, -2);
    ctx.lineTo(0, -2);
    ctx.closePath();
    ctx.fill();
  } else if (pu.kind === 'magnet') {
    ctx.beginPath();
    ctx.arc(0, 2, 7.5, Math.PI, 0, false);
    ctx.lineTo(7.5, -7);
    ctx.moveTo(-7.5, 2);
    ctx.lineTo(-7.5, -7);
    ctx.stroke();
  } else if (pu.kind === 'shield') {
    // Faceted 3D gleaming shield crest (`সুরক্ষা ঢাল`)
    const sg = ctx.createLinearGradient(-10, -11, 10, 11);
    sg.addColorStop(0, '#FFFFFF');
    sg.addColorStop(0.55, '#BDFEF7');
    sg.addColorStop(1, '#FFF1A6');
    ctx.fillStyle = sg;
    ctx.strokeStyle = '#074C4C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(10.5, -7);
    ctx.lineTo(9.2, 3.2);
    ctx.quadraticCurveTo(0, 12.8, 0, 12.8);
    ctx.quadraticCurveTo(0, 12.8, -9.2, 3.2);
    ctx.lineTo(-10.5, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright vertical facet & checkmark cross gleam
    ctx.fillStyle = 'rgba(20, 212, 196, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8.5, -6);
    ctx.lineTo(7.4, 2.5);
    ctx.lineTo(0, 10.6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#096B6B';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0.5);
    ctx.lineTo(-1, 3.8);
    ctx.lineTo(4.6, -3.2);
    ctx.stroke();
  } else if (pu.kind === 'slow') {
    ctx.beginPath();
    ctx.arc(0, 0, 8.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -4.8);
    ctx.lineTo(0, 0.5);
    ctx.lineTo(4.4, 3.2);
    ctx.stroke();
  } else {
    ctx.font = '800 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2×', 0, 1);
  }

  // Glossy spherical glass dome highlight reflection
  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.beginPath();
  ctx.ellipse(-br * 0.25, -br * 0.46, br * 0.5, br * 0.22, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling orbiting star sparkles
  const spA = time * 2.8 + pu.phase;
  drawSparkleStar(ctx, Math.cos(spA) * (br + 7), Math.sin(spA) * (br + 4), isShield ? 6.5 : 4.5, '#FFFFFF');
  if (isShield) {
    drawSparkleStar(ctx, Math.cos(spA + 2.1) * (br + 8), Math.sin(spA + 2.1) * (br + 5), 5.5, '#FFE97D');
    drawSparkleStar(ctx, Math.cos(spA + 4.2) * (br + 7), Math.sin(spA + 4.2) * (br + 4), 5.0, '#8CFFF4');
  }

  ctx.restore();
}

/** Glossy colorful inline SVG markup for UI icons (power-ups, HUD, how-to) */
export function getPowerupSVG(kind, size = 20) {
  const map = {
    speed: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><defs><linearGradient id="spG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF07A"/><stop offset="100%" stop-color="#FF5A36"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#spG)" stroke="#7A180D" stroke-width="1.4"/><path d="M13 4.5L6.5 13h5l-1 6.5 7-8.5h-5l.5-6.5z" fill="#FFFDF0" stroke="#7A180D" stroke-width="1" stroke-linejoin="round"/></svg>`,
    magnet: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><defs><linearGradient id="mgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9BEBFF"/><stop offset="100%" stop-color="#1473C9"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#mgG)" stroke="#0C386E" stroke-width="1.4"/><path d="M7.5 6.5v5.5a4.5 4.5 0 009 0V6.5h-2.8V12a1.7 1.7 0 01-3.4 0V6.5H7.5z" fill="#FFFFFF"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><defs><linearGradient id="shBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#B8FFF5"/><stop offset="48%" stop-color="#14D4C4"/><stop offset="100%" stop-color="#076B6B"/></linearGradient><linearGradient id="shCr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#FFE98A"/></linearGradient></defs><circle cx="12" cy="12" r="10.8" fill="url(#shBg)" stroke="#99FFF4" stroke-width="1.5"/><path d="M12 4.2l6.2 2.9v4.8c0 3.9-2.6 6.8-6.2 7.8-3.6-1-6.2-3.9-6.2-7.8V7.1L12 4.2z" fill="url(#shCr)" stroke="#084C4C" stroke-width="1.2"/><path d="M9.6 12.1l1.7 1.8 3.3-3.6" fill="none" stroke="#096B6B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="8.6" cy="7.2" rx="3.4" ry="1.4" transform="rotate(-25 8.6 7.2)" fill="rgba(255,255,255,0.65)"/></svg>`,
    slow: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><defs><linearGradient id="slG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E7C9FF"/><stop offset="100%" stop-color="#6B38C9"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#slG)" stroke="#381873" stroke-width="1.4"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#FFFFFF" stroke-width="1.8"/><path d="M12 8.2v4l2.8 2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    multiplier: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><defs><linearGradient id="muG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF5A3"/><stop offset="100%" stop-color="#E88612"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#muG)" stroke="#7A3E00" stroke-width="1.4"/><text x="12" y="15.8" text-anchor="middle" font-size="10.5" font-weight="800" fill="#5E2900">2×</text></svg>`
  };
  return map[kind] || map.shield;
}

export function getModeSVG(modeId, size = 20) {
  const map = {
    endless: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path d="M4 12c0-2.5 2-4 4-4s3.5 2 4 4 2 4 4 4 4-1.5 4-4-2-4-4-4-3.5 2-4 4-2 4-4 4-4-1.5-4-4z" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`,
    time: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9 3h6M12 9v4l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    collector: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">৳</text></svg>`,
    tour: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1113 0C18.5 15.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="10.5" r="2.2" fill="currentColor"/></svg>`
  };
  return map[modeId] || map.endless;
}

/** Draw a HIGHLIGHTED waving Dhaka passenger waiting on the road ("যাত্রী নিন!") */
export function drawPassengerPickup(ctx, time = 0, variant = 0) {
  const shirts = ['#2A8C82', '#C94230', '#E0A426', '#2B6EC2'];
  const shirt = shirts[variant % shirts.length];
  const wave = Math.sin(time * 9.5) * 0.45;
  const rp = (time * 1.6) % 1;

  ctx.save();
  // Vertical golden beacon beam so players spot waiting passengers instantly!
  const beam = ctx.createLinearGradient(0, -155, 0, 4);
  beam.addColorStop(0, 'rgba(255, 232, 102, 0)');
  beam.addColorStop(0.65, 'rgba(255, 224, 92, 0.28)');
  beam.addColorStop(1, 'rgba(255, 224, 92, 0.45)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.lineTo(-16, -155);
  ctx.lineTo(16, -155);
  ctx.lineTo(26, 2);
  ctx.closePath();
  ctx.fill();

  // Pulsing bright gold pickup pad
  ctx.fillStyle = 'rgba(255, 218, 72, 0.42)';
  ctx.beginPath(); ctx.ellipse(0, 1, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255, 238, 120, ${(1 - rp) * 0.98})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(0, 1, 20 + rp * 26, 7 + rp * 9, 0, 0, Math.PI * 2); ctx.stroke();

  // Legs
  ctx.fillStyle = '#243038';
  ctx.fillRect(-8, -24, 7, 24);
  ctx.fillRect(1, -24, 7, 24);
  // Torso (bright kurta/shirt)
  ctx.fillStyle = shirt;
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-13, -50, 26, 29, 7); ctx.fill(); ctx.stroke();
  // Both waving welcoming arms
  ctx.save();
  ctx.translate(11, -43);
  ctx.rotate(-0.95 + wave);
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -11); ctx.stroke();
  ctx.fillStyle = '#8A5A3C';
  ctx.beginPath(); ctx.arc(17, -12, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Head
  ctx.fillStyle = '#8A5A3C';
  ctx.beginPath(); ctx.arc(0, -60, 9.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1B1917';
  ctx.beginPath(); ctx.arc(0, -62.5, 8.8, Math.PI, Math.PI * 2); ctx.fill();

  // HIGHLIGHTED golden callout sign: "যাত্রী নিন!"
  const bob = Math.sin(time * 6) * 3;
  ctx.save();
  ctx.translate(0, -96 + bob);
  ctx.fillStyle = '#FFD93D';
  ctx.strokeStyle = '#123026';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.roundRect(-38, -14, 76, 26, 9); ctx.fill(); ctx.stroke();
  // Pointer triangle
  ctx.fillStyle = '#FFD93D';
  ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(6, 12); ctx.lineTo(0, 19); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#123026';
  ctx.font = '800 11.5px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('যাত্রী নিন!', 0, -0.5);
  ctx.restore();
  ctx.restore();
}

/** Draw HIGHLIGHTED glowing emerald-gold drop-off Stopage & Vara beacon */
export function drawDropoffStop(ctx, time = 0, label = 'গুলিস্তান') {
  const rp = (time * 1.65) % 1;
  ctx.save();

  // Vertical bright emerald beacon beam
  const beam = ctx.createLinearGradient(0, -175, 0, 4);
  beam.addColorStop(0, 'rgba(64, 244, 200, 0)');
  beam.addColorStop(0.6, 'rgba(46, 224, 180, 0.28)');
  beam.addColorStop(1, 'rgba(255, 226, 92, 0.45)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-36, 2);
  ctx.lineTo(-22, -175);
  ctx.lineTo(22, -175);
  ctx.lineTo(36, 2);
  ctx.closePath();
  ctx.fill();

  // Luminous landing zone pad
  ctx.fillStyle = 'rgba(28, 212, 168, 0.42)';
  ctx.beginPath(); ctx.ellipse(0, 1, 38, 12.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255, 236, 112, ${(1 - rp) * 0.98})`;
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(0, 1, 24 + rp * 30, 8 + rp * 10, 0, 0, Math.PI * 2); ctx.stroke();

  // Twin brass sign poles
  ctx.strokeStyle = '#123026';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-42, 0); ctx.lineTo(-42, -64);
  ctx.moveTo(42, 0); ctx.lineTo(42, -64);
  ctx.stroke();

  // Main bright Stopage Board (wide enough for all Bengali stop names!)
  const bob = Math.sin(time * 5) * 2.5;
  ctx.save();
  ctx.translate(0, -80 + bob);
  ctx.fillStyle = '#0F6B56';
  ctx.strokeStyle = '#FFE259';
  ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.roundRect(-64, -20, 128, 42, 10); ctx.fill(); ctx.stroke();

  // Top stop name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 11.5px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`স্টপেজ: ${label}`, 0, -6);

  // Highlighted gold Vara tag below
  ctx.fillStyle = '#FFE259';
  ctx.beginPath(); ctx.roundRect(-38, 4, 76, 15, 6); ctx.fill();
  ctx.fillStyle = '#123026';
  ctx.font = '800 9.5px "Hind Siliguri", sans-serif';
  ctx.fillText('ভাড়া +৳১০', 0, 11.5);
  ctx.restore();

  ctx.restore();
}
