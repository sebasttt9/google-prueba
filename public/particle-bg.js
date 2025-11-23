// Partículas que siguen al ratón solo arriba del video
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let particles = [];
  function Particle(x, y) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 2.5;
    this.vx = Math.cos(angle) * speed * (1.2 + Math.random());
    this.vy = Math.sin(angle) * speed * (1.2 + Math.random());
    this.radius = 2.2 + Math.random() * 1.5;
    this.alpha = 1;
  }
  Particle.prototype.update = function() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.96;
    this.vy *= 0.96;
    this.alpha *= 0.96;
  };
  Particle.prototype.draw = function(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(66,133,244,0.85)';
    ctx.shadowColor = '#4285f4';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.restore();
  };

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Solo mostrar partículas arriba del video
    let heroVideo = document.querySelector('.hero-video');
    let videoTop = heroVideo ? heroVideo.getBoundingClientRect().top : window.innerHeight;
    particles = particles.filter(p => p.alpha > 0.05 && p.x > 0 && p.x < canvas.width && p.y > 0 && p.y < videoTop);
    for (const p of particles) {
      p.update();
      p.draw(ctx);
    }
    requestAnimationFrame(animateParticles);
  }

  function handleMouseMove(e) {
    let heroVideo = document.querySelector('.hero-video');
    let videoTop = heroVideo ? heroVideo.getBoundingClientRect().top : window.innerHeight;
    if (e.clientY < videoTop) {
      for (let i = 0; i < 12; i++) {
        particles.push(new Particle(e.clientX, e.clientY));
      }
    }
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  animateParticles();
});