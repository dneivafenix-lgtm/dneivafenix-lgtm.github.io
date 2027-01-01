// Animais da ilha. Poses 3D pré-renderizadas em grelhas de oito colunas.
// A animação partilha o relógio do mundo. Nenhuma interação escreve no diário.
(() => {
  'use strict';
  const unit = n => Math.max(0, Math.min(1, n));
  const names = ['galinha', 'pintainho', 'vaquinha', 'ovelha', 'peixes'];
  const files = new Map();
  function load(id) {
    if (!files.has(id)) {
      const img = new Image();
      img.decoding = 'async';
      const ready = new Promise((ok, fail) => {
        img.onload = () => ok(img);
        img.onerror = fail;
        img.src = 'img/ilha/animais/' + names[id] + '.webp';
      });
      files.set(id, ready);
      ready.catch(() => files.delete(id));
    }
    return files.get(id);
  }

  function draw(c, img, pose, x, y, size) {
    const cell = img.width / 8;
    c.drawImage(img, (pose % 8) * cell, Math.floor(pose / 8) * cell, cell, cell, x, y, size, size);
  }
  function shadow(c, x, y, w, h, opacity) {
    c.save(); c.translate(x, y); c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(49,31,11,' + opacity + ')');
    g.addColorStop(.52, 'rgba(56,35,13,' + opacity * .6 + ')');
    g.addColorStop(1, 'rgba(63,35,10,0)');
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }

  // Os pontos são os pés no mapa. A volta é uma rotação completa do modelo
  // em nove poses, para que o percurso de regresso não pareça andar de costas.
  const flock = [
    { id: 0, size: 270, from: [1350, 2718], to: [1299, 2781], start: .65, duration: 1.75, cycles: 2, back: 7.45, peck: [2.86, 3.54, 6.42, 12.24], look: [.12, 4.7, 11.2], blink: [4.22, 7.2, 12.95], flap: 5.57 },
    { id: 1, size: 134, from: [1092, 2875], to: [1144, 2880], start: 1.18, duration: 1.33, cycles: 2, back: 8.06, peck: [3.47, 5.75, 6.4, 11.88], look: [.44, 4.78, 12.79], blink: [3.08, 7.7, 10.96], flap: 2.59 },
    { id: 1, size: 121, from: [990, 2861], to: [1044, 2904], start: 2.55, duration: 1.56, cycles: 3, back: 8.98, peck: [.43, 1.08, 4.66, 5.3, 7.13, 12.63], look: [1.85, 6.12, 8.27], blink: [4.3, 7.78, 11.98], flap: 2.13 }
  ];
  const herd = [
    { id: 2, size: 169, from: [810, 634], to: [783, 644], start: 1.26, duration: 1.08, cycles: 1, back: 10.8, peck: [3.88, 6.75, 15.18], look: [.16, 9.3, 17.45], blink: [1.02, 6.28, 8.94, 14.56] },
    { id: 3, size: 133, from: [699, 596], to: [661, 608], start: 2.76, duration: 1.77, cycles: 2, back: 12.2, peck: [.38, 6.26, 9.3, 16.56], look: [5.43, 11.56, 16], blink: [2.44, 8.63, 11.2, 18.8] }
  ];
  function peck(dt, slow) {
    const n = Math.floor(dt * (slow ? 6 : 15));
    const len = slow ? 12 : 8;
    return n >= 0 && n < len ? 3 + Math.min(n, 3, len - 1 - n) : 0;
  }
  function walk(a, t) {
    const turn = .68, r = t - a.back;
    const u = unit((t - a.start) / a.duration) - unit((r - turn) / a.duration);
    const x = a.from[0] + (a.to[0] - a.from[0]) * u;
    const y = a.from[1] + (a.to[1] - a.from[1]) * u + Math.sin(u * Math.PI) * (a.id === 1 ? 7 : 2);
    let z = 0, pose = 0, angle = 0;
    if (u > 0 && u < 1) {
      angle = r > 0 ? 9 : 0;
      pose = (angle ? 24 : 7) + Math.floor((angle ? 1 - u : u) * 8 * a.cycles) % 8;
    } else if (r >= 0 && r < 2 * turn + a.duration) {
      angle = Math.round(9 * unit(r / turn) * unit((2 * turn + a.duration - r) / turn));
      pose = angle ? 14 + angle : 0;
    } else {
      if (a.look.some(v => t >= v && t < v + .57)) pose = 1;
      if (a.blink.some(v => t >= v && t < v + .14)) pose = 2;
      for (const v of a.peck) pose = peck(t - v, a.id >= 2) || pose;
      const h = (t - a.flap) / .4;
      if (h >= 0 && h < 1) {
        z = a.id ? 60 * h * (1 - h) : 0;
        pose = h > .18 && h < .82 ? 33 : 32;
      }
    }
    return { x, y, z, pose, angle };
  }
  function grain(c, x, y, time, i) {
    if (time < 0) return;
    const u = unit(time / .54);
    x += (1107 - x) * (1 - u);
    y += (2918 - y) * (1 - u);
    const z = 4 * u * (1 - u) * (132 + 16 * i) + Math.sin(unit((time - .54) / .15) * Math.PI) * 11;
    shadow(c, x + 2, y + 2, 11, 6, .48);
    c.save(); c.translate(x, y - z); c.rotate(i + 7 * u);
    c.fillStyle = '#ffdb71'; c.beginPath(); c.ellipse(0, 0, 8, 6, 0, 0, 2 * Math.PI); c.fill();
    c.fillStyle = '#fff4af'; c.fillRect(-5, -2, 6, 3); c.restore();
  }
  function feed(c, a, v, i, t) {
    const u = t - .85 - i * .25;
    const q = Math.round(v.angle * (unit(1 - t / .57) + unit((t - 2.95) / .57)));
    v.z = 0;
    v.pose = q ? 14 + q : peck(u) || peck(u - .63) || peck(u - 1.26) || (u < -.2 || u > 1.92 && u < 2.2 ? 1 : 0);
    for (let n = 0; n < 3; n++) {
      if (u < .24 + n * .63) grain(c, v.x + (i ? .294 : -.275) * a.size + [7, -7, 0][n],
        v.y + (i ? .131 : .116) * a.size + [1, 2, -8][n], t - .055 * (n + 2 * i), n + i * 2);
    }
  }
  function land(c, images, list, poses, meal, crowded) {
    for (let i = 0; i < list.length; i++) {
      const a = list[i], v = poses[i];
      let s = a.size;
      // Há um segundo galinheiro desbloqueável. Deixar livre o espaço dessa conquista.
      if (crowded && a.id === 0) {
        v.x = 1279 + (v.x - 1299) * .32;
        v.y = 2785 + (v.y - 2781) * .3;
        s = 207;
      }
      if (meal >= 0) feed(c, { size: s }, v, i, meal);
      const { x, y, z, pose } = v;
      shadow(c, x + s * .04, y, s * .33, s * .117, .55 - z * .011);
      shadow(c, x, y + 1, s * (a.id >= 2 ? .235 : .14), s * .054, .45 - z * .021);
      const dx = a.id === 0 ? .507 : a.id === 1 ? .537 : .5;
      const dy = a.id === 0 ? .788 : a.id === 1 ? .811 : .757;
      draw(c, images[a.id], pose, x - s * dx, y - s * dy - z, s);
    }
  }

  // Os peixes dão a volta debaixo de água. As ondas continuam à superfície.
  function swim(c, img, t, second) {
    const lap = second ? 7 : 6, phase = t / lap + (second ? 1.59 : .34);
    const u = phase % 1, dir = Math.floor(phase) % 2 ? -1 : 1;
    const k = .5 - .5 * dir * Math.cos(u * Math.PI);
    const x = second ? 654 + 133 * k : 611 + 120 * k;
    const y = second ? 817 - 21 * k + 4 * Math.sin(2 * Math.PI * u) : 767 - 19 * k + 4 * Math.sin(2 * Math.PI * u);
    const size = second ? 46 : 54, light = unit(Math.min(u, 1 - u) * 7);
    c.save(); c.translate(x, y); c.scale(dir, 1);
    shadow(c, 0, 5, size * .5, size * .17, light * .33);
    c.globalAlpha = .97 * light;
    draw(c, img, (second ? 8 : 0) + Math.floor(t * 9) % 8, -size / 2, -size / 2, size);
    for (let j = 0; j < 2; j++) {
      const p = (t * .72 + .5 * j) % 1;
      c.globalAlpha = .63 * Math.sin(p * Math.PI);
      c.strokeStyle = '#fffdf0'; c.lineWidth = 1.1;
      c.beginPath(); c.ellipse(-size * .29 - 10 * p, 2, 6 + 13 * p, 2.4 + 5 * p, 0, 1.08, 5.2); c.stroke();
    }
    c.restore();
  }

  const labels = { pt: 'Espalhar milho para as galinhas', en: 'Scatter corn for the chickens', es: 'Echar maíz a las gallinas', fr: 'Donner du maïs aux poules' };
  function mount(box, lang, calm, night) {
    const areas = [];
    let closed = false, previous = 0, meal = -1, timer = 0;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'islefeed'; button.hidden = true;
    button.setAttribute('aria-label', labels[lang] || labels.pt);
    box.append(button);
    const crowded = () => {
      const h = box.querySelector('.islething[data-k="frango"]');
      return h && h.at && Math.abs(h.at[0] - .33) < .053 && Math.abs(h.at[1] - .68) < .055;
    };
    let secondHouse = crowded(), grazing = null;
    // Boca no fotograma em que baixa a cabeça, em frações do mapa.
    const pasturePose = (a, t) => {
      const v = walk(a, t);
      if (!grazing) return v;
      const { time } = grazing;
      const q = Math.round(v.angle * (1 - unit((time + .95) / .76) + unit((time - 5.12) / .83)));
      const bite = time - (a.id === 3 ? 1.7 : 3.85);
      if (time > -.95 && time < 5.95) {
        v.pose = q ? 14 + q : peck((bite + .29) * 1.46, true) || (bite < -.35 ? 1 : 0);
      }
      return v;
    };
    function nest() {
      const item = box.querySelector('.islething[data-k="ovo"]');
      if (item?.at) item.classList.toggle('nestHere', Math.hypot(item.at[0] - .302, item.at[1] - .713) < .045);
    }
    nest();
    function area(name, bounds, scale, ids, period, render) {
      const [x, y, w, h, total] = bounds, canvas = document.createElement('canvas');
      canvas.className = 'islefauna'; canvas.dataset.habitat = name;
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'left:' + x / total * 100 + '%;top:' + y / total * 100 + '%;width:' + w / total * 100 + '%;height:' + h / total * 100 + '%';
      box.append(canvas);
      let ctx, loading = false, previousPose;
      const images = [];
      const a = { canvas, visible: false, time: 0, period, paint(force = true) {
        if (!ctx) return;
        const bodies = name === 'lago' ? null : (name === 'quinta' ? flock : herd);
        const poses = bodies?.map(animal => bodies === herd ? pasturePose(animal, a.time) : walk(animal, a.time));
        // Em repouso não há repinturas da relva.
        if (poses && !force && !(name === 'quinta' && meal >= 0) && previousPose &&
            poses.every((v, i) => v.pose === previousPose[i].pose && v.x === previousPose[i].x && v.z === previousPose[i].z)) return;
        previousPose = name === 'quinta' && meal >= 0 ? null : poses;
        ctx.clearRect(x, y, w, h);
        render(ctx, images, a.time, poses);
      }, show() {
        if (ctx || loading) return;
        loading = true;
        Promise.all(ids.map(load)).then(result => {
          if (closed) return;
          ids.forEach((id, i) => { images[id] = result[i]; });
          canvas.width = w * scale; canvas.height = h * scale;
          ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
          ctx.imageSmoothingQuality = 'high';
          a.paint();
          if (name === 'quinta') button.hidden = false;
        }).catch(() => { loading = false; }); // Sem arte, a Quinta e o Monte continuam acessíveis.
      } };
      areas.push(a);
      return a;
    }
    const coop = area('quinta', [865, 2460, 655, 545, 4096], 1, [0, 1], 13.8,
      (c, images, t, poses) => land(c, images, flock, poses, meal, secondHouse));
    const pasture = area('pasto', [600, 440, 350, 245, 1000], 3, [2, 3], 19.2, (c, images, t, poses) => land(c, images, herd, poses, -1, false));
    area('lago', [525, 704, 340, 166, 1000], 3, [4], 84, (c, images, t) => {
      swim(c, images[4], t, false); swim(c, images[4], t, true);
    });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        const a = areas.find(item => item.canvas === entry.target);
        if (!a || closed) continue;
        a.visible = entry.isIntersecting;
        if (a.visible) a.show();
      }
    }) : null;
    for (const a of areas) {
      if (io) io.observe(a.canvas);
      else { a.visible = true; a.show(); }
    }
    button.onclick = () => {
      if (meal >= 0 || closed) return;
      meal = calm ? .81 : 0;
      coop.paint();
      if (calm) timer = setTimeout(() => { meal = -1; coop.paint(); }, 1800);
    };
    return {
      graze(time) {
        if (time < -1 || time >= 6) { grazing = null; return null; }
        if (!grazing) {
          const points = herd.map(a => {
            const v = walk(a, pasture.time);
            return [(v.x - a.size * (a.id === 3 ? .252 : .18)) / 1000, (v.y + a.size * .066) / 1000];
          });
          grazing = { points: points.reverse() };
        }
        grazing.time = time;
        return grazing.points;
      },
      rest() { grazing = null; },
      step(now) {
        if (calm || now - previous < 60) return;
        const dt = previous ? Math.min((now - previous) / 1000, .1) : 0;
        previous = now;
        for (const a of areas) {
          if (!a.visible) continue;
          if (a === coop && meal >= 0) {
            meal += dt;
            if (meal >= 3.52) meal = -1;
          } else if (a !== pasture || !grazing) a.time = (a.time + dt * (night ? .62 : 1)) % a.period;
          a.paint(false);
        }
      },
      place() { secondHouse = crowded(); nest(); coop.paint(); },
      stop() { closed = true; io?.disconnect(); clearTimeout(timer); }
    };
  }
  window.PNFauna = { mount };
})();
