export function makeLipSvg(x, y, s, color, finish = 'satin', uid = '0') {
  const isMatte = finish === 'matte' || finish === 'velvet';
  const isShimmer = finish === 'shimmer';
  const hiOpacity = isMatte ? 0.14 : finish === 'gloss' ? 0.72 : 0.45;
  return `<g transform='translate(${x} ${y}) scale(${s})'>
    <path d='M-24 0C-15-11-6-14 0-8C6-14 15-11 24 0C13 3 6 4.5 0 4.5C-6 4.5-13 3-24 0Z' fill='${color}'/>
    <path d='M-24 0C-13 4.5-6 5.5 0 5.5C6 5.5 13 4.5 24 0C17 17 8.5 21 0 21C-8.5 21-17 17-24 0Z' fill='${color}'/>
    <path d='M-24 0C-13 4.5-6 5.5 0 5.5C6 5.5 13 4.5 24 0C17 17 8.5 21 0 21C-8.5 21-17 17-24 0Z' fill='url(#lipGrad-${uid})' opacity='.35'/>
    <path d='M-24 0C-13 4.5-6 5.5 0 5.5C6 5.5 13 4.5 24 0' stroke='#1a040c' stroke-width='.9' opacity='.55' fill='none'/>
    <path d='M-14-4.5C-8-8.5-4-9.5 0-5.5' stroke='#fff' stroke-width='1.5' opacity='${hiOpacity}' fill='none' stroke-linecap='round'/>
    <ellipse cx='0' cy='12.5' rx='10' ry='3.2' fill='#fff' opacity='${hiOpacity}'/>
    ${isShimmer ? `<circle cx='-6' cy='11' r='.9' fill='#ffe7c4'/><circle cx='7' cy='13' r='.8' fill='#ffe7c4'/><circle cx='2' cy='-4' r='.7' fill='#ffe7c4'/>` : ''}
  </g>`;
}

