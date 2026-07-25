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
    this.speed = 0.72; // Increased cursor speed for extremely snappy, instant-feeling tracking
    this.active = false;
    this.hoveringInteractive = false;
    this.hoveredElement = null;
  }

  init() {
    // Prevent double initialization
    if (document.querySelector(".smart-cursor-pointer")) return;

    // Create cursor element
    this.el = document.createElement("div");
    this.el.className = "smart-cursor-pointer";
    document.body.appendChild(this.el);

    // Add styles dynamically if not in css
    // NOTE: We removed transform from transition properties because it is animated via requestAnimationFrame.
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
      transition: "width 240ms cubic-bezier(0.16, 1, 0.3, 1), height 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 240ms cubic-bezier(0.16, 1, 0.3, 1), border-radius 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out",
      opacity: "0",
      willChange: "transform, width, height"
    });

    // Event listeners
    window.addEventListener("mousemove", (e) => this.onMouseMove(e));
    document.addEventListener("mouseleave", () => this.hide());
    window.addEventListener("blur", () => this.hide());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.hide();
    });

    // Bind interactive elements
    this.bindInteractiveElements();

    // Start requestAnimationFrame loop
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
  }

  onMouseMove(e) {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
    
    // Set position instantly on the first move to avoid sliding from (-100, -100)
    if (!this.active) {
      this.pos.x = this.mouse.x;
      this.pos.y = this.mouse.y;
      this.active = true;
    }
    
    if (this.el && this.el.style.opacity === "0") {
      this.el.style.opacity = "1";
    }
  }

  show() {
    if (this.el) this.el.style.opacity = "1";
  }

  hide() {
    if (this.el) {
      this.el.style.opacity = "0";
      // Reset hover styles to default
      this.el.style.width = "14px";
      this.el.style.height = "14px";
      this.el.style.backgroundColor = "rgba(255, 255, 255, 0.32)";
    }
    this.hoveringInteractive = false;
    this.hoveredElement = null;
    this.active = false; // Reset active state so it snaps on re-entry
  }

  bindInteractiveElements() {
    // Use event delegation to catch hover ticks and cursor size changes
    document.addEventListener("mouseover", (e) => {
      if (!e.target || typeof e.target.closest !== "function") return;
      const target = e.target.closest('[data-cursor="interactive"], a, button, select, input[type="submit"], input[type="button"]');
      if (target) {
        if (this.hoveredElement !== target) {
          this.hoveredElement = target;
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
      if (!e.target || typeof e.target.closest !== "function") return;
      const target = e.target.closest('[data-cursor="interactive"], a, button, select, input[type="submit"], input[type="button"]');
      if (target) {
        // Check if we are moving to another interactive element
        const relatedTarget = (e.relatedTarget && typeof e.relatedTarget.closest === "function")
          ? e.relatedTarget.closest('[data-cursor="interactive"], a, button, select, input[type="submit"], input[type="button"]')
          : null;
        if (!relatedTarget) {
          this.hoveredElement = null;
          this.hoveringInteractive = false;
          this.el.style.width = "14px";
          this.el.style.height = "14px";
          this.el.style.backgroundColor = "rgba(255, 255, 255, 0.32)";
        } else if (relatedTarget !== this.hoveredElement) {
          // Moving to a different interactive element: update reference and play sound
          this.hoveredElement = relatedTarget;
          if (window.sfx) {
            window.sfx.play("hover");
          }
        }
      }
    });

    // Click sounds on delegation
    document.addEventListener("click", (e) => {
      if (!e.target || typeof e.target.closest !== "function") return;
      const target = e.target.closest('a, button, select, input[type="submit"], input[type="button"], [data-cursor="interactive"]');
      if (target && window.sfx) {
        window.sfx.play("click");
      }
    });
  }

  tick() {
    if (this.active && this.el) {
      const dx = this.mouse.x - this.pos.x;
      const dy = this.mouse.y - this.pos.y;
      
      // Optimization: Only update DOM transform if position changes by > 0.05px
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        this.pos.x += dx * this.speed;
        this.pos.y += dy * this.speed;
        this.el.style.transform = `translate3d(${this.pos.x}px, ${this.pos.y}px, 0) translate(-50%, -50%)`;
      }
    }
    requestAnimationFrame(this.tick);
  }
}

// Global Cursor Instance
const cursor = new SmartCursor();
document.addEventListener("DOMContentLoaded", () => {
  // Support touch-capable laptops/desktops with hover support, but disable on pure touch mobile devices.
  const hasHover = window.matchMedia("(any-hover: hover)").matches;
  
  if (hasHover) {
    // Add smart-cursor class to html to hide default mouse pointer
    document.documentElement.classList.add("smart-cursor");
    cursor.init();
  }
});
