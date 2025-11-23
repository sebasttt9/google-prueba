// Particle Morphing Animation

class ParticleMorph {
  constructor(canvasId, shapeType) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      console.error('Canvas not found:', canvasId);
      return;
    }
    
    this.ctx = this.canvas.getContext('2d');
    this.shapeType = shapeType; // 'brackets' or 'cube'
    this.particles = [];
    this.targetPositions = [];
    this.isHovered = false;
    this.animationId = null;
    
    console.log('Canvas initialized:', canvasId, this.canvas.width, this.canvas.height);
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    // Add hover listeners to parent element
    const parent = this.canvas.parentElement;
    parent.addEventListener('mouseenter', () => {
      this.isHovered = true;
      console.log('Mouse entered:', canvasId);
    });
    parent.addEventListener('mouseleave', () => {
      this.isHovered = false;
      console.log('Mouse left:', canvasId);
    });
    
    this.init();
    this.animate();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    this.centerX = this.canvas.width / 2;
    this.centerY = this.canvas.height / 2;
    
    console.log('Canvas resized:', this.canvas.width, this.canvas.height);
    
    // Reinitialize particles after resize
    if (this.particles.length > 0) {
      this.particles.forEach(p => {
        p.randomX = Math.random() * this.canvas.width;
        p.randomY = Math.random() * this.canvas.height;
      });
    }
  }

  init() {
    const particleCount = this.shapeType === 'brackets' ? 200 : 300;
    
    // Create particles scattered across canvas
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        randomX: Math.random() * this.canvas.width,
        randomY: Math.random() * this.canvas.height,
        vx: 0,
        vy: 0,
        radius: this.shapeType === 'brackets' ? 2 : 1.2,
        originalRadius: this.shapeType === 'brackets' ? 2 : 1.2
      });
    }

    this.generateTargetPositions();
  }

  generateTargetPositions() {
    this.targetPositions = [];
    
    if (this.shapeType === 'brackets') {
      this.generateBrackets();
    } else {
      this.generate3DCube();
    }
  }

  generateBrackets() {
    // Dibuja los operadores << y >> usando la fuente, extrayendo el contorno para las partículas
    const fontSize = Math.floor(this.canvas.height * 0.12); // Aún más pequeño para que quepan completos
    const text = '<<   >>';
    // Canvas temporal igual al canvas real
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = this.canvas.width;
    tempCanvas.height = this.canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.font = `bold ${fontSize}px Arial, sans-serif`;
    tempCtx.textAlign = 'center';
    tempCtx.textBaseline = 'middle';
    tempCtx.lineWidth = 4;
    tempCtx.strokeStyle = '#4285f4'
    const x = this.centerX;
    const y = this.canvas.height * 0.38; 
    tempCtx.strokeText(text, x, y);

    // Extraer puntos del contorno
    const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    const points = [];
    const step = 4; // Espaciado de muestreo
    for (let iy = 0; iy < tempCanvas.height; iy += step) {
      for (let ix = 0; ix < tempCanvas.width; ix += step) {
        const idx = (iy * tempCanvas.width + ix) * 4;
        // Detectar píxeles del trazo (azul)
        if (imageData.data[idx + 2] > 180 && imageData.data[idx + 3] > 100) {
          // Solo tomar puntos que estén dentro del canvas visible
          if (ix >= 0 && ix < this.canvas.width && iy >= 0 && iy < this.canvas.height) {
            points.push({ x: ix, y: iy });
          }
        }
      }
    }
    this.targetPositions = points;
  }

  generate3DCube() {
    const size = 90;
    const points = [];
    const time = Date.now() * 0.0004;

    // Slow rotation for subtle movement
    const rotY = time;
    const rotX = time * 0.6;

    // Cube vertices in 3D space
    const vertices = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], // Front face
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]      // Back face
    ];

    // Apply rotation to vertices
    const rotatedVertices = vertices.map(([x, y, z]) => {
      // Rotate around Y axis
      let x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
      let z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
      
      // Rotate around X axis
      let y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
      let z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);

      return [x1, y2, z2];
    });

    // Cube edges (12 edges total)
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0], // Front face
      [4, 5], [5, 6], [6, 7], [7, 4], // Back face
      [0, 4], [1, 5], [2, 6], [3, 7]  // Connecting edges
    ];

    // Generate dispersed particles along each edge (not continuous lines)
    const particlesPerEdge = 15;
    edges.forEach(([v1, v2]) => {
      for (let i = 0; i <= particlesPerEdge; i++) {
        const t = i / particlesPerEdge;
        const [x1, y1, z1] = rotatedVertices[v1];
        const [x2, y2, z2] = rotatedVertices[v2];
        
        // Interpolate between vertices with slight randomness for dispersion
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        const z = z1 + (z2 - z1) * t;

        // Project to 2D with perspective (isometric-like)
        const perspective = 500;
        const scale = perspective / (perspective + z * 60);
        
        // Add slight offset for particle dispersion effect
        const offset = Math.sin(time * 3 + i * 0.5) * 2;
        
        points.push({
          x: this.centerX + x * size * scale + offset,
          y: this.centerY + y * size * scale + offset * 0.5,
          depth: z,
          scale: scale,
          baseX: this.centerX + x * size * scale,
          baseY: this.centerY + y * size * scale,
          offset: i
        });
      }
    });

    // Add vertex particles (emphasized corner points)
    rotatedVertices.forEach(([x, y, z], idx) => {
      const perspective = 500;
      const scale = perspective / (perspective + z * 60);
      
      // Multiple particles per vertex for glow effect
      for (let i = 0; i < 3; i++) {
        const angleOffset = (i / 3) * Math.PI * 2;
        const radius = 1.5;
        
        points.push({
          x: this.centerX + x * size * scale + Math.cos(angleOffset) * radius,
          y: this.centerY + y * size * scale + Math.sin(angleOffset) * radius,
          depth: z,
          scale: scale,
          isVertex: true,
          baseX: this.centerX + x * size * scale,
          baseY: this.centerY + y * size * scale
        });
      }
    });

    this.targetPositions = points;
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Regenerate shapes for continuous animation
    if (this.isHovered) {
      if (this.shapeType === 'cube') {
        this.generate3DCube();
      } else if (this.shapeType === 'brackets') {
        this.generateBrackets();
      }
    }

    const time = Date.now() * 0.001;

    // Update and draw particles
    this.particles.forEach((particle, i) => {
      let targetX, targetY, targetDepth, targetScale, isVertex, vibrationOffset;
      
      if (this.isHovered) {
        // Move to shape position
        const target = this.targetPositions[i % this.targetPositions.length];
        targetX = target.x;
        targetY = target.y;
        targetDepth = target.depth || 0;
        targetScale = target.scale || 1;
        isVertex = target.isVertex || false;
        vibrationOffset = target.vibrationOffset || 0;
        
        // Add subtle floating vibration
        if (this.shapeType === 'brackets') {
          const floatX = Math.sin(time * 1.5 + vibrationOffset) * 1.2;
          const floatY = Math.cos(time * 1.8 + vibrationOffset) * 1.2;
          targetX += floatX;
          targetY += floatY;
        }
      } else {
        // Move to random scattered position (floating effect)
        targetX = particle.randomX;
        targetY = particle.randomY;
        targetDepth = 0;
        targetScale = 1;
        isVertex = false;
      }
      
      // Spring physics for smooth, floating movement
      const dx = targetX - particle.x;
      const dy = targetY - particle.y;
      
      const spring = 0.016;
      const friction = 0.88;
      
      particle.vx += dx * spring;
      particle.vy += dy * spring;
      particle.vx *= friction;
      particle.vy *= friction;
      
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Draw particles with depth-based effects
      let alpha = 0.35;
      let radius = particle.radius;
      
      if (this.isHovered) {
        if (this.shapeType === 'brackets') {
          // Brackets: uniform brightness with slight variation
          alpha = 0.5 + Math.sin(time * 2 + i * 0.1) * 0.15;
          
          // Vertex particles are larger and brighter
          if (isVertex) {
            radius = particle.radius * 2.2;
            alpha = 0.85;
          }
        } else {
          // Cube: depth-based opacity
          const depthFactor = (1 - (targetDepth + 1) / 2);
          alpha = 0.35 + depthFactor * 0.5;
          
          if (isVertex) {
            radius = particle.radius * 2;
            alpha = Math.min(alpha + 0.25, 0.9);
          }
          
          radius *= targetScale;
        }
      }
      
      // Add subtle glow effect
      if (this.isHovered && alpha > 0.5) {
        this.ctx.shadowBlur = 2.5;
        this.ctx.shadowColor = 'rgba(66, 133, 244, 0.4)';
      } else {
        this.ctx.shadowBlur = 0;
      }
      
      this.ctx.fillStyle = `rgba(66, 133, 244, ${alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Reset shadow
      this.ctx.shadowBlur = 0;
    });

    requestAnimationFrame(() => this.animate());
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const morphCanvas1 = document.getElementById('morphCanvas1');
    const morphCanvas2 = document.getElementById('morphCanvas2');
    
    if (morphCanvas1 && morphCanvas2) {
      console.log('Initializing particle morphing...');
      const morph1 = new ParticleMorph('morphCanvas1', 'brackets');
      const morph2 = new ParticleMorph('morphCanvas2', 'cube');
      console.log('Particle morphing initialized');
    } else {
      console.error('Canvas elements not found');
    }
  }, 100);
});
