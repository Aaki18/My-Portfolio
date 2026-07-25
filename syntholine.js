/**
 * Aakash Lingam Portfolio: Syntholine Interactive String Wave
 * Simulates a pluckable string canvas with spring physics and string-tension feedback.
 * Plucking triggers the Web Audio synthesizer with frequency mapped to the pluck X coordinate.
 */

class Syntholine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext("2d");
    this.width = 0;
    this.height = 0;
    
    // Physics variables
    this.y = 0; // Vertical center
    this.pluckX = 0; // X position of the pluck
    this.displacement = 0; // Vertical displacement
    this.velocity = 0; // Pluck velocity
    this.tension = 0.12; // Spring stiffness
    this.damping = 0.94; // Spring decay rate

    // Mouse tracking
    this.mouse = { x: 0, y: 0, lastY: 0 };
    this.isHovered = false;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener("resize", () => this.resize());

    // Event listeners
    this.canvas.addEventListener("mousemove", (e) => this.onMouseMove(e));
    this.canvas.addEventListener("mouseenter", () => {
      this.isHovered = true;
    });
    this.canvas.addEventListener("mouseleave", () => {
      this.isHovered = false;
    });

    // Start loop
    this.tick();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    
    // Support high DPI screens
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);

    this.y = this.height / 2;
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Detect if mouse crossed the center string line
    const crossedLine = (this.mouse.lastY < this.y && mouseY >= this.y) || 
                        (this.mouse.lastY > this.y && mouseY <= this.y);

    if (crossedLine && Math.abs(this.displacement) < 15) {
      // Calculate pluck force based on mouse speed
      const speed = Math.min(Math.abs(mouseY - this.mouse.lastY), 30);
      const direction = mouseY > this.mouse.lastY ? 1 : -1;
      
      this.pluckX = mouseX;
      this.displacement = direction * (10 + speed);
      this.velocity = direction * speed * 0.4;

      // Map X position to sound frequency (pitch increases from left to right)
      // Range: 110Hz (A2) to 330Hz (E4)
      const ratio = mouseX / this.width;
      const baseFreq = 110;
      const freq = baseFreq + ratio * 220;

      if (window.sfx) {
        window.sfx.play("pluck", freq);
      }
    }

    this.mouse.x = mouseX;
    this.mouse.lastY = mouseY;
  }

  tick() {
    // Update spring physics
    const restoringForce = -this.tension * this.displacement;
    this.velocity += restoringForce;
    this.velocity *= this.damping;
    this.displacement += this.velocity;

    // Draw frame
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Get current paper/ink colors from CSS variables
    const style = getComputedStyle(document.documentElement);
    const paperColor = style.getPropertyValue("--paper").trim();
    
    // Draw string line
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.y);
    
    if (Math.abs(this.displacement) > 0.05) {
      // Draw bezier curve representing plucked string
      this.ctx.quadraticCurveTo(this.pluckX, this.y + this.displacement, this.width, this.y);
    } else {
      this.ctx.lineTo(this.width, this.y);
    }

    // Dynamic stroke styles
    this.ctx.strokeStyle = `rgba(${paperColor}, 0.2)`;
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // Draw string center glow layer on top if vibrating
    if (Math.abs(this.displacement) > 1) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, this.y);
      this.ctx.quadraticCurveTo(this.pluckX, this.y + this.displacement, this.width, this.y);
      
      this.ctx.strokeStyle = `rgba(${paperColor}, ${Math.min(0.5, Math.abs(this.displacement) / 25)})`;
      this.ctx.lineWidth = 0.8;
      this.ctx.stroke();
    }

    requestAnimationFrame(() => this.tick());
  }
}

// Auto init on DOM load if container is present
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("syntholine")) {
    new Syntholine("syntholine");
  }
});
