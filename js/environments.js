/**
 * Five authentic 1990s Bangladesh environments with distinct palettes,
 * parallax horizons, animated clouds/birds, road surfaces, and roadside props.
 */

export const ENVIRONMENTS = [
  {
    id: 'dhaka',
    skyTop: '#6A9DB8',
    skyMid: '#CBB191',
    skyBottom: '#E9C99D',
    sunColor: '#FFE2A1',
    horizonFill: '#8F5B42',
    groundFar: '#A37752',
    groundNear: '#856041',
    roadBase: '#4E4742',
    roadAlt: '#47403B',
    shoulder: '#B5895A',
    laneMark: '#EBD39C',
    curbA: '#B8402F',
    curbB: '#F4E7CE',
    cloudColor: 'rgba(255, 241, 214, 0.72)',
    weather: 'none',
    props: ['brickShop', 'teaStall', 'potteryStall', 'lamp', 'bannerPole', 'jamdaniStall'],
    trafficWeights: {
      bus: 1.4, cng: 2.2, rickshaw: 2.6, bicycle: 1.4,
      van: 1.4, delivery: 1.1, cart: 1.3, pothole: 1.0,
      branch: 0.4, barrier: 0.9, puddle: 0.5
    }
  },
  {
    id: 'village',
    skyTop: '#5E9EC4',
    skyMid: '#A8D0DF',
    skyBottom: '#F1E2B8',
    sunColor: '#FFF0B8',
    horizonFill: '#3F6E42',
    groundFar: '#6C9B48',
    groundNear: '#58863A',
    roadBase: '#7D6A54',
    roadAlt: '#74614C',
    shoulder: '#A98A61',
    laneMark: '#E6D6AE',
    curbA: '#6E8F43',
    curbB: '#B79C70',
    cloudColor: 'rgba(255, 252, 240, 0.84)',
    weather: 'leaves',
    props: ['coconutTree', 'mudHouse', 'bambooFence', 'bananaTree', 'potteryStall'],
    trafficWeights: {
      bus: 0.7, cng: 1.0, rickshaw: 2.2, bicycle: 2.4,
      van: 2.0, delivery: 0.6, cart: 1.6, pothole: 1.4,
      branch: 1.5, barrier: 0.5, puddle: 0.7
    }
  },
  {
    id: 'bazaar',
    skyTop: '#58839E',
    skyMid: '#D1A07C',
    skyBottom: '#F0B67D',
    sunColor: '#FFD17D',
    horizonFill: '#6E4738',
    groundFar: '#8E684A',
    groundNear: '#74543B',
    roadBase: '#4A4340',
    roadAlt: '#423B38',
    shoulder: '#A8825C',
    laneMark: '#F2CA74',
    curbA: '#D99B26',
    curbB: '#1E4D3B',
    cloudColor: 'rgba(255, 224, 186, 0.65)',
    weather: 'none',
    props: ['bazaarShop', 'cinemaBoard', 'potteryStall', 'jamdaniStall', 'teaStall', 'lamp'],
    trafficWeights: {
      bus: 1.2, cng: 2.0, rickshaw: 2.5, bicycle: 1.8,
      van: 1.7, delivery: 1.3, cart: 2.0, pothole: 1.1,
      branch: 0.3, barrier: 1.1, puddle: 0.5
    }
  },
  {
    id: 'rainy',
    skyTop: '#4A6173',
    skyMid: '#6E8594',
    skyBottom: '#98AEB9',
    sunColor: '#C9D6DC',
    horizonFill: '#3D5259',
    groundFar: '#466151',
    groundNear: '#3A5246',
    roadBase: '#333C42',
    roadAlt: '#2C343A',
    shoulder: '#615C54',
    laneMark: '#C8D3D6',
    curbA: '#2A8C82',
    curbB: '#CFD8DC',
    cloudColor: 'rgba(110, 128, 140, 0.72)',
    weather: 'rain',
    props: ['umbrellaStall', 'lamp', 'coconutTree', 'brickShop'],
    trafficWeights: {
      bus: 1.5, cng: 2.3, rickshaw: 2.0, bicycle: 1.0,
      van: 1.2, delivery: 1.1, cart: 0.8, pothole: 1.5,
      branch: 1.2, barrier: 0.9, puddle: 2.6
    }
  },
  {
    id: 'highway',
    skyTop: '#6C8AA8',
    skyMid: '#D8B185',
    skyBottom: '#F5C77E',
    sunColor: '#FFE090',
    horizonFill: '#3C5B3F',
    groundFar: '#6C8A4B',
    groundNear: '#58743B',
    roadBase: '#454341',
    roadAlt: '#3E3C3A',
    shoulder: '#B59064',
    laneMark: '#F2DC9B',
    curbA: '#F4E7CE',
    curbB: '#1E4D3B',
    cloudColor: 'rgba(255, 232, 195, 0.76)',
    weather: 'leaves',
    props: ['milestone', 'teaStall', 'coconutTree', 'highwayBillboard'],
    trafficWeights: {
      bus: 2.4, cng: 1.6, rickshaw: 1.2, bicycle: 1.0,
      van: 1.4, delivery: 2.1, cart: 0.7, pothole: 1.0,
      branch: 0.9, barrier: 1.3, puddle: 0.4
    }
  }
];

