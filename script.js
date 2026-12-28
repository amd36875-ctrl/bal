(() => {
  const video = document.getElementById('sourceVideo');
  const music = document.getElementById('music');
  const canvas = document.getElementById('ascii');
  const ctx = canvas.getContext('2d', { alpha: false });
  const screen = document.querySelector('.screen');
  const prompt = document.getElementById('soundPrompt');
  const promptTitle = document.getElementById('promptTitle');
  const promptSub = document.getElementById('promptSub');
  const soundState = document.getElementById('soundState');
  const codeBody = document.getElementById('codeBody');
  const chars = ' .:-=+*#%@';
  let crop = null, cols = 112, rows = 1, cellW = 7, cellH = 10;
  let lastPaint = 0, started = false, audioOn = false;
  const off = document.createElement('canvas');
  const octx = off.getContext('2d', { willReadFrequently: true });

  const sampleCode = [
    '<span class="cm"># a tiny program, a thousand feelings</span>',
    '<span class="kw">import</span> cv2',
    '<span class="kw">import</span> pygame',
    '<span class="kw">import</span> numpy <span class="kw">as</span> np',
    '',
    '<span class="kw">def</span> <span class="fn">find_the_magic</span>(frame):',
    '    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)',
    '    pixels = cv2.resize(gray, (140, 80))',
    '    <span class="kw">for</span> row <span class="kw">in</span> pixels:',
    '        <span class="kw">for</span> pixel <span class="kw">in</span> row:',
    '            print(ASCII_CHARS[pixel // 26])',
    '',
    '<span class="cm"># converting every frame into art...</span>',
    'while True:',
    '    frame = capture.read()',
    '    find_the_magic(frame)',
    '',
    '<span class="str">"some things are more than code."</span>'
  ];
  sampleCode.forEach((line, i) => {
    const el = document.createElement('span');
    el.className = 'code-line';
    el.innerHTML = `<span class="ln">${String(i + 1).padStart(2, '0')}</span>${line || ' '}`;
    codeBody.appendChild(el);
  });

  function setupCanvas() {
    const box = document.querySelector('.ascii-wrap').getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(300, Math.floor(box.width * dpr));
    const height = Math.max(260, Math.floor(box.height * dpr));
    cols = Math.min(140, Math.max(75, Math.floor(box.width / 5.4)));
    cellW = width / cols;
    cellH = cellW * 1.55;
    rows = Math.max(1, Math.floor(height / cellH));
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
  }

  function findCrop() {
    const probe = document.createElement('canvas');
    probe.width = 180; probe.height = 320;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    pctx.drawImage(video, 0, 0, probe.width, probe.height);
    const data = pctx.getImageData(0, 0, probe.width, probe.height).data;
    let minX = probe.width, minY = probe.height, maxX = 0, maxY = 0;
    for (let y = 0; y < probe.height; y += 2) {
      for (let x = 0; x < probe.width; x += 2) {
        const i = (y * probe.width + x) * 4;
        const bright = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (bright > 22) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
      }
    }
    if (maxX > minX && maxY > minY) {
      const sx = video.videoWidth / probe.width, sy = video.videoHeight / probe.height;
      const padX = 5 * sx, padY = 5 * sy;
      crop = { x: Math.max(0, minX * sx - padX), y: Math.max(0, minY * sy - padY), w: Math.min(video.videoWidth, (maxX - minX) * sx + padX * 2), h: Math.min(video.videoHeight, (maxY - minY) * sy + padY * 2) };
    } else crop = { x: 0, y: 0, w: video.videoWidth, h: video.videoHeight };
  }

  function drawAscii(now) {
    if (now - lastPaint < 42 || video.readyState < 2 || !crop) { requestAnimationFrame(drawAscii); return; }
    lastPaint = now;
    const w = canvas.width, h = canvas.height;
    if (off.width !== cols || off.height !== rows) { off.width = cols; off.height = rows; }
    octx.drawImage(video, crop.x, crop.y, crop.w, crop.h, 0, 0, cols, rows);
    const pixels = octx.getImageData(0, 0, cols, rows).data;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    const fontPx = Math.max(7, cellW * 1.05);
    ctx.font = `bold ${fontPx}px monospace`;
    ctx.textBaseline = 'top';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        const ch = chars[Math.min(chars.length - 1, Math.floor(brightness / 255 * (chars.length - 1)))];
        if (ch === ' ') continue;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillText(ch, x * cellW, y * cellH);
      }
    }
    requestAnimationFrame(drawAscii);
  }

  video.addEventListener('loadeddata', async () => {
    findCrop(); setupCanvas();
    try { await video.play(); } catch (_) { /* playback can start after the first touch on strict browsers */ }
    requestAnimationFrame(drawAscii);
  }, { once: true });
  video.addEventListener('play', () => { if (!started) { started = true; } });
  window.addEventListener('resize', () => { if (video.readyState >= 2) setupCanvas(); });

  // The visual is silent and starts automatically; the tap only enables music.
  prompt.addEventListener('click', async () => {
    if (!audioOn) {
      try {
        music.currentTime = 0;
        await music.play();
        audioOn = true;
        prompt.classList.add('playing');
        promptTitle.textContent = 'Playing for Tithi ❤️';
        promptSub.textContent = 'music is on';
        soundState.textContent = 'SOUND ON';
      } catch (err) {
        promptSub.textContent = 'tap once more to play';
      }
    } else {
      music.pause(); audioOn = false;
      prompt.classList.remove('playing');
      promptTitle.textContent = 'Tap on Screen, Tithi';
      promptSub.textContent = 'turn the sound on';
      soundState.textContent = 'SOUND OFF';
    }
  });

  // Recreate the reference's coding intro, then reveal the ASCII portrait.
  setTimeout(() => { screen.classList.add('ascii-mode'); }, 5200);
  video.load();
})();
