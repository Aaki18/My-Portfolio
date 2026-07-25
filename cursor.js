/**
 * Aakash Lingam Portfolio Custom Smart Cursor
 * Handles custom pointer design, difference mix-blend mode, inertia-based movement,
 * and synched sound trigger feedbacks on interactive hover states.
 */

class SmartCursor {
  constructor() {
    this.el = null;
    this.mouse = { x: -100, y: -100 };
    this.pos = { x: -100, y: -100 };
    this.speed = 0.38; // Increased interpolation speed to eliminate latency and feel snappy
    this.active = false;
    this.hoveringInteractive = false;
  }

  init() {
    // Prevent double initialization
    if (document.querySelector(".smart-cursor-pointer")) return;

    // Create cursor element
    this.el = document.createElement("div");
    this.el.className = "smart-cursor-pointer";
    document.body.appendChild(this.el);

    // Add styles dynamically if not in css
    Object.assign(this.el.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "14px",
      height: "14px",
      borderRadius: "50%",
      backgroundColor: "rgba(255, 255, 255, 0.32)",
      pointerEvents: "none",
      zIndex: "9999",
      mixBlendMode: "difference",
      transform: "translate(-50%, -50%) translateZ(0)",
      transition: "transform 100ms cubic-bezier(0.22, 1, 0.36, 1), width 240ms cubic-bezier(0.16, 1, 0.3, 1), height 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 240ms cubic-bezier(0.16, 1, 0.3, 1), border-radius 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out",
      opacity: "0",
      willChange: "transform, width, height"
    });

    // Event listeners
    window.addEventListener("mousemove", (e) => this.onMouseMove(e));
    document.addEventListener("mouseenter", () => this.show());
    document.addEventListener("mouseleave", () => this.hide());

    // Bind interactive elements
    this.bindInteractiveElements();
  }

  onMouseMove(e) {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
    
    if (this.el) {
      this.el.style.transform = `translate3d(${this.mouse.x}px, ${this.mouse.y}px, 0) translate(-50%, -50%)`;
    }
    
    if (this.el.style.opacity === "0") {
      this.el.style.opacity = "1";
    }
  }

  show() {
    if (this.el) this.el.style.opacity = "1";
  }

  hide() {
    if (this.el) this.el.style.opacity = "0";
  }

  bindInteractiveElements() {
    // Use event delegation to catch hover ticks and cursor size changes
    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest('[data-cursor="interactive"], a, button, select, input[type="submit"], input[type="button"]');
      if (target) {
        if (!this.hoveringInteractive) {
          this.hoveringInteractive = true;
          this.el.style.width = "40px";
          this.el.style.height = "40px";
          this.el.style.backgroundColor = "rgba(255, 255, 255, 0.15)";
          this.el.style.borderRadius = "50%";
          
          // Trigger audio tick
          if (window.sfx) {
            window.sfx.play("hover");
          }
        }
      }
    });

    document.addEventListener("mouseout", (e) => {
      const target = e.target.closest('[data-cursor="interactive"], a, button, select, input[type="submit"], input[type="button"]');
      if (target) {
        // Check if we are moving to another interactive element
        const relatedTarget = e.relatedTarget ? e.relatedTarget.closest('[data-cursor="interactive"], a, button, select, input[type="submit"], input[type="button"]') : null;
        if (!relatedTarget) {
          this.hoveringInteractive = false;
          this.el.style.width = "14px";
          this.el.style.height = "14px";
          this.el.style.backgroundColor = "rgba(255, 255, 255, 0.32)";
        }
      }
    });

    // Click sounds on delegation
    document.addEventListener("click", (e) => {
      const target = e.target.closest('a, button, select, input[type="submit"], input[type="button"], [data-cursor="interactive"]');
      if (target && window.sfx) {
        window.sfx.play("click");
      }
    });
  }

  tick() {
    // Positioning is updated instantly in onMouseMove to eliminate latency.
  }
}

// Global Cursor Instance
const cursor = new SmartCursor();
document.addEventListener("DOMContentLoaded", () => {
  // Add smart-cursor class to html to hide default mouse pointer
  document.documentElement.classList.add("smart-cursor");
  cursor.init();
});
