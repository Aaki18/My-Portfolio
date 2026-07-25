/**
 * Aakash Lingam Portfolio Main Application Controller
 * Handles theme toggling, sound control widgets, initialization swooshes,
 * clock, and text scrambling.
 */

class TextScrambler {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 25);
      const end = start + Math.floor(Math.random() * 25);
      this.queue.push({ from, to, start, end, char: '' });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  update() {
    let output = '';
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char" style="opacity: 0.7; color: rgb(var(--signal)); font-family: monospace;">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Theme Toggle System
  const themeToggle = document.getElementById("theme-toggle");
  const sunIcon = themeToggle.querySelector(".sun-icon");
  const moonIcon = themeToggle.querySelector(".moon-icon");

  const setLightMode = (isLight) => {
    if (isLight) {
      document.documentElement.classList.add("light");
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
    } else {
      document.documentElement.classList.remove("light");
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
    }
  };

  // Load theme preference
  const savedTheme = localStorage.getItem("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  
  if (savedTheme === "light" || (!savedTheme && prefersLight)) {
    setLightMode(true);
  } else {
    setLightMode(false);
  }

  themeToggle.addEventListener("click", () => {
    const isCurrentlyLight = document.documentElement.classList.contains("light");
    setLightMode(!isCurrentlyLight);
    localStorage.setItem("theme", !isCurrentlyLight ? "light" : "dark");
    
    // Trigger transition sound
    if (window.sfx) {
      window.sfx.play("swoosh");
    }
  });


  // 2. Audio Mute & Widget Controls
  const muteBtn = document.getElementById("mute-toggle");
  const sfxStatus = document.getElementById("sfx-status-text");
  const sfxProgress = document.getElementById("sfx-progress");

  const updateSfxWidget = () => {
    if (!window.sfx) return;
    const isMuted = window.sfx.muted;
    if (isMuted) {
      if (sfxStatus) sfxStatus.textContent = "sfx muted";
      if (sfxProgress) sfxProgress.style.width = "0%";
      if (muteBtn) muteBtn.setAttribute("aria-pressed", "true");
    } else {
      if (sfxStatus) sfxStatus.textContent = "sfx active";
      if (sfxProgress) sfxProgress.style.width = "100%";
      if (muteBtn) muteBtn.setAttribute("aria-pressed", "false");
    }
  };

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      if (window.sfx) {
        const newMuted = window.sfx.toggleMute();
        updateSfxWidget();
        if (!newMuted) {
          window.sfx.play("click");
        }
      }
    });
  }

  // Init widgets
  updateSfxWidget();


  // 3. Playful Startup Audio Boot Sequence
  // Simulates a hardware diagnostic loader beep sequence
  const playBootSequence = () => {
    if (!window.sfx || window.sfx.muted) return;
    
    setTimeout(() => {
      window.sfx.play("load", 0.7); // Low beep
    }, 500);

    setTimeout(() => {
      window.sfx.play("load", 0.9); // Mid beep
    }, 700);

    setTimeout(() => {
      window.sfx.play("load", 1.2); // High beep
      
      // Dynamic loading progress label sweep
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        if (sfxStatus && !window.sfx.muted) {
          sfxStatus.textContent = `sfx loaded… ${progress}%`;
        }
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            if (sfxStatus) updateSfxWidget();
          }, 600);
        }
      }, 50);

    }, 900);
  };

  // Wait for user to interact to allow Audio Context to spin up smoothly
  const triggerBootGesture = () => {
    playBootSequence();
    window.removeEventListener("click", triggerBootGesture);
    window.removeEventListener("keydown", triggerBootGesture);
  };

  window.addEventListener("click", triggerBootGesture);
  window.addEventListener("keydown", triggerBootGesture);

  // 4. Real-time Clock Ticker
  const clockEl = document.getElementById("nav-clock");
  if (clockEl) {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      clockEl.textContent = `${hours}:${minutes}:${seconds} (gmt+5:30 / tny, in)`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 5. Hero Name Text Scrambler
  const nameEl = document.getElementById("scramble-name");
  if (nameEl) {
    const scrambler = new TextScrambler(nameEl);
    const defaultText = "aakashlingamai.exe";
    const hoverText = nameEl.getAttribute("data-scramble-to") || "aakash lingam";
    
    // Initial boot scramble on load
    setTimeout(() => {
      scrambler.setText(defaultText);
    }, 1200);

    // Scramble on hover states
    nameEl.addEventListener("mouseenter", () => {
      scrambler.setText(hoverText);
    });
    nameEl.addEventListener("mouseleave", () => {
      scrambler.setText(defaultText);
    });
  }

  // 6. Toolstack Skills Tab Swapping
  const tabBtns = document.querySelectorAll(".skills-tab-btn");
  const tabPanels = document.querySelectorAll(".skills-panel");
  
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-tab");
      
      // Deactivate all buttons
      tabBtns.forEach(b => b.classList.remove("active"));
      
      // Hide all panels with visual fade-out
      tabPanels.forEach(p => {
        p.classList.remove("active");
        p.style.display = "none";
        p.style.opacity = "0";
      });
      
      // Activate target button
      btn.classList.add("active");
      
      // Show and fade-in target panel
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.style.display = "block";
        setTimeout(() => {
          targetPanel.classList.add("active");
          targetPanel.style.opacity = "1";
        }, 10);
      }
      
      // Play click sound
      if (window.sfx) {
        window.sfx.play("click");
      }
    });
  });

  // 7. Share Portfolio Clipboard Handler with Insecure Context Fallback
  const shareBtn = document.getElementById("share-portfolio");
  if (shareBtn) {
    const shareText = shareBtn.querySelector(".btn-text");
    shareBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const url = window.location.href;
      
      const showCopied = () => {
        if (shareText) {
          const original = shareText.textContent;
          shareText.textContent = "copied!";
          if (window.sfx) {
            window.sfx.play("click");
          }
          setTimeout(() => {
            shareText.textContent = original;
          }, 2000);
        }
      };

      const fallbackCopy = (text) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand("copy");
          showCopied();
        } catch (err) {
          console.error("Fallback clipboard copy failed:", err);
        }
        document.body.removeChild(textArea);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(showCopied).catch(() => fallbackCopy(url));
      } else {
        fallbackCopy(url);
      }
    });
  }

  // 8. Contact Form Submit Sounds
  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", () => {
      if (window.sfx) {
        window.sfx.play("swoosh");
      }
    });
  }



  // 10. Resume Download Action Feedback
  const downloadLink = document.querySelector("a[download]");
  if (downloadLink) {
    downloadLink.addEventListener("click", () => {
      if (window.sfx) {
        window.sfx.play("click");
      }
      console.log("Resume download initiated.");
    });
  }

  // 11. Copy About Aakash Text Clipboard Handler
  const copyAboutBtn = document.getElementById("copy-about");
  if (copyAboutBtn) {
    const copyText = copyAboutBtn.querySelector(".btn-text");
    copyAboutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      
      // Extract text content from about intro paragraphs
      const introItems = document.querySelectorAll(".about-p");
      let aboutText = "";
      introItems.forEach(item => {
        aboutText += item.innerText.trim() + "\n\n";
      });
      aboutText = aboutText.trim();
      
      const showCopied = () => {
        if (copyText) {
          const original = copyText.textContent;
          copyText.textContent = "copied!";
          if (window.sfx) {
            window.sfx.play("click");
          }
          setTimeout(() => {
            copyText.textContent = original;
          }, 2000);
        }
      };

      const fallbackCopy = (text) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand("copy");
          showCopied();
        } catch (err) {
          console.error("Fallback about text copy failed:", err);
        }
        document.body.removeChild(textArea);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(aboutText).then(showCopied).catch(() => fallbackCopy(aboutText));
      } else {
        fallbackCopy(aboutText);
      }
    });
  }

  // 12. Mini Projects Collapsible Drawer Toggle
  const toggleBtn = document.getElementById("toggle-mini-projects");
  const drawer = document.getElementById("mini-projects-drawer");
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", () => {
      const isExpanded = drawer.classList.contains("expanded");
      if (isExpanded) {
        drawer.classList.remove("expanded");
        toggleBtn.textContent = "view mini projects";
        if (window.sfx) {
          window.sfx.play("swoosh");
        }
      } else {
        drawer.classList.add("expanded");
        toggleBtn.textContent = "hide mini projects";
        if (window.sfx) {
          window.sfx.play("click");
        }
        setTimeout(() => {
          drawer.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    });
  }

  // 13. Periodic Table of Skills Controller
  const elements = document.querySelectorAll(".periodic-element");
  const filterBtns = document.querySelectorAll(".skills-tab-btn");
  const blocks = document.querySelectorAll(".toolstack-block");
  const tooltipNum = document.querySelector(".tooltip-num");
  const tooltipName = document.querySelector(".tooltip-name");
  const tooltipDesc = document.querySelector(".tooltip-desc");

  if (elements.length > 0) {
    // Hover Element Details Tooltip
    elements.forEach(el => {
      if (el.classList.contains("empty-element")) return;

      el.addEventListener("mouseenter", () => {
        const num = el.querySelector(".element-num").textContent;
        const name = el.getAttribute("data-name");
        const desc = el.getAttribute("data-desc");

        if (tooltipNum) tooltipNum.textContent = num.padStart(2, '0');
        if (tooltipName) tooltipName.textContent = name;
        if (tooltipDesc) tooltipDesc.textContent = desc;

        if (window.sfx) {
          window.sfx.play("click");
        }
      });

      el.addEventListener("mouseleave", () => {
        if (tooltipNum) tooltipNum.textContent = "00";
        if (tooltipName) tooltipName.textContent = "hover any element";
        if (tooltipDesc) tooltipDesc.textContent = "details about the technical tool will appear here as you browse the periodic table grid.";
      });
    });

    // Filtering elements by category & toggling active blocks
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");

        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        // Toggle active block borders and dims
        blocks.forEach(block => {
          block.className = "toolstack-block"; // reset classes
          
          if (filter === "all") {
            // all blocks are bright
          } else {
            const hasClass = block.id.includes(filter);
            if (hasClass) {
              block.classList.add("active-block");
            } else {
              block.classList.add("dimmed-block");
            }
          }
        });

        // Also toggle individual element dims
        elements.forEach(el => {
          if (el.classList.contains("empty-element")) return;
          
          let match = false;
          if (filter === "all") {
            match = true;
          } else if (filter === "ai-databases") {
            match = el.classList.contains("ai-ds") || el.classList.contains("databases");
          } else {
            match = el.classList.contains(filter);
          }

          if (match) {
            el.classList.remove("dimmed");
          } else {
            el.classList.add("dimmed");
          }
        });

        if (window.sfx) {
          window.sfx.play("click");
        }
      });
    });
  }
});
