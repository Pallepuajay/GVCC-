// Secure Custom Video Player Engine - GVCC Learning Portal

const CustomPlayer = {
  video: null,
  wrapper: null,
  slider: null,
  fill: null,
  playBtn: null,
  pauseBtn: null,
  currentTimeText: null,
  durationTimeText: null,
  volumeBtn: null,
  volumeSlider: null,
  speedBtn: null,
  speedDropdown: null,
  fullscreenBtn: null,
  watermarkCanvas: null,
  watermarkText: null,
  ticksContainer: null,
  mouseShield: null,

  // Watermark Animation variables
  watermarkX: 50,
  watermarkY: 50,
  watermarkDx: 1.2,
  watermarkDy: 0.9,
  watermarkAnimFrameId: null,
  currentUser: null,

  init(user) {
    this.currentUser = user;
    this.cacheElements();
    this.bindEvents();
    this.setupWatermarkAnimation();
  },

  cacheElements() {
    this.video = document.getElementById("portal-video");
    this.wrapper = document.getElementById("custom-video-wrapper");
    this.slider = document.getElementById("progress-slider");
    this.fill = document.getElementById("timeline-fill");
    this.playBtn = document.getElementById("ctrl-play");
    this.pauseBtn = document.getElementById("ctrl-pause");
    this.currentTimeText = document.getElementById("current-time");
    this.durationTimeText = document.getElementById("duration-time");
    this.volumeBtn = document.getElementById("ctrl-volume");
    this.volumeSlider = document.getElementById("volume-slider");
    this.speedBtn = document.getElementById("speed-btn");
    this.speedDropdown = document.getElementById("speed-menu-dropdown");
    this.fullscreenBtn = document.getElementById("ctrl-fullscreen");
    this.watermarkCanvas = document.getElementById("watermark-canvas");
    this.watermarkText = document.getElementById("floating-watermark");
    this.ticksContainer = document.getElementById("timeline-ticks-container");
    this.mouseShield = document.getElementById("video-mouse-shield");
  },

  bindEvents() {
    if (!this.video) return;

    // Playback events
    this.playBtn.addEventListener("click", () => this.play());
    this.pauseBtn.addEventListener("click", () => this.pause());
    
    // Clicking on shield toggles play/pause (like standard player click)
    this.mouseShield.addEventListener("click", () => {
      if (this.video.paused) {
        this.play();
      } else {
        this.pause();
      }
    });

    // Time/Progress updates
    this.video.addEventListener("timeupdate", () => this.onTimeUpdate());
    this.video.addEventListener("loadedmetadata", () => this.onMetadataLoaded());
    this.slider.addEventListener("input", (e) => this.seek(e.target.value));

    // Rewind / Forward (10s)
    document.getElementById("ctrl-rewind").addEventListener("click", () => this.skip(-10));
    document.getElementById("ctrl-forward").addEventListener("click", () => this.skip(10));

    // Volume Events
    this.volumeBtn.addEventListener("click", () => this.toggleMute());
    this.volumeSlider.addEventListener("input", (e) => this.setVolume(e.target.value));

    // Speed Menu Events
    this.speedBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.speedDropdown.classList.toggle("show");
    });
    
    document.querySelectorAll(".speed-opt").forEach(opt => {
      opt.addEventListener("click", (e) => {
        const speed = parseFloat(e.target.getAttribute("data-speed"));
        this.setPlaybackSpeed(speed);
      });
    });

    document.addEventListener("click", () => {
      this.speedDropdown.classList.remove("show");
    });

    // Fullscreen Event
    this.fullscreenBtn.addEventListener("click", () => this.toggleFullscreen());

    // Security Block - Mouse Right Click & Drag Prevention
    this.wrapper.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      // Record a log warning internally without modal popup to avoid breaking user experience on right-clicks
      if (window.App) {
        window.App.logSecurityAlert("Right-Click attempt blocked on Video Player");
      }
    });

    this.video.addEventListener("dragstart", (e) => e.preventDefault());
    this.mouseShield.addEventListener("dragstart", (e) => e.preventDefault());

    // Tab switch blur security listeners
    window.addEventListener("blur", () => this.triggerSecurityBlur());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        this.triggerSecurityBlur();
      }
    });

    // Click handler on blur overlay to dismiss
    const blurOverlay = document.getElementById("blur-protection-overlay");
    blurOverlay.addEventListener("click", () => this.dismissSecurityBlur());
  },

  loadVideo(url, title, instructor, desc) {
    this.pause();
    this.video.src = url;
    this.video.load();

    document.getElementById("video-detail-title").textContent = title;
    document.getElementById("video-detail-instructor").textContent = instructor;
    document.getElementById("video-detail-description").textContent = desc;

    // Reset progress slider & fills
    this.slider.value = 0;
    this.fill.style.width = "0%";
  },

  play() {
    // If screen is blurred, dismiss blur first
    if (this.wrapper.classList.contains("blurred")) {
      this.dismissSecurityBlur();
    }
    
    this.video.play()
      .then(() => {
        this.playBtn.style.display = "none";
        this.pauseBtn.style.display = "flex";
      })
      .catch(err => console.log("Playback error:", err));
  },

  pause() {
    this.video.pause();
    this.playBtn.style.display = "flex";
    this.pauseBtn.style.display = "none";
  },

  skip(seconds) {
    this.video.currentTime = Math.max(0, Math.min(this.video.duration, this.video.currentTime + seconds));
    this.onTimeUpdate();
  },

  seek(percentage) {
    if (!this.video.duration) return;
    const time = (percentage / 100) * this.video.duration;
    this.video.currentTime = time;
    this.onTimeUpdate();
  },

  seekToTimestamp(seconds) {
    this.video.currentTime = seconds;
    this.onTimeUpdate();
    this.play();
  },

  setVolume(val) {
    this.video.volume = val;
    this.video.muted = (val === 0);
    this.updateVolumeIcon();
  },

  toggleMute() {
    this.video.muted = !this.video.muted;
    this.updateVolumeIcon();
  },

  updateVolumeIcon() {
    const volHigh = document.getElementById("vol-high-icon");
    const volMute = document.getElementById("vol-mute-icon");

    if (this.video.muted || this.video.volume === 0) {
      volHigh.style.display = "none";
      volMute.style.display = "block";
      this.volumeSlider.value = 0;
    } else {
      volHigh.style.display = "block";
      volMute.style.display = "none";
      this.volumeSlider.value = this.video.volume;
    }
  },

  setPlaybackSpeed(speed) {
    this.video.playbackRate = speed;
    this.speedBtn.textContent = `${speed}x`;
    this.speedDropdown.classList.remove("show");
  },

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      this.wrapper.requestFullscreen()
        .catch(err => console.log("Fullscreen request failed:", err));
    } else {
      document.exitFullscreen();
    }
  },

  onMetadataLoaded() {
    this.durationTimeText.textContent = this.formatTime(this.video.duration);
    this.resizeWatermarkCanvas();
  },

  onTimeUpdate() {
    if (!this.video.duration) return;
    const current = this.video.currentTime;
    const duration = this.video.duration;
    
    // Update numeric displays
    this.currentTimeText.textContent = this.formatTime(current);
    
    // Update timeline sliders
    const percentage = (current / duration) * 100;
    this.slider.value = percentage;
    this.fill.style.width = `${percentage}%`;

    // Record continue watching progress in App state
    if (window.App && window.App.activeLessonId) {
      window.App.updateLessonProgress(window.App.activeLessonId, current, duration);
    }
  },

  formatTime(secs) {
    if (isNaN(secs)) return "00:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  },

  /* SECURITY BLUR ON FOCUS LOSS */
  triggerSecurityBlur() {
    if (this.video && !this.video.paused) {
      this.pause();
    }
    if (this.wrapper && !this.wrapper.classList.contains("blurred")) {
      this.wrapper.classList.add("blurred");
      if (window.App) {
        window.App.logSecurityAlert("Document focus lost - Video player secured (Blurred)");
      }
    }
  },

  dismissSecurityBlur() {
    if (this.wrapper) {
      this.wrapper.classList.remove("blurred");
    }
  },

  /* TIMELINE BOOKMARK INDICATOR TICKS */
  renderTimelineTicks(bookmarks) {
    this.ticksContainer.innerHTML = "";
    if (!this.video || isNaN(this.video.duration) || this.video.duration === 0) {
      // If metadata not loaded yet, retry shortly
      setTimeout(() => this.renderTimelineTicks(bookmarks), 300);
      return;
    }

    const duration = this.video.duration;
    
    bookmarks.forEach(bm => {
      const percentage = (bm.timestamp / duration) * 100;
      
      const tick = document.createElement("div");
      tick.className = "bookmark-tick";
      tick.style.left = `${percentage}%`;
      tick.setAttribute("data-note", `${bm.name || 'Bookmark'} (${this.formatTime(bm.timestamp)})`);
      
      // Prevent clicking tick from dragging progress bar slider
      tick.addEventListener("click", (e) => {
        e.stopPropagation();
        this.seekToTimestamp(bm.timestamp);
      });

      this.ticksContainer.appendChild(tick);
    });
  },

  /* BOUNCING & GLOWING CANVAS WATERMARK OVERLAY */
  setupWatermarkAnimation() {
    this.resizeWatermarkCanvas();
    window.addEventListener("resize", () => this.resizeWatermarkCanvas());

    if (this.watermarkAnimFrameId) {
      cancelAnimationFrame(this.watermarkAnimFrameId);
    }

    const drawWatermark = () => {
      if (!this.watermarkCanvas) return;
      const ctx = this.watermarkCanvas.getContext("2d");
      if (!ctx) return;

      const w = this.watermarkCanvas.width;
      const h = this.watermarkCanvas.height;

      // Clear canvas
      ctx.clearRect(0, 0, w, h);

      // Canvas dynamic user details string
      const dateStr = new Date().toLocaleDateString();
      const timeStr = new Date().toLocaleTimeString();
      const watermarkString = `Aegis Study Secure Stream • ${this.currentUser.name} • ${this.currentUser.email} • IP: ${this.currentUser.ip} • ${dateStr} ${timeStr}`;

      // Update bouncing coordinate positions
      this.watermarkX += this.watermarkDx;
      this.watermarkY += this.watermarkDy;

      // Dynamic font measurements to detect bouncing boundaries
      ctx.font = "bold 13px monospace";
      const textWidth = ctx.measureText(watermarkString).width;
      const textHeight = 13;

      // Horizontal bounce
      if (this.watermarkX + textWidth > w || this.watermarkX < 5) {
        this.watermarkDx = -this.watermarkDx;
      }
      // Vertical bounce
      if (this.watermarkY > h - 10 || this.watermarkY < textHeight + 10) {
        this.watermarkDy = -this.watermarkDy;
      }

      // Render the floating watermark text with very safe low opacity
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.fillText(watermarkString, this.watermarkX, this.watermarkY);

      // Render static diagonal grids watermarks to make scrubbing screenshots highly trace-verified
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-25 * Math.PI / 180);
      ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
      ctx.font = "bold 20px sans-serif";
      
      const gridText = `${this.currentUser.email} [${this.currentUser.ip}]`;
      ctx.fillText(gridText, -textWidth/2, -100);
      ctx.fillText(gridText, -textWidth/2, 0);
      ctx.fillText(gridText, -textWidth/2, 100);
      ctx.restore();

      // Render details in the moving DOM text as fallback mechanism
      if (this.watermarkText) {
        this.watermarkText.textContent = `${this.currentUser.name} [${this.currentUser.ip}]`;
        this.watermarkText.style.left = `${(this.watermarkX / w) * 80}%`;
        this.watermarkText.style.top = `${(this.watermarkY / h) * 80}%`;
      }

      this.watermarkAnimFrameId = requestAnimationFrame(drawWatermark);
    };

    this.watermarkAnimFrameId = requestAnimationFrame(drawWatermark);
  },

  resizeWatermarkCanvas() {
    if (this.watermarkCanvas && this.wrapper) {
      this.watermarkCanvas.width = this.wrapper.clientWidth;
      this.watermarkCanvas.height = this.wrapper.clientHeight;
    }
  },

  destroy() {
    this.pause();
    if (this.watermarkAnimFrameId) {
      cancelAnimationFrame(this.watermarkAnimFrameId);
    }
  }
};
