/**
 * 粒子背景 — 日间浮动光点 / 夜间星空闪烁
 */
(function() {
  'use strict';

  var canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var width, height;
  var particles = [];
  var animId;
  var currentTheme = 'night';
  var themeTransition = 0; // 0-1, for crossfade between modes

  // ---- configs ----
  var configs = {
    night: {
      count: 180,
      baseSpeed: 0.15,
      particleColor: '255, 255, 255',
      bgStart: '#0B1020',
      bgEnd: '#0F172A',
      maxRadius: 2.2,
      minRadius: 0.5,
      twinkleSpeed: 0.008,
      connectDist: 80
    },
    day: {
      count: 70,
      baseSpeed: 0.3,
      particleColor: '56, 189, 248',
      bgStart: '#E8EDF2',
      bgEnd: '#F5F7FA',
      maxRadius: 4,
      minRadius: 1.5,
      twinkleSpeed: 0.015,
      connectDist: 60
    }
  };

  // ---- resize ----
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- particles ----
  function createParticles() {
    var cfg = configs[currentTheme];
    var newParticles = [];
    for (var i = 0; i < 200; i++) {
      newParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: cfg.minRadius + Math.random() * (cfg.maxRadius - cfg.minRadius),
        speedX: (Math.random() - 0.5) * cfg.baseSpeed,
        speedY: (Math.random() - 0.5) * cfg.baseSpeed - 0.08,
        alpha: Math.random(),
        alphaDir: 1,
        twinkleSpeed: cfg.twinkleSpeed + Math.random() * cfg.twinkleSpeed * 0.5
      });
    }
    return newParticles;
  }

  particles = createParticles();

  // ---- draw ----
  function drawGradientBg(cfg, alpha) {
    var grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, cfg.bgStart);
    grad.addColorStop(1, cfg.bgEnd);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    var targetTheme = getCurrentTheme();
    var isNight = targetTheme === 'night';

    // Smooth theme transition
    if (targetTheme !== currentTheme) {
      themeTransition = Math.min(1, themeTransition + 0.02);
      if (themeTransition >= 1) {
        currentTheme = targetTheme;
        themeTransition = 0;
        particles = createParticles();
      }
    } else if (themeTransition > 0) {
      themeTransition = Math.max(0, themeTransition - 0.02);
    }

    var cfg = configs[currentTheme];
    var targetCfg = configs[targetTheme];

    // Draw background(s) with crossfade
    if (themeTransition > 0 && themeTransition < 1) {
      drawGradientBg(cfg, 1 - themeTransition);
      drawGradientBg(targetCfg, themeTransition);
    } else {
      drawGradientBg(cfg, 1);
    }

    // Update & draw particles
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];

      // Only animate active count
      if (i < cfg.count) {
        // Movement
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap around
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        // Twinkle
        p.alpha += p.twinkleSpeed * p.alphaDir;
        if (p.alpha >= 1) { p.alpha = 1; p.alphaDir = -1; }
        if (p.alpha <= 0.1) { p.alpha = 0.1; p.alphaDir = 1; }
      }

      // Color transition
      var color;
      if (themeTransition > 0 && themeTransition < 1) {
        color = cfg.particleColor;
      } else {
        color = cfg.particleColor;
      }

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + color + ',' + p.alpha.toFixed(2) + ')';

      // Night: sharp points, Day: soft glow
      if (isNight || currentTheme === 'night') {
        ctx.fill();
      } else {
        ctx.shadowColor = 'rgba(' + color + ',' + (p.alpha * 0.5).toFixed(2) + ')';
        ctx.shadowBlur = p.radius * 3;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Night: draw connections between nearby particles
      if ((isNight || currentTheme === 'night') && i < cfg.count) {
        for (var j = i + 1; j < Math.min(i + 10, cfg.count); j++) {
          var p2 = particles[j];
          var dx = p.x - p2.x;
          var dy = p.y - p2.y;
          var dist = dx * dx + dy * dy;
          if (dist < cfg.connectDist * cfg.connectDist) {
            var lineAlpha = (1 - dist / (cfg.connectDist * cfg.connectDist)) * Math.min(p.alpha, p2.alpha) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = 'rgba(' + color + ',' + lineAlpha.toFixed(3) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    animId = requestAnimationFrame(draw);
  }

  // ---- helpers ----
  function getCurrentTheme() {
    return document.body.dataset.theme || 'night';
  }

  // ---- start ----
  draw();

  // Watch for theme changes
  var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(m) {
      if (m.attributeName === 'data-theme') {
        // theme.js already changed it, draw() will transition
      }
    });
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
})();
