/* ============================================================
   NexusSwap — Animated Particle Background
   Floating gradient orbs with connecting lines
   ============================================================ */

class ParticleBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: 0, y: 0 };
    this.orbs = [];
    this.resize();
    this.init();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    this.animate();
  }

  resize() {
    this.w = this.canvas.width = window.innerWidth;
    this.h = this.canvas.height = window.innerHeight;
  }

  init() {
    // Small particles
    for (let i = 0; i < 60; i++) {
      this.particles.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.3 + 0.05,
      });
    }
    // Large gradient orbs
    const orbColors = [
      { r: 139, g: 92, b: 246 },  // purple
      { r: 6, g: 182, b: 212 },   // cyan
      { r: 16, g: 185, b: 129 },  // emerald
    ];
    for (let i = 0; i < 3; i++) {
      this.orbs.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        radius: randomBetween(200, 400),
        color: orbColors[i],
        alpha: 0.06,
      });
    }
  }

  drawOrbs() {
    for (const orb of this.orbs) {
      orb.x += orb.vx;
      orb.y += orb.vy;
      if (orb.x < -orb.radius) orb.x = this.w + orb.radius;
      if (orb.x > this.w + orb.radius) orb.x = -orb.radius;
      if (orb.y < -orb.radius) orb.y = this.h + orb.radius;
      if (orb.y > this.h + orb.radius) orb.y = -orb.radius;

      const grad = this.ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
      grad.addColorStop(0, `rgba(${orb.color.r},${orb.color.g},${orb.color.b},${orb.alpha})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      this.ctx.fillStyle = grad;
      this.ctx.fillRect(orb.x - orb.radius, orb.y - orb.radius, orb.radius * 2, orb.radius * 2);
    }
  }

  drawParticles() {
    const maxDist = 120;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = this.w;
      if (p.x > this.w) p.x = 0;
      if (p.y < 0) p.y = this.h;
      if (p.y > this.h) p.y = 0;

      // Parallax from mouse
      const dx = (this.mouse.x - this.w / 2) * 0.005;
      const dy = (this.mouse.y - this.h / 2) * 0.005;

      this.ctx.beginPath();
      this.ctx.arc(p.x + dx, p.y + dy, p.r, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(148,163,184,${p.alpha})`;
      this.ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < maxDist) {
          this.ctx.beginPath();
          this.ctx.moveTo(p.x + dx, p.y + dy);
          this.ctx.lineTo(p2.x + dx, p2.y + dy);
          this.ctx.strokeStyle = `rgba(148,163,184,${0.04 * (1 - dist / maxDist)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.drawOrbs();
    this.drawParticles();
    requestAnimationFrame(() => this.animate());
  }
}
