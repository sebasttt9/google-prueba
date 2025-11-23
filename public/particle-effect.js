
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let particles = [];
  const mouse = {
    x: null,
    y: null,
    radius: 350,
    lastX: null,
    lastY: null,
    velocityX: 0,
    velocityY: 0,
    isStationary: false,
    stationaryTime: 0,
  };

  let animationFrameId;
  let time = 0;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
  }

  // ...existing code (move all code below into this DOMContentLoaded block, updating references to canvas/ctx/particles/mouse as needed)...

  // Attach mousemove and resize listeners here as in original code
  // ...existing code...
});

class Particle {
  constructor(x, y, radius, color) {
    this.x = x;
    this.y = y;
    this.originX = x;
    this.originY = y;
    this.radius = radius;
    this.color = color;
    this.density = Math.random() * 20 + 5;
    this.vx = 0;
    this.vy = 0;
    this.damping = 0.82;
    this.springStrength = 0.0001;
    this.stretchX = 1;
    this.stretchY = 1;
    this.opacity = 1;
    this.pulsePhase = Math.random() * Math.PI * 2;
    this.baseRadius = radius;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.stretchX, this.stretchY);
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2, false);
    
    // Create radial gradient for spherical look
    const gradient = ctx.createRadialGradient(
      -this.radius * 0.3,
      -this.radius * 0.3,
      0,
      0,
      0,
      this.radius
    );
    gradient.addColorStop(0, `rgba(100, 180, 255, ${this.opacity})`);
    gradient.addColorStop(0.5, `rgba(0, 123, 255, ${this.opacity * 0.95})`);
    gradient.addColorStop(1, `rgba(0, 100, 200, ${this.opacity * 0.8})`);
    
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  }

  update() {
    // Only show particles near mouse
    if (!mouse.x || !mouse.y) {
      this.draw();
      return;
    }

    // Check if mouse is above the video
    const heroVideo = document.querySelector('.hero-video');
    if (heroVideo) {
      const videoRect = heroVideo.getBoundingClientRect();
      if (mouse.y > videoRect.top) {
        this.opacity -= 0.1;
        if (this.opacity < 0) this.opacity = 0;
        this.draw();
        return;
      }
    }

    // Ensure opacity is always visible when mouse is active
    if (this.opacity < 1) {
      this.opacity += 0.05;
      if (this.opacity > 1) this.opacity = 1;
    }

    let dx = this.originX - mouse.x;
    let dy = this.originY - mouse.y;
    let distance = Math.sqrt(dx * dx + dy * dy);

    // Keep particles within mouse radius
    if (distance > mouse.radius) {
      // Pull particle back towards mouse radius
      const angle = Math.atan2(this.originY - mouse.y, this.originX - mouse.x);
      this.originX = mouse.x + Math.cos(angle) * (mouse.radius * 0.9);
      this.originY = mouse.y + Math.sin(angle) * (mouse.radius * 0.9);
    }

    // Direct mouse tracking - improved force
    let dxMouse = this.x - mouse.x;
    let dyMouse = this.y - mouse.y;
    let distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
    
    if (distMouse === 0) distMouse = 0.1;
    
    let forceDirectionX = dxMouse / distMouse;
    let forceDirectionY = dyMouse / distMouse;
    let maxDistance = mouse.radius;
    let force = (maxDistance - distMouse) / maxDistance;
    
    // Better mouse following with smoother force
    if (distMouse < mouse.radius) {
      this.vx += forceDirectionX * force * this.density * 0.5;
      this.vy += forceDirectionY * force * this.density * 0.5;
    }

    // Add organic bubble-like drift
    const drift = Math.sin(time + this.originX * 0.01) * 0.3;
    this.vx += drift * 0.1;
    this.vy += Math.cos(time + this.originY * 0.01) * 0.3 * 0.1;

    // Particle spacing - repel from other nearby particles
    for (let i = 0; i < particles.length; i++) {
      if (particles[i] === this) continue;
      const dx = this.x - particles[i].x;
      const dy = this.y - particles[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = this.radius * 3;
      
      if (dist < minDist && dist > 0) {
        const force = (minDist - dist) / minDist;
        this.vx += (dx / dist) * force * 0.5;
        this.vy += (dy / dist) * force * 0.5;
      }
    }

    // Spring force to return to origin - minimal to prevent drift
    const dxOrigin = this.originX - this.x;
    const dyOrigin = this.originY - this.y;
    this.vx += dxOrigin * this.springStrength;
    this.vy += dyOrigin * this.springStrength;

    // Apply damping
    this.vx *= this.damping;
    this.vy *= this.damping;
    
    // Limit velocity
    const maxVelocity = 12;
    const velocityMag = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (velocityMag > maxVelocity) {
      this.vx = (this.vx / velocityMag) * maxVelocity;
      this.vy = (this.vy / velocityMag) * maxVelocity;
    }
    
    this.x += this.vx;
    this.y += this.vy;

    // Directional stretching based on movement relative to mouse
    const dxToMouse = mouse.x - this.x;
    const dyToMouse = mouse.y - this.y;
    const distToMouse = Math.sqrt(dxToMouse * dxToMouse + dyToMouse * dyToMouse);
    
    if (distToMouse > 0.1) {
      // Calculate movement direction
      const velocityMag = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      
      if (velocityMag > 0.1) {
        // Normalize movement direction
        const moveDirectionX = this.vx / velocityMag;
        const moveDirectionY = this.vy / velocityMag;
        
        // Normalize direction to mouse
        const toMouseDirectionX = dxToMouse / distToMouse;
        const toMouseDirectionY = dyToMouse / distToMouse;
        
        // Dot product to determine if moving towards (+1) or away (-1) from mouse
        const dotProduct = moveDirectionX * toMouseDirectionX + moveDirectionY * toMouseDirectionY;
        
        // Moving towards mouse: stretch like sticks (elongate in movement direction)
        if (dotProduct > 0) {
          const stretchAmount = Math.min(velocityMag * 0.3, 2.5);
          this.stretchX = 1 + stretchAmount * Math.abs(moveDirectionX);
          this.stretchY = 1 + stretchAmount * Math.abs(moveDirectionY);
          this.opacity = 0.8 + Math.min(velocityMag * 0.05, 0.2);
        } 
        // Moving away from mouse: shrink to small circles
        else {
          const shrinkAmount = Math.min(Math.abs(dotProduct) * 0.4, 0.5);
          this.stretchX = 1 - shrinkAmount;
          this.stretchY = 1 - shrinkAmount;
          this.radius = this.baseRadius * (0.7 + shrinkAmount * 0.3);
          this.opacity = 0.5 + Math.abs(dotProduct) * 0.2;
        }
      } else {
        // No movement: default circular shape
        this.stretchX = 1;
        this.stretchY = 1;
        this.opacity = 0.7;
      }
    }

    this.draw();
  }
}