export function getEnvironmentById(id) {
  return ENVIRONMENTS.find((e) => e.id === id) || ENVIRONMENTS[0];
}

export function drawSkyAndHorizon(ctx, env, w, horizonY, time, playerOffset = 0, quality = 'high') {
  // Gradient sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, env.skyTop);
  sky.addColorStop(0.58, env.skyMid);
  sky.addColorStop(1, env.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizonY + 2);

  // Retro warm sun / overcast glow
  const sunX = w * 0.72 - playerOffset * 12;
  const sunY = horizonY * 0.46;
  const sunR = Math.min(w, horizonY * 2) * 0.085;
  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.8);
  glow.addColorStop(0, env.sunColor);
  glow.addColorStop(1, 'rgba(255, 232, 165, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = env.sunColor;
  ctx.globalAlpha = env.weather === 'rain' ? 0.35 : 0.88;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Animated parallax clouds
  const cloudCount = quality === 'low' ? 3 : 6;
  ctx.fillStyle = env.cloudColor;
  for (let i = 0; i < cloudCount; i++) {
    const speed = 6 + (i % 3) * 4;
    const cx = ((i * (w / cloudCount) * 1.35 + time * speed - playerOffset * 18) % (w + 180) + (w + 180)) % (w + 180) - 90;
    const cy = horizonY * (0.2 + (i % 3) * 0.16);
    const cw = 36 + (i % 4) * 14;
    ctx.beginPath();
    ctx.arc(cx, cy, cw * 0.42, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.42, cy - cw * 0.14, cw * 0.48, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.9, cy, cw * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flying birds (silhouettes)
  if (quality !== 'low') {
    ctx.strokeStyle = env.weather === 'rain' ? 'rgba(40,52,60,0.45)' : 'rgba(55,42,30,0.55)';
    ctx.lineWidth = 1.6;
    const birdCount = env.id === 'village' ? 5 : 3;
    for (let i = 0; i < birdCount; i++) {
      const bx = ((i * 210 + time * (22 + i * 3)) % (w + 100)) - 50;
      const by = horizonY * (0.24 + (i % 3) * 0.11) + Math.sin(time * 2.2 + i) * 5;
      const flap = Math.sin(time * 7 + i * 2) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by + flap);
      ctx.stroke();
    }

    // Colorful traditional Bengali kites (`ঘুড়ি`) soaring in dry-sky areas!
    if (env.id === 'dhaka' || env.id === 'village' || env.id === 'bazaar') {
      const kites = [
        { xFrac: 0.22, yFrac: 0.26, col: '#B8402F', tail: '#F2C94C' },
        { xFrac: 0.44, yFrac: 0.19, col: '#2A8C82', tail: '#F4E7CE' }
      ];
      for (let i = 0; i < kites.length; i++) {
        const k = kites[i];
        const kx = w * k.xFrac + Math.sin(time * 1.1 + i * 2) * 26 - playerOffset * 20;
        const ky = horizonY * k.yFrac + Math.cos(time * 1.4 + i) * 9;
        // String curve
        ctx.strokeStyle = 'rgba(244, 231, 206, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(kx, ky + 6);
        ctx.quadraticCurveTo(kx - 14, ky + 44, kx - 26, horizonY + 4);
        ctx.stroke();
        // Diamond kite
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(Math.sin(time * 2.1 + i) * 0.22);
        ctx.fillStyle = k.col;
        ctx.strokeStyle = '#F2C94C';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -11); ctx.lineTo(10, 0); ctx.lineTo(0, 11); ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Tail streamer
        ctx.strokeStyle = k.tail;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 11);
        ctx.quadraticCurveTo(6, 17, -4 + Math.sin(time * 7 + i) * 3, 25);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Distant Bangladesh silhouette skyline (parallax!)
  ctx.save();
  ctx.fillStyle = env.horizonFill;
  const shift = -playerOffset * 28;
  ctx.translate(shift, horizonY);
  if (env.id === 'dhaka' || env.id === 'bazaar') {
    // Low old-town roofs, domes & water towers
    const segW = 86;
    const count = Math.ceil(w / segW) + 3;
    for (let i = -1; i < count; i++) {
      const x = i * segW;
      const bh = 22 + ((i * 37) % 34 + 34) % 34;
      ctx.fillRect(x, -bh, segW - 6, bh + 2);
      if (i % 5 === 0) {
        // Classic mosque dome silhouette
        ctx.beginPath();
        ctx.arc(x + 36, -bh, 16, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x + 34.5, -bh - 22, 3, 8);
      } else if (i % 4 === 1) {
        ctx.fillRect(x + 14, -bh - 10, 12, 10);
      }
    }
  } else {
    // Rolling rural treeline with coconut palm silhouettes
    ctx.beginPath();
    ctx.moveTo(-120, 4);
    for (let x = -120; x <= w + 160; x += 48) {
      const h = 14 + Math.abs(Math.sin(x * 0.025 + 1.2)) * 18;
      ctx.lineTo(x, -h);
    }
    ctx.lineTo(w + 160, 4);
    ctx.closePath();
    ctx.fill();

    // Distant palms
    for (let x = 20; x < w + 80; x += 130) {
      const px = x;
      ctx.fillRect(px - 1.5, -46, 3, 38);
      ctx.beginPath();
      ctx.ellipse(px - 9, -46, 10, 3, -0.35, 0, Math.PI * 2);
      ctx.ellipse(px + 9, -46, 10, 3, 0.35, 0, Math.PI * 2);
      ctx.ellipse(px, -49, 9, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draw roadside props flanking the highway/street.
 * Side: -1 (left) or +1 (right). Anchor (0, 0) is ground contact base.
 */
export function drawRoadsideProp(ctx, propType, side, variant, time) {
  ctx.save();
  // Mirror inward-facing signs only when appropriate; keep text readable!
  const flip = side < 0 ? 1 : -1;

  switch (propType) {
    case 'brickShop':
      drawBrickShop(ctx, side, variant);
      break;
    case 'teaStall':
      drawTeaStall(ctx, side, variant, time);
      break;
    case 'bazaarShop':
      drawBazaarShop(ctx, side, variant, time);
      break;
    case 'cinemaBoard':
      drawCinemaBoard(ctx, variant);
      break;
    case 'coconutTree':
      drawCoconutTree(ctx, flip, time, variant);
      break;
    case 'bananaTree':
      drawBananaTree(ctx, flip, variant);
      break;
    case 'mudHouse':
      drawMudHouse(ctx, side, variant);
      break;
    case 'bambooFence':
      drawBambooFence(ctx);
      break;
    case 'lamp':
      drawStreetLamp(ctx, flip, time);
      break;
    case 'bannerPole':
      drawBannerPole(ctx, flip, variant, time);
      break;
    case 'umbrellaStall':
      drawUmbrellaStall(ctx, variant);
      break;
    case 'milestone':
      drawMilestone(ctx, variant);
      break;
    case 'highwayBillboard':
      drawHighwayBillboard(ctx, variant);
      break;
    case 'potteryStall':
      drawPotteryStall(ctx, side, variant);
      break;
    case 'jamdaniStall':
      drawJamdaniStall(ctx, side, variant, time);
      break;
    default:
      drawCoconutTree(ctx, flip, time, variant);
  }
  ctx.restore();
}

function drawBrickShop(ctx, side, variant) {
  const walls = ['#B05A3E', '#C98A54', '#A64D3E', '#8F6A52'];
  const signColors = ['#1E4D3B', '#B8402F', '#235A8C'];
  const labels = ['চা স্টল', 'বই ঘর', 'সেলুন', 'বেকারি'];
  const w = 112;
  const h = 118 + (variant % 2) * 32;
  const x = side < 0 ? -w : 0;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(20, 18, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 3, w * 0.54, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = walls[variant % walls.length];
  ctx.strokeStyle = '#2A1D16';
  ctx.lineWidth = 2.4;
  ctx.fillRect(x, -h, w, h);
  ctx.strokeRect(x, -h, w, h);

  // Subtle brick lines
  ctx.strokeStyle = 'rgba(42, 29, 22, 0.16)';
  ctx.lineWidth = 1.4;
  for (let y = -h + 18; y < -12; y += 16) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + w - 4, y);
    ctx.stroke();
  }

  // Tin awning
  ctx.fillStyle = '#2A8C82';
  ctx.beginPath();
  ctx.moveTo(x - 4, -52);
  ctx.lineTo(x + w + 4, -52);
  ctx.lineTo(x + w + 8, -40);
  ctx.lineTo(x - 8, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#14241D';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Shopfront interior
  ctx.fillStyle = '#332419';
  ctx.fillRect(x + 12, -40, w - 24, 40);
  ctx.fillStyle = '#E8B858';
  ctx.fillRect(x + 18, -34, w - 36, 12);

  // Vintage Bengali Signboard
  ctx.fillStyle = signColors[variant % signColors.length];
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 2.2;
  ctx.fillRect(x + 8, -80, w - 16, 24);
  ctx.strokeRect(x + 8, -80, w - 16, 24);
  ctx.fillStyle = '#F4E7CE';
  ctx.font = 'bold 13px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labels[variant % labels.length], x + w / 2, -67.5);

  // Upper floor shutter windows
  if (h > 120) {
    ctx.fillStyle = '#2C5C4A';
    ctx.fillRect(x + 18, -h + 20, 22, 28);
    ctx.fillRect(x + w - 40, -h + 20, 22, 28);
  }
}

function drawTeaStall(ctx, side, variant, time) {
  const w = 96;
  const x = side < 0 ? -w : 0;
  // Ground contact shadow
  ctx.fillStyle = 'rgba(20, 18, 12, 0.26)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 3, w * 0.54, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bamboo poles
  ctx.strokeStyle = '#7A5934';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 8, 0);
  ctx.lineTo(x + 8, -68);
  ctx.moveTo(x + w - 8, 0);
  ctx.lineTo(x + w - 8, -68);
  ctx.stroke();
  // Slanted tin roof
  ctx.fillStyle = variant % 2 === 0 ? '#7D6A54' : '#3C6E63';
  ctx.strokeStyle = '#1E2420';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, -66);
  ctx.lineTo(x + w + 6, -74);
  ctx.lineTo(x + w + 10, -60);
  ctx.lineTo(x - 10, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sign banner
  ctx.fillStyle = '#B8402F';
  ctx.fillRect(x + 10, -82, w - 20, 17);
  ctx.fillStyle = '#F2C94C';
  ctx.font = 'bold 11px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('মামার চা', x + w / 2, -73);
  // Counter + warm hanging bulb
  ctx.fillStyle = '#6E4B32';
  ctx.fillRect(x + 6, -26, w - 12, 26);
  ctx.fillStyle = '#F4E7CE';
  ctx.fillRect(x + 10, -28, w - 20, 4);
  // Hanging bulb glow
  const flicker = 0.72 + Math.sin(time * 8 + variant) * 0.14;
  ctx.fillStyle = `rgba(255, 224, 128, ${flicker})`;
  ctx.beginPath();
  ctx.arc(x + w / 2, -46, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // Ketli silhouette
  ctx.fillStyle = '#B8C0C2';
  ctx.beginPath();
  ctx.arc(x + w / 2, -33, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBazaarShop(ctx, side, variant, time) {
  drawBrickShop(ctx, side, variant + 1);
  const w = 112;
  const x = side < 0 ? -w : 0;
  // Festive market string bulbs
  for (let i = 0; i < 5; i++) {
    const bx = x + 12 + i * 22;
    const on = Math.floor(time * 4 + i + variant) % 2 === 0;
    ctx.fillStyle = on ? '#FFE07A' : '#E0825B';
    ctx.beginPath();
    ctx.arc(bx, -52, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCinemaBoard(ctx, variant) {
  const titles = ['ঢাকা এক্সপ্রেস', 'সোনালি সকাল', 'বৃষ্টি বিলাস'];
  ctx.fillStyle = '#3B281B';
  ctx.fillRect(-10, -108, 7, 108);
  ctx.fillRect(45, -108, 7, 108);
  ctx.fillStyle = '#1E4D3B';
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 4;
  ctx.fillRect(-36, -124, 114, 62);
  ctx.strokeRect(-36, -124, 114, 62);
  ctx.fillStyle = '#B8402F';
  ctx.fillRect(-28, -116, 98, 46);
  ctx.fillStyle = '#FFE08A';
  ctx.font = 'bold 14px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titles[variant % titles.length], 21, -93);
}

function drawCoconutTree(ctx, flip, time, variant) {
  const bend = flip * (18 + (variant % 3) * 7);
  const sway = Math.sin(time * 1.8 + variant) * 4;
  // Curved trunk
  ctx.strokeStyle = '#6E4B32';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(bend * 0.6, -72, bend + sway, -138);
  ctx.stroke();

  // Trunk texture rings
  ctx.strokeStyle = '#4A311F';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 6; i++) {
    const t = i / 7;
    const rx = bend * t * 0.8 + sway * t;
    const ry = -138 * t;
    ctx.beginPath();
    ctx.moveTo(rx - 5, ry);
    ctx.lineTo(rx + 5, ry);
    ctx.stroke();
  }

  // Leaf fronds
  ctx.save();
  ctx.translate(bend + sway, -138);
  const angles = [-2.6, -2.0, -1.2, -0.4, 0.25, 0.9];
  for (const a of angles) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#2E6E38';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(28, -14, 52, 6);
    ctx.quadraticCurveTo(24, 3, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Coconuts
  ctx.fillStyle = '#6E4F28';
  ctx.beginPath();
  ctx.arc(-5, 6, 4.5, 0, Math.PI * 2);
  ctx.arc(4, 7, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBananaTree(ctx, flip) {
  ctx.strokeStyle = '#4A7A3A';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(flip * 4, -68);
  ctx.stroke();
  ctx.save();
  ctx.translate(flip * 4, -66);
  const angles = [-2.4, -1.6, -0.6, 0.3];
  for (const a of angles) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#5B9A40';
    ctx.beginPath();
    ctx.ellipse(24, 0, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawMudHouse(ctx, side) {
  const w = 114;
  const x = side < 0 ? -w : 0;
  ctx.fillStyle = '#C9A87C';
  ctx.strokeStyle = '#5C432B';
  ctx.lineWidth = 2.2;
  ctx.fillRect(x, -56, w, 56);
  ctx.strokeRect(x, -56, w, 56);
  // Pitched corrugated / thatched roof
  ctx.fillStyle = '#8F5936';
  ctx.beginPath();
  ctx.moveTo(x - 10, -54);
  ctx.lineTo(x + w / 2, -96);
  ctx.lineTo(x + w + 10, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Door
  ctx.fillStyle = '#4A311E';
  ctx.fillRect(x + w / 2 - 12, -36, 24, 36);
}

function drawBambooFence(ctx) {
  ctx.strokeStyle = '#A88246';
  ctx.lineWidth = 5;
  for (let x = -28; x <= 28; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, -38);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-34, -12);
  ctx.lineTo(34, -12);
  ctx.moveTo(-34, -28);
  ctx.lineTo(34, -28);
  ctx.stroke();
}

function drawStreetLamp(ctx, flip, time) {
  ctx.strokeStyle = '#2B3630';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -128);
  ctx.quadraticCurveTo(0, -138, flip * 24, -138);
  ctx.stroke();
  // Lamp housing
  ctx.fillStyle = '#1E2822';
  ctx.beginPath();
  ctx.roundRect(flip * 24 - 8, -140, 16, 8, 3);
  ctx.fill();
  // Warm glow halo
  const alpha = 0.25 + Math.sin(time * 5) * 0.04;
  const g = ctx.createRadialGradient(flip * 24, -130, 2, flip * 24, -130, 32);
  g.addColorStop(0, `rgba(255, 224, 140, ${alpha + 0.55})`);
  g.addColorStop(1, 'rgba(255, 224, 140, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(flip * 24, -130, 32, 0, Math.PI * 2);
  ctx.fill();
}

function drawBannerPole(ctx, flip, variant, time) {
  ctx.strokeStyle = '#3C322A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -104);
  ctx.stroke();
  const col = variant % 2 === 0 ? '#B8402F' : '#2A8C82';
  ctx.fillStyle = col;
  const wave = Math.sin(time * 5 + variant) * 5;
  ctx.beginPath();
  ctx.moveTo(0, -98);
  ctx.lineTo(flip * 36, -94 + wave);
  ctx.lineTo(flip * 30, -72 + wave);
  ctx.lineTo(0, -74);
  ctx.closePath();
  ctx.fill();
}

function drawUmbrellaStall(ctx, variant) {
  const cols = ['#B8402F', '#2A8C82', '#D99B26'];
  ctx.strokeStyle = '#3B281B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -72);
  ctx.stroke();
  ctx.fillStyle = cols[variant % cols.length];
  ctx.strokeStyle = '#1D2520';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -68, 36, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Person silhouette under umbrella
  ctx.fillStyle = '#2B3A42';
  ctx.beginPath();
  ctx.arc(0, -48, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-10, -40, 20, 34, 6);
  ctx.fill();
}

function drawMilestone(ctx, variant) {
  const kms = ['ঢাকা ১২', 'কুমিল্লা ৪৫', 'বগুড়া ৩৮', 'সিলেট ২০'];
  ctx.fillStyle = '#F4E7CE';
  ctx.strokeStyle = '#1E4D3B';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-22, -38);
  ctx.arc(0, -38, 22, Math.PI, 0);
  ctx.lineTo(22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D99B26';
  ctx.beginPath();
  ctx.arc(0, -38, 21, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1E4D3B';
  ctx.font = 'bold 9.5px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kms[variant % kms.length], 0, -20);
}

function drawHighwayBillboard(ctx, variant) {
  const ads = ['চা খান, তাজা থাকুন', 'নব্বইয়ের বাংলাদেশ', 'ধীরে চালান'];
  ctx.fillStyle = '#3B281B';
  ctx.fillRect(-20, -90, 5, 90);
  ctx.fillRect(35, -90, 5, 90);
  ctx.fillStyle = '#F4E7CE';
  ctx.strokeStyle = '#1E4D3B';
  ctx.lineWidth = 3.5;
  ctx.fillRect(-42, -108, 108, 48);
  ctx.strokeRect(-42, -108, 108, 48);
  ctx.fillStyle = variant % 2 === 0 ? '#B8402F' : '#1E4D3B';
  ctx.font = 'bold 12px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ads[variant % ads.length], 12, -84);
}

/** Traditional roadside clay-pottery craft stall (`কুমারের দোকান`) */
function drawPotteryStall(ctx, side, variant) {
  const w = 96;
  const x = side < 0 ? -w : 0;
  ctx.fillStyle = 'rgba(20, 18, 12, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 3, w * 0.54, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo shed poles & slanted thatch roof
  ctx.strokeStyle = '#6E4B32';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x + 8, 0); ctx.lineTo(x + 8, -62);
  ctx.moveTo(x + w - 8, 0); ctx.lineTo(x + w - 8, -62);
  ctx.stroke();

  ctx.fillStyle = '#A86E34';
  ctx.strokeStyle = '#3B2312';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, -58);
  ctx.lineTo(x + w / 2, -82);
  ctx.lineTo(x + w + 6, -58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signboard
  ctx.fillStyle = '#1E4D3B';
  ctx.fillRect(x + 10, -70, w - 20, 16);
  ctx.fillStyle = '#F2C94C';
  ctx.font = 'bold 10.5px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(variant % 2 === 0 ? 'মাটির হাট' : 'শখের হাঁড়ি', x + w / 2, -62);

  // Stacked painted terracotta pots
  const pots = [
    [x + 24, -14, 12, '#C96838'],
    [x + 48, -14, 13, '#B8402F'],
    [x + 72, -14, 12, '#D99B26'],
    [x + 36, -30, 10, '#B8402F'],
    [x + 60, -30, 10, '#C96838']
  ];
  for (const [px, py, pr, col] of pots) {
    ctx.fillStyle = col;
    ctx.strokeStyle = '#4A1F0F';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px - pr * 0.7, py);
    ctx.lineTo(px + pr * 0.7, py);
    ctx.stroke();
  }
}

/** Colorful hanging Jamdani & Nakshi Kantha textile stall (`তাঁতের ঘর`) */
function drawJamdaniStall(ctx, side, variant, time) {
  const w = 104;
  const x = side < 0 ? -w : 0;
  ctx.fillStyle = 'rgba(20, 18, 12, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 3, w * 0.54, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Frame
  ctx.strokeStyle = '#5C3A1E';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x + 6, 0); ctx.lineTo(x + 6, -78);
  ctx.moveTo(x + w - 6, 0); ctx.lineTo(x + w - 6, -78);
  ctx.moveTo(x + 2, -76); ctx.lineTo(x + w - 2, -76);
  ctx.stroke();

  // Swaying hanging sarees / nakshi kanthas
  const cols = ['#B8402F', '#2A8C82', '#D99B26', '#235A8C'];
  for (let i = 0; i < 4; i++) {
    const sx = x + 11 + i * 21;
    const sway = Math.sin(time * 2.8 + i + variant) * 2.5;
    ctx.fillStyle = cols[(i + variant) % cols.length];
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, -74);
    ctx.lineTo(sx + 17, -74);
    ctx.lineTo(sx + 17 + sway, -24);
    ctx.lineTo(sx + sway, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Decorative stripe
    ctx.strokeStyle = '#F4E7CE';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx + 2 + sway * 0.7, -38);
    ctx.lineTo(sx + 15 + sway * 0.7, -38);
    ctx.stroke();
  }

  // Banner sign
  ctx.fillStyle = '#B8402F';
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.8;
  ctx.fillRect(x + 8, -94, w - 16, 17);
  ctx.strokeRect(x + 8, -94, w - 16, 17);
  ctx.fillStyle = '#F4E7CE';
  ctx.font = 'bold 10.5px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('তাঁতের ঘর', x + w / 2, -85.5);
}