export function makeMusePortraitSvg(i, shadeHex, finish = 'satin') {
  const k = i % 5;
  const uid = `m${i}`;
  const g = '#d9a86a';
  const skins = ['#e4b496', '#d89b78', '#c68863', '#f2cbb2', '#b27650', '#eab99b', '#9a6446', '#f4d3be', '#d39b78', '#8a5535'];
  const hairs = ['#1a0d0a', '#3a1a10', '#0f0f14', '#5a2a1a', '#2b1710', '#150a12', '#7a3a22', '#1a0d0a', '#2a0f14', '#0f0a0c'];
  // Neutral studio backdrops so each lipstick shade stands out cleanly
  const walls = ['#2a1019', '#381520', '#e5cfc2', '#26111a', '#d9bfb2'];
  const sk = skins[i % skins.length];
  const hair = hairs[i % hairs.length];
  const wall = walls[i % walls.length];
  const gm = ['#1b0910', '#2b1019', '#f3e5dc'][i % 3];

  const back = `<radialGradient id='studioBg-${uid}' cx='50%' cy='36%' r='65%'>
    <stop offset='0%' stop-color='#fff' stop-opacity='.18'/>
    <stop offset='100%' stop-color='#0f0308' stop-opacity='.55'/>
  </radialGradient>`;

  const curls =
    [0, 1, 2, 3, 4, 5, 6, 7, 8]
      .map((j) => {
        const a = Math.PI * (1 + j / 8);
        return `<circle cx='${125 + Math.cos(a) * 70}' cy='${125 + Math.sin(a) * 66}' r='27' fill='${hair}'/>`;
      })
      .join('') +
    [[60, 150], [190, 150], [58, 188], [192, 188]]
      .map((p) => `<circle cx='${p[0]}' cy='${p[1]}' r='26' fill='${hair}'/>`)
      .join('');

  const hb = [
    `<path d='M70 140C58 80 90 50 125 50C160 50 192 80 180 140C186 190 192 240 180 285L70 285C58 240 64 190 70 140Z' fill='${hair}'/>`,
    `<circle cx='125' cy='50' r='26' fill='${hair}'/>`,
    `<path d='M64 155C56 85 90 54 125 54C160 54 194 85 186 155C188 188 180 210 172 216L80 216C70 210 62 188 64 155Z' fill='${hair}'/>`,
    `<path d='M72 100C62 150 68 205 82 235L100 150Z' fill='${hair}'/><path d='M178 100C188 150 182 205 168 235L150 150Z' fill='${hair}'/>`,
    curls,
  ][k];

  const face = `<path d='M75 140C75 100 98 86 125 86C152 86 175 100 175 140C175 175 155 212 125 214C95 212 75 175 75 140Z' fill='${sk}'/>
    <path d='M75 140C75 100 98 86 125 86C152 86 175 100 175 140C175 175 155 212 125 214C95 212 75 175 75 140Z' fill='url(#faceShade-${uid})' opacity='.42'/>`;

  const hf = [
    `<path d='M73 134C78 94 104 78 125 80C100 100 88 114 73 134Z' fill='${hair}'/><path d='M177 134C172 94 146 78 125 80C150 100 162 114 177 134Z' fill='${hair}'/>`,
    `<path d='M72 135C70 85 95 66 125 66C155 66 180 85 178 135C165 110 150 98 125 98C100 98 85 110 72 135Z' fill='${hair}'/>`,
    `<path d='M72 108C86 84 164 84 178 108L178 122C152 100 98 100 72 122Z' fill='${hair}'/>`,
    `<ellipse cx='125' cy='94' rx='98' ry='14' fill='#1c0910'/><path d='M82 94C82 40 168 40 168 94Z' fill='#1c0910'/><path d='M83 84H167' stroke='${g}' stroke-width='4'/>`,
    `<path d='M76 122C88 92 162 92 174 122C160 104 90 104 76 122Z' fill='${hair}'/>`,
  ][k];

  const ear =
    k === 0
      ? [75, 177].map((x) => `<circle cx='${x}' cy='176' r='9' fill='none' stroke='${g}' stroke-width='2.5'/>`).join('')
      : [75, 175].map((x) => `<circle cx='${x}' cy='164' r='4' fill='${g}'/>`).join('');

  const feat = `<ellipse cx='105' cy='135' rx='13' ry='5.5' fill='#3a161c' opacity='.22'/>
    <ellipse cx='145' cy='135' rx='13' ry='5.5' fill='#3a161c' opacity='.22'/>
    <path d='M94 142Q105 133 116 142Q105 148 94 142Z' fill='#fff'/>
    <path d='M134 142Q145 133 156 142Q145 148 134 142Z' fill='#fff'/>
    <circle cx='105' cy='141' r='4.2' fill='#240c10'/><circle cx='145' cy='141' r='4.2' fill='#240c10'/>
    <circle cx='106.5' cy='139.5' r='1.3' fill='#fff'/><circle cx='146.5' cy='139.5' r='1.3' fill='#fff'/>
    <path d='M92 142Q105 130 118 142M132 142Q145 130 158 142' stroke='#1a0a0e' stroke-width='2.2' fill='none'/>
    <path d='M92 125Q105 118 118 124M132 124Q145 118 158 125' stroke='${hair}' stroke-width='2.8' fill='none' stroke-linecap='round'/>
    <path d='M125 146Q121 168 115 173Q125 179 135 173Q129 168 125 146Z' fill='#000' opacity='.09'/>
    <ellipse cx='96' cy='169' rx='14' ry='9' fill='${shadeHex}' opacity='.14' filter='url(#soft-${uid})'/>
    <ellipse cx='154' cy='169' rx='14' ry='9' fill='${shadeHex}' opacity='.14' filter='url(#soft-${uid})'/>`;

  return `<svg class='m-svg' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 250 360' preserveAspectRatio='xMidYMid slice' aria-hidden='true'>
    <defs>
      ${back}
      <filter id='soft-${uid}' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='4'/></filter>
      <radialGradient id='lipGrad-${uid}' cx='50%' cy='35%' r='65%'>
        <stop offset='0%' stop-color='#fff'/>
        <stop offset='100%' stop-color='#000'/>
      </radialGradient>
      <linearGradient id='faceShade-${uid}' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='#fff' stop-opacity='.3'/>
        <stop offset='100%' stop-color='#1d050c' stop-opacity='.65'/>
      </linearGradient>
    </defs>
    <rect width='250' height='360' fill='${wall}'/>
    <rect width='250' height='360' fill='url(#studioBg-${uid})'/>
    ${hb}
    <path d='M107 195L143 195L148 275L102 275Z' fill='${sk}'/>
    <path d='M107 205Q125 226 143 205L143 232Q125 246 107 232Z' fill='#000' opacity='.16'/>
    <path d='M10 360C20 300 60 276 102 268L148 268C190 276 230 300 240 360Z' fill='${gm}'/>
    <path d='M102 268Q125 306 148 268Z' fill='${sk}'/>
    <path d='M110 272Q125 292 140 272' stroke='${g}' stroke-width='2' fill='none'/>
    ${face}${feat}${makeLipSvg(125, 191, 1.02, shadeHex, finish, uid)}${hf}${ear}
  </svg>`;
}

export function makeMusePortrait(i, shadeHex, finish = 'satin') {
  return 'data:image/svg+xml,' + encodeURIComponent(makeMusePortraitSvg(i, shadeHex, finish));
}