function init() {
  particles = [];
  // Particles will be created dynamically near mouse
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  time += 0.02;

  // Track mouse velocity and stationary state
  if (mouse.lastX !== null && mouse.lastY !== null) {
    mouse.velocityX = mouse.x - mouse.lastX;
    mouse.velocityY = mouse.y - mouse.lastY;
    const speed = Math.sqrt(mouse.velocityX * mouse.velocityX + mouse.velocityY * mouse.velocityY);
    
    if (speed < 0.5) {
      mouse.stationaryTime++;
      mouse.isStationary = mouse.stationaryTime > 30;
    } else {
      mouse.stationaryTime = 0;
      mouse.isStationary = false;
    }
  }
  
  mouse.lastX = mouse.x;
  mouse.lastY = mouse.y;

  // Function to check if a position is valid (minimum separation from other particles)
  function isValidPosition(x, y, minDistance = 10) {
    for (let particle of particles) {
      const dx = particle.x - x;
      const dy = particle.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < minDistance) {
        return false;
      }
    }
    return true;
  }

  // Dynamically manage particles within mouse radius
  const maxParticles = 350;
  const spawnRadius = mouse.radius * 0.8; // Spawn within 80% of mouse radius
  
  // Remove particles far from mouse
  particles = particles.filter(particle => {
    const dx = particle.x - mouse.x;
    const dy = particle.y - mouse.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < mouse.radius * 1.5; // Keep particles within 1.5x mouse radius
  });
  
  // Spawn new particles within mouse radius with separation
  let attempts = 0;
  const maxAttempts = 100;
  while (particles.length < maxParticles && attempts < maxAttempts) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * spawnRadius;
    const x = mouse.x + Math.cos(angle) * distance;
    const y = mouse.y + Math.sin(angle) * distance;
    const radius = Math.random() * 3 + 3;
    
    // Only add particle if it's separated from others
    if (isValidPosition(x, y, 15)) {
      particles.push(new Particle(x, y, radius, "rgba(0, 123, 255, 0.9)"));
    }
    attempts++;
  }

  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
  }

  animationFrameId = requestAnimationFrame(animate);
}

window.addEventListener("mousemove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

window.addEventListener("mouseenter", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

window.addEventListener("mouseout", () => {
  mouse.x = null;
  mouse.y = null;
});

window.addEventListener("scroll", () => {
  if (window.scrollY > 0) {
    canvas.style.opacity = '0';
  } else {
    canvas.style.opacity = '1';
  }
});

window.addEventListener("resize", () => {
  cancelAnimationFrame(animationFrameId);
  resizeCanvas();
  animate();
});

// Initial setup
window.addEventListener('load', () => {
  resizeCanvas();
  animate();
});
