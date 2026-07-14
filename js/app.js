// Main Application Controller - GVCC Learning Portal

window.App = {
  // Global State
  currentUser: null,
  activeCourseId: null,
  activeLessonId: null,
  activeCategory: "all",
  searchQuery: "",
  
  // Storage keys (prefixed for safety)
  storageKeys: {
    bookmarks: "aegis_bookmarks",
    progress: "aegis_lesson_progress",
    securityLogs: "aegis_security_logs"
  },

  // State caches
  bookmarks: [],
  progress: {},
  securityLogs: [],

  init() {
    this.loadState();
    this.bindGlobalEvents();
    this.setupScreenshotInterceptors();
  },

  // Triggered by AuthManager on successful session
  onLoginSuccess(user) {
    this.currentUser = user;
    
    // Inject user context into CustomPlayer
    if (window.CustomPlayer) {
      window.CustomPlayer.init(user);
    }
    
    // Load dashboard elements
    this.renderDashboard();
    this.updateStats();
    this.renderProfile();
  },

  loadState() {
    this.bookmarks = JSON.parse(localStorage.getItem(this.storageKeys.bookmarks) || "[]");
    this.progress = JSON.parse(localStorage.getItem(this.storageKeys.progress) || "{}");
    this.securityLogs = JSON.parse(localStorage.getItem(this.storageKeys.securityLogs) || "[]");
  },

  saveState() {
    localStorage.setItem(this.storageKeys.bookmarks, JSON.stringify(this.bookmarks));
    localStorage.setItem(this.storageKeys.progress, JSON.stringify(this.progress));
    localStorage.setItem(this.storageKeys.securityLogs, JSON.stringify(this.securityLogs));
  },

  bindGlobalEvents() {
    // Navigation / Dashboard buttons
    document.getElementById("logo-nav").addEventListener("click", () => this.switchView("dashboard"));
    document.getElementById("back-to-dashboard").addEventListener("click", () => this.switchView("dashboard"));
    document.getElementById("profile-back-dashboard").addEventListener("click", () => this.switchView("dashboard"));
    
    // Header user profile click opens profile analytics view
    document.getElementById("profile-badge-nav").addEventListener("click", () => this.switchView("analytics"));
    document.getElementById("btn-stats-nav").addEventListener("click", () => this.switchView("analytics"));

    // Global Search Input
    const searchInput = document.getElementById("global-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderDashboard();
      });
    }

    // Theme Toggle Handler
    const themeBtn = document.getElementById("theme-toggle");
    const sunIcon = document.getElementById("theme-sun-icon");
    const moonIcon = document.getElementById("theme-moon-icon");
    
    themeBtn.addEventListener("click", () => {
      const html = document.documentElement;
      if (html.getAttribute("data-theme") === "dark") {
        html.setAttribute("data-theme", "light");
        sunIcon.style.display = "block";
        moonIcon.style.display = "none";
      } else {
        html.setAttribute("data-theme", "dark");
        sunIcon.style.display = "none";
        moonIcon.style.display = "block";
      }
    });

    // Sidebar panels switching
    const lessonsTab = document.getElementById("pane-tab-lessons");
    const bookmarksTab = document.getElementById("pane-tab-bookmarks");
    const lessonsList = document.getElementById("lesson-playlist-container");
    const bookmarksList = document.getElementById("video-bookmarks-container");

    lessonsTab.addEventListener("click", () => {
      lessonsTab.classList.add("active");
      bookmarksTab.classList.remove("active");
      lessonsList.style.display = "flex";
      bookmarksList.style.display = "none";
    });

    bookmarksTab.addEventListener("click", () => {
      bookmarksTab.classList.add("active");
      lessonsTab.classList.remove("active");
      bookmarksList.style.display = "flex";
      lessonsList.style.display = "none";
      this.renderLessonBookmarks();
    });

    // Add Bookmark Click Trigger
    document.getElementById("btn-add-bookmark").addEventListener("click", () => this.openBookmarkModal());
    document.getElementById("btn-bookmark-cancel").addEventListener("click", () => this.closeBookmarkModal());
    document.getElementById("btn-bookmark-save").addEventListener("click", () => this.saveBookmark());

    // Security warning Modal dismiss
    document.getElementById("btn-security-close").addEventListener("click", () => {
      document.getElementById("security-modal").classList.remove("show");
    });
  },

  /* RENDER CORE VIEWS */
  switchView(viewName) {
    const dashboard = document.getElementById("dashboard-view");
    const videoDetail = document.getElementById("video-detail-view");
    const analytics = document.getElementById("analytics-view");

    // Hide all
    dashboard.style.display = "none";
    videoDetail.style.display = "none";
    analytics.style.display = "none";

    // Stop video if switching away from video player
    if (viewName !== "player" && window.CustomPlayer) {
      window.CustomPlayer.pause();
    }

    if (viewName === "dashboard") {
      dashboard.style.display = "block";
      this.renderDashboard();
      this.updateStats();
    } else if (viewName === "player") {
      videoDetail.style.display = "grid";
      this.renderLessonPlaylist();
      this.renderLessonBookmarks();
    } else if (viewName === "analytics") {
      analytics.style.display = "block";
      this.renderProfile();
    }
  },

  renderDashboard() {
    const welcome = document.getElementById("welcome-message");
    if (welcome && this.currentUser) {
      welcome.textContent = `Welcome back, ${this.currentUser.name}!`;
    }

    // 1. Render Continue Watching Section
    this.renderContinueWatching();

    // 2. Render Courses Grid
    const courseGrid = document.getElementById("course-grid");
    courseGrid.innerHTML = "";

    COURSES.forEach(course => {
      // Category fit
      if (this.activeCategory !== "all" && course.category !== this.activeCategory) {
        return;
      }

      // Search query filter (matches course title, description, or instructor)
      const matchesSearch = course.title.toLowerCase().includes(this.searchQuery) ||
                            course.description.toLowerCase().includes(this.searchQuery) ||
                            course.instructor.toLowerCase().includes(this.searchQuery);

      if (this.searchQuery && !matchesSearch) {
        return;
      }

      // Calculate overall completion percent of course
      let totalLessons = course.lessons.length;
      let completedLessons = 0;
      course.lessons.forEach(les => {
        const prog = this.progress[les.id];
        if (prog && prog.percent >= 90) {
          completedLessons++;
        }
      });
      const courseProgressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      const firstLesson = course.lessons[0];

      const card = document.createElement("div");
      card.className = "course-card";
      card.innerHTML = `
        <div class="card-thumbnail-wrapper">
          <img class="card-thumbnail" src="${course.thumbnail}" alt="${course.title}">
          <div class="play-badge">
            <div class="play-badge-icon">▶</div>
          </div>
          <span class="card-tag">${course.category}</span>
          ${courseProgressPercent > 0 ? `<div class="card-progress-bar" style="width: ${courseProgressPercent}%"></div>` : ''}
        </div>
        <div class="card-content">
          <div class="card-category">${course.instructor}</div>
          <h4 class="card-title">${course.title}</h4>
          <p class="card-desc">${course.description}</p>
          <div class="card-footer">
            <span class="card-instructor">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              ${course.lessons.length} lessons
            </span>
            <span class="card-duration">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Course Pack
            </span>
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        this.openCoursePlayer(course.id, firstLesson.id);
      });

      courseGrid.appendChild(card);
    });

    if (courseGrid.children.length === 0) {
      courseGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);">
          No courses matching "${this.searchQuery}" were found.
        </div>
      `;
    }
  },

  renderContinueWatching() {
    const section = document.getElementById("continue-section");
    const grid = document.getElementById("continue-grid");
    grid.innerHTML = "";

    // Find in-progress lessons (percent between 1% and 95%)
    const inProgressList = [];
    
    COURSES.forEach(course => {
      course.lessons.forEach(lesson => {
        const prog = this.progress[lesson.id];
        if (prog && prog.percent > 0 && prog.percent < 95) {
          inProgressList.push({
            course,
            lesson,
            prog
          });
        }
      });
    });

    if (inProgressList.length === 0) {
      section.style.display = "none";
      return;
    }

    section.style.display = "block";

    inProgressList.forEach(item => {
      const card = document.createElement("div");
      card.className = "course-card";
      card.style.flexDirection = "row";
      card.style.minHeight = "120px";
      
      card.innerHTML = `
        <div class="card-thumbnail-wrapper" style="width: 150px; aspect-ratio: auto; flex-shrink: 0;">
          <img class="card-thumbnail" src="${item.lesson.thumbnail}" alt="${item.lesson.title}">
          <div class="play-badge" style="opacity: 1; background: rgba(0,0,0,0.3)">
            <div class="play-badge-icon" style="width:36px; height:36px; font-size:1rem;">▶</div>
          </div>
          <div class="card-progress-bar" style="width: ${item.prog.percent}%"></div>
        </div>
        <div class="card-content" style="padding: 12px; justify-content: center;">
          <div class="card-category" style="margin-bottom: 2px;">${item.course.title}</div>
          <h4 class="card-title" style="font-size: 0.95rem; margin-bottom: 2px; -webkit-line-clamp: 1;">${item.lesson.title}</h4>
          <span style="font-size: 0.75rem; color: var(--text-muted);">
            Progress: ${Math.round(item.prog.percent)}% (${window.CustomPlayer.formatTime(item.prog.time)} watched)
          </span>
        </div>
      `;

      card.addEventListener("click", () => {
        this.openCoursePlayer(item.course.id, item.lesson.id);
        // Seek to saved position shortly after loading
        setTimeout(() => {
          window.CustomPlayer.seekToTimestamp(item.prog.time);
        }, 500);
      });

      grid.appendChild(card);
    });
  },

  updateStats() {
    // 1. Calculate total watched time
    let totalSec = 0;
    let progressSums = 0;
    let counts = 0;
    
    Object.keys(this.progress).forEach(key => {
      totalSec += this.progress[key].time || 0;
      progressSums += this.progress[key].percent || 0;
      counts++;
    });

    const mins = Math.round(totalSec / 60);
    document.getElementById("stat-watch-time").textContent = `${mins}m`;

    // 2. Count bookmarks
    document.getElementById("stat-bookmarks-count").textContent = this.bookmarks.length;

    // 3. Average progress
    const avgProg = counts > 0 ? Math.round(progressSums / counts) : 0;
    document.getElementById("stat-progress").textContent = `${avgProg}%`;
  },

  /* VIDEO DETAILED PLAYBACK RENDERERS */
  openCoursePlayer(courseId, lessonId) {
    this.activeCourseId = courseId;
    this.activeLessonId = lessonId;

    const course = COURSES.find(c => c.id === courseId);
    const lesson = course.lessons.find(l => l.id === lessonId);

    this.switchView("player");

    // Load URL in Custom Player
    window.CustomPlayer.loadVideo(
      lesson.videoUrl, 
      lesson.title, 
      course.instructor, 
      lesson.description
    );

    // Auto-update timeline bookmark ticks for this video
    this.renderTimelineTicksForActiveVideo();
  },

  renderLessonPlaylist() {
    const list = document.getElementById("lesson-playlist-container");
    list.innerHTML = "";

    const course = COURSES.find(c => c.id === this.activeCourseId);
    if (!course) return;

    course.lessons.forEach(les => {
      const isPlaying = les.id === this.activeLessonId;
      const prog = this.progress[les.id];
      const percent = prog ? Math.round(prog.percent) : 0;

      const card = document.createElement("div");
      card.className = `lesson-card ${isPlaying ? 'active' : ''}`;
      
      card.innerHTML = `
        <div class="lesson-card-thumb">
          <img src="${les.thumbnail}" alt="${les.title}">
        </div>
        <div class="lesson-card-info">
          <div class="lesson-card-title">${les.title}</div>
          <div class="lesson-card-meta">
            <span>Duration: ${les.duration}</span>
            ${percent > 0 ? `<span style="color: var(--color-primary);">${percent}% completed</span>` : ''}
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        this.openCoursePlayer(this.activeCourseId, les.id);
      });

      list.appendChild(card);
    });
  },

  renderLessonBookmarks() {
    const container = document.getElementById("video-bookmarks-container");
    const countBadge = document.getElementById("current-bookmarks-count");
    container.innerHTML = "";

    // Filter bookmarks for current active lesson
    const currentBookmarks = this.bookmarks.filter(bm => bm.videoId === this.activeLessonId)
                                .sort((a, b) => a.timestamp - b.timestamp);

    countBadge.textContent = currentBookmarks.length;

    if (currentBookmarks.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 32px 16px; color: var(--text-muted); font-size: 0.85rem;">
          No bookmarks saved for this lesson. Click "Add Bookmark" to flag an important section.
        </div>
      `;
      return;
    }

    currentBookmarks.forEach(bm => {
      const timeStr = window.CustomPlayer.formatTime(bm.timestamp);
      const name = bm.name || "Untitled Bookmark";

      const item = document.createElement("div");
      item.className = "bookmark-item";
      
      item.innerHTML = `
        <div class="bookmark-item-left">
          <span class="bookmark-badge">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            ${timeStr}
          </span>
          <div class="bookmark-details">
            <span class="bookmark-name allow-select">${name}</span>
            <span class="bookmark-time-text">Created: ${new Date(bm.created).toLocaleDateString()}</span>
          </div>
        </div>
        <div class="bookmark-actions">
          <button class="action-btn" title="Edit Note" onclick="window.App.editBookmarkNote('${bm.id}')">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"></path></svg>
          </button>
          <button class="action-btn delete" title="Delete Bookmark" onclick="window.App.deleteBookmark('${bm.id}')">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
      `;

      // Jump to bookmark time when left side clicked
      item.querySelector(".bookmark-item-left").addEventListener("click", () => {
        window.CustomPlayer.seekToTimestamp(bm.timestamp);
      });

      container.appendChild(item);
    });
  },

  renderTimelineTicksForActiveVideo() {
    const currentBookmarks = this.bookmarks.filter(bm => bm.videoId === this.activeLessonId);
    window.CustomPlayer.renderTimelineTicks(currentBookmarks);
  },

  /* PROGRESS LOGS */
  updateLessonProgress(lessonId, curTime, duration) {
    if (duration === 0) return;
    const percent = (curTime / duration) * 100;
    
    // Save or update
    this.progress[lessonId] = {
      time: curTime,
      duration: duration,
      percent: percent,
      lastUpdated: new Date().toISOString()
    };
    
    this.saveState();
  },

  /* BOOKMARK DIALOG ACTIONS */
  openBookmarkModal() {
    // Pause stream
    window.CustomPlayer.pause();
    
    const curTime = window.CustomPlayer.video.currentTime;
    const displayTime = window.CustomPlayer.formatTime(curTime);
    
    document.getElementById("bookmark-timestamp-display").textContent = displayTime;
    document.getElementById("bookmark-name").value = "";
    document.getElementById("bookmark-modal-heading").textContent = "Create Bookmark";
    
    // Bind temp variables to container element
    const modal = document.getElementById("bookmark-modal");
    modal.setAttribute("data-mode", "create");
    modal.setAttribute("data-time", curTime);
    modal.classList.add("show");
  },

  closeBookmarkModal() {
    document.getElementById("bookmark-modal").classList.remove("show");
  },

  saveBookmark() {
    const modal = document.getElementById("bookmark-modal");
    const mode = modal.getAttribute("data-mode");
    const note = document.getElementById("bookmark-name").value.trim();

    if (mode === "create") {
      const curTime = parseFloat(modal.getAttribute("data-time"));
      const newBookmark = {
        id: "bm-" + Date.now() + Math.floor(Math.random() * 100),
        videoId: this.activeLessonId,
        name: note || "Flagged Point",
        timestamp: curTime,
        created: new Date().toISOString()
      };

      this.bookmarks.push(newBookmark);
    } else if (mode === "edit") {
      const editId = modal.getAttribute("data-edit-id");
      const foundIdx = this.bookmarks.findIndex(b => b.id === editId);
      if (foundIdx !== -1) {
        this.bookmarks[foundIdx].name = note || "Flagged Point";
      }
    }

    this.saveState();
    this.closeBookmarkModal();
    
    // Refresh panels & ticks
    this.renderLessonBookmarks();
    this.renderTimelineTicksForActiveVideo();
    this.updateStats();
  },

  editBookmarkNote(id) {
    const bm = this.bookmarks.find(b => b.id === id);
    if (!bm) return;

    window.CustomPlayer.pause();

    const modal = document.getElementById("bookmark-modal");
    modal.setAttribute("data-mode", "edit");
    modal.setAttribute("data-edit-id", id);
    
    document.getElementById("bookmark-modal-heading").textContent = "Edit Bookmark Note";
    document.getElementById("bookmark-timestamp-display").textContent = window.CustomPlayer.formatTime(bm.timestamp);
    document.getElementById("bookmark-name").value = bm.name;
    
    modal.classList.add("show");
  },

  deleteBookmark(id) {
    if (confirm("Are you sure you want to delete this bookmark?")) {
      this.bookmarks = this.bookmarks.filter(b => b.id !== id);
      this.saveState();
      this.renderLessonBookmarks();
      this.renderTimelineTicksForActiveVideo();
      this.updateStats();
    }
  },

  /* SECURITY INTERCEPTIONS & LOGGING */
  setupScreenshotInterceptors() {
    // 1. Keyboard combinations blocker
    window.addEventListener("keydown", (e) => {
      let isViolation = false;
      let logMessage = "";

      // PrintScreen Key detection
      if (e.key === "PrintScreen" || e.keyCode === 44) {
        isViolation = true;
        logMessage = "Print Screen Key pressed";
      }
      
      // Ctrl+P / Command+P (Print Page)
      if ((e.ctrlKey || e.metaKey) && e.key === "p") {
        isViolation = true;
        logMessage = "Print Command Intercepted (Ctrl+P / Cmd+P)";
      }

      // F12 key (Inspection Tool shortcut)
      if (e.key === "F12") {
        isViolation = true;
        logMessage = "F12 key pressed (Developer Tools opening attempt)";
      }

      // Windows Snipping Shortcut (Win+Shift+S)
      if ((e.key === "S" || e.key === "s") && e.metaKey && e.shiftKey) {
        isViolation = true;
        logMessage = "Windows Snipping Tool shortcut combination intercepted";
      }

      // macOS Snipping Shortcuts (Cmd+Shift+3 or Cmd+Shift+4)
      if (e.metaKey && e.shiftKey && (e.key === "3" || e.key === "4")) {
        isViolation = true;
        logMessage = "macOS Screen Capture shortcut combination intercepted";
      }

      // DevTools shortcuts: Ctrl+Shift+I / Command+Alt+I
      if ((e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j")) || 
          (e.metaKey && e.altKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j"))) {
        isViolation = true;
        logMessage = "Developer Tools shortcut combination intercepted";
      }

      if (isViolation) {
        e.preventDefault();
        e.stopPropagation();
        
        // Trigger high impact popup warnings
        this.triggerSecurityWarningPopup(logMessage);
      }
    }, true);
  },

  triggerSecurityWarningPopup(logDetails) {
    // Pause playback immediately
    if (window.CustomPlayer) {
      window.CustomPlayer.pause();
      window.CustomPlayer.triggerSecurityBlur();
    }

    // Attempt clipboard overwriting (so whatever screen grab they did paste standard text instead)
    this.hijackClipboard();

    // Log the security threat
    this.logSecurityAlert(logDetails);

    // Show warning dialog modal overlay
    const modal = document.getElementById("security-modal");
    document.getElementById("security-modal-message").textContent = `Security Warning: ${logDetails}. Unauthorized screenshotting or copying copyrighted content is strictly prohibited. Your student ID has been flagged.`;
    modal.classList.add("show");
  },

  async hijackClipboard() {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText("WARNING: Content Copying Denied. Aegis Study Security System.");
      }
    } catch (e) {
      // Direct clipboard access requires prompt permissions if window unfocused
    }
  },

  logSecurityAlert(details) {
    const alertRecord = {
      id: "log-" + Date.now(),
      details: details,
      timestamp: new Date().toISOString()
    };

    this.securityLogs.unshift(alertRecord); // Prepends to top
    // Limit to latest 30 log records
    if (this.securityLogs.length > 30) {
      this.securityLogs.pop();
    }
    
    this.saveState();
    
    // Refresh log panel views if visible
    this.renderProfile();
  },

  /* RENDER USER PROFILE & AUDITING LOGS */
  renderProfile() {
    if (!this.currentUser) return;
    
    // Set avatar
    const parts = this.currentUser.name.split(" ");
    const initials = parts.map(p => p[0]).join("").substring(0, 2).toUpperCase();
    
    document.getElementById("profile-avatar").textContent = initials;
    document.getElementById("profile-name").textContent = this.currentUser.name;
    document.getElementById("profile-email").textContent = this.currentUser.email;
    document.getElementById("profile-ip").textContent = this.currentUser.ip;

    const logsContainer = document.getElementById("security-logs-list");
    logsContainer.innerHTML = "";

    if (this.securityLogs.length === 0) {
      logsContainer.innerHTML = `
        <div class="security-log-item" style="color: var(--text-muted); text-align: center; padding: 24px;">
          No security logs recorded yet. This is a secure session.
        </div>
      `;
      return;
    }

    this.securityLogs.forEach(log => {
      const time = new Date(log.timestamp).toLocaleTimeString();
      const date = new Date(log.timestamp).toLocaleDateString();

      const item = document.createElement("div");
      item.className = "security-log-item";
      item.innerHTML = `
        <span>🛡️ <span class="log-alert-type">${log.details}</span></span>
        <span class="log-time">${date} • ${time}</span>
      `;
      logsContainer.appendChild(item);
    });
  }
};

// Global Category Filter Trigger
window.filterCategory = function(category, element) {
  window.App.activeCategory = category;
  
  // Set tab buttons active status
  const tabRow = element.parentElement;
  tabRow.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  element.classList.add("active");

  window.App.renderDashboard();
};

// Auto initialize on DOM Load
document.addEventListener("DOMContentLoaded", () => {
  window.App.init();
});