export function makeReelCover(i, shadeHex) {
  const k = i % 9;
  const bg = ['#3a0c1b', '#4a1a2e', '#07020a', '#5a2230', '#2a0713', '#4a1020', '#1a040c', '#3d1a22', '#2a0a2e'][k];
  const star = (x, y, s) => `<path transform='translate(${x} ${y}) scale(${s})' d='M0-10Q0 0 10 0Q0 0 0 10Q0 0-10 0Q0 0 0-10Z' fill='#ffe3b8'/>`;
  const motifs = [
    `<path d='M125 25L70 110' stroke='#fff' stroke-width='10' opacity='.35' stroke-linecap='round'/><circle cx='140' cy='55' r='16' fill='#fff' opacity='.25'/>`,
    `<path d='M15 70Q90 15 165 75' stroke='${shadeHex}' stroke-width='30' fill='none' stroke-linecap='round'/><path d='M25 62Q90 25 155 66' stroke='#fff' stroke-width='2' fill='none' opacity='.3'/>`,
    `<circle cx='130' cy='50' r='22' fill='#f6e9e4'/><circle cx='140' cy='43' r='20' fill='${bg}'/>`,
    star(40, 50, 1.6) + star(140, 70, 1.1) + star(110, 30, 0.8) + star(30, 110, 0.7),
    `<circle cx='90' cy='130' r='80' fill='none' stroke='#d9a08c' stroke-width='3' stroke-dasharray='2 8'/>`,
    `<circle cx='62' cy='62' r='34' fill='${shadeHex}'/><circle cx='104' cy='62' r='34' fill='#d9a08c' opacity='.85'/>`,
    `<path d='M90 15C68 52 68 70 90 70C112 70 112 52 90 15Z' fill='${shadeHex}'/><ellipse cx='84' cy='56' rx='4' ry='7' fill='#fff' opacity='.5'/>`,
    `<path d='M0 80Q45 50 90 80T180 80V0H0Z' fill='#fff' opacity='.08'/><path d='M0 110Q45 80 90 110T180 110V0H0Z' fill='#fff' opacity='.06'/>`,
    Array.from({ length: 12 }, (_, j) => `<rect x='${(j * 37) % 165 + 5}' y='${(j * 53) % 110 + 8}' width='7' height='12' fill='${j % 2 ? '#d9a08c' : shadeHex}' transform='rotate(${j * 40} ${(j * 37) % 165 + 8} ${(j * 53) % 110 + 14})'/>`).join(''),
  ];

  const U = 'M20 170C45 148 75 145 90 156C105 145 135 148 160 170C140 176 115 179 90 176C65 179 40 176 20 170Z';
  const D = 'M20 170C48 180 70 183 90 176C110 183 132 180 160 170C150 205 120 222 90 222C60 222 30 205 20 170Z';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 320'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${bg}'/><stop offset='1' stop-color='#12030a'/></linearGradient></defs>
    <rect width='180' height='320' fill='url(#g)'/>
    ${motifs[k]}
    <g transform='translate(0 -40)'>
      <path d='${U}' fill='${shadeHex}'/><path d='${D}' fill='${shadeHex}'/>
      <path d='M20 170C48 180 70 183 90 176C110 183 132 180 160 170' stroke='#0007' fill='none'/>
      <ellipse cx='88' cy='198' rx='26' ry='7' fill='#fff' opacity='.4'/>
    </g>
  </svg>`;

  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/**
 * Animated liquid silk canvas for the Muse Film frame when no external MP4 is provided.
 */
export function startFilmCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let active = false;
  let raf = 0;

  const draw = (t) => {
    if (!active) return;
    raf = requestAnimationFrame(draw);
    const w = (canvas.width = canvas.clientWidth || 640);
    const h = (canvas.height = canvas.clientHeight || 360);
    const sec = t * 0.001;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#3a0714');
    grad.addColorStop(0.5, '#8d1028');
    grad.addColorStop(1, '#1d030a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Flowing satin waves
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      const base = h * (0.3 + i * 0.16);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 24) {
        const y =
          base +
          Math.sin(x * 0.008 + sec * (0.9 + i * 0.25) + i) * 32 +
          Math.cos(x * 0.014 - sec * 0.6) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? 'rgba(217, 160, 140, 0.14)' : 'rgba(176, 16, 42, 0.28)';
      ctx.fill();
    }

    // Center glossy lip silhouette pulse
    const pulse = 1 + Math.sin(sec * 1.4) * 0.03;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.scale(pulse * (w / 420), pulse * (w / 420));
    ctx.fillStyle = '#b0102a';
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.bezierCurveTo(-40, -28, -16, -34, 0, -20);
    ctx.bezierCurveTo(16, -34, 40, -28, 64, 0);
    ctx.bezierCurveTo(42, 36, 20, 44, 0, 44);
    ctx.bezierCurveTo(-20, 44, -42, 36, -64, 0);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const io = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) raf = requestAnimationFrame(draw);
    else cancelAnimationFrame(raf);
  });
  io.observe(canvas);
}

/**
 * Animated liquid shader-like canvas for the Preloader.
 */
export function startPreloaderCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  let running = true;
  const loop = (t) => {
    if (!running) return;
    requestAnimationFrame(loop);
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const s = t * 0.002;
    const g = ctx.createRadialGradient(
      w * (0.5 + Math.sin(s) * 0.12),
      h * (0.48 + Math.cos(s * 0.8) * 0.1),
      40,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    g.addColorStop(0, '#d4183d');
    g.addColorStop(0.55, '#b0102a');
    g.addColorStop(1, '#5c0717');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };
  requestAnimationFrame(loop);
  return () => {
    running = false;
  };
}
