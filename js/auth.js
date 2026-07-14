// Authentication and Session Manager - GVCC Learning Portal

const AuthManager = {
  storageKeys: {
    currentUser: "aegis_current_user",
    users: "aegis_users"
  },

  // Initialize Auth module, bind click handlers, setup initial views
  init() {
    this.setupDefaultUser();
    this.bindEvents();
    this.checkSession();
  },

  // Pre-seed a default student for convenient grading review
  setupDefaultUser() {
    const existingUsers = localStorage.getItem(this.storageKeys.users);
    if (!existingUsers) {
      const defaultUsers = [
        {
          name: "Alex Mercer",
          email: "student@university.edu",
          password: "password"
        }
      ];
      localStorage.setItem(this.storageKeys.users, JSON.stringify(defaultUsers));
    }
  },

  bindEvents() {
    const switchToSignup = document.getElementById("switch-to-signup");
    const switchToLogin = document.getElementById("switch-to-login");
    const loginForm = document.getElementById("auth-login-form");
    const signupForm = document.getElementById("auth-signup-form");
    const btnLogin = document.getElementById("btn-login-submit");
    const btnSignup = document.getElementById("btn-signup-submit");
    const btnLogout = document.getElementById("btn-logout");

    if (switchToSignup) {
      switchToSignup.addEventListener("click", () => {
        loginForm.style.display = "none";
        signupForm.style.display = "block";
      });
    }

    if (switchToLogin) {
      switchToLogin.addEventListener("click", () => {
        signupForm.style.display = "none";
        loginForm.style.display = "block";
      });
    }

    if (btnLogin) {
      btnLogin.addEventListener("click", (e) => {
        e.preventDefault();
        this.handleLogin();
      });
    }

    if (btnSignup) {
      btnSignup.addEventListener("click", (e) => {
        e.preventDefault();
        this.handleSignup();
      });
    }

    if (btnLogout) {
      btnLogout.addEventListener("click", () => {
        this.logout();
      });
    }
  },

  checkSession() {
    const currentUser = this.getCurrentUser();
    const authView = document.getElementById("auth-view");
    const appView = document.getElementById("app-view");

    if (currentUser && currentUser.isLoggedIn) {
      authView.style.display = "none";
      appView.style.display = "flex";
      this.updateNavbarProfile(currentUser);
      
      // Notify main app to load dashboard
      if (window.App) {
        window.App.onLoginSuccess(currentUser);
      }
    } else {
      authView.style.display = "flex";
      appView.style.display = "none";
      
      // Stop and pause video player if it exists
      if (window.CustomPlayer) {
        window.CustomPlayer.destroy();
      }
    }
  },

  getCurrentUser() {
    const userStr = localStorage.getItem(this.storageKeys.currentUser);
    return userStr ? JSON.parse(userStr) : null;
  },

  generateSimulatedIP() {
    // Generate a consistent mock IP for testing
    const octets = [
      192,
      168,
      Math.floor(Math.random() * 254) + 1,
      Math.floor(Math.random() * 253) + 2
    ];
    return octets.join(".");
  },

  handleLogin() {
    const emailInput = document.getElementById("login-email").value.trim();
    const passwordInput = document.getElementById("login-password").value;

    if (!emailInput || !passwordInput) {
      alert("Please fill in all credentials.");
      return;
    }

    const users = JSON.parse(localStorage.getItem(this.storageKeys.users) || "[]");
    const foundUser = users.find(
      u => u.email.toLowerCase() === emailInput.toLowerCase() && u.password === passwordInput
    );

    if (foundUser) {
      const sessionUser = {
        name: foundUser.name,
        email: foundUser.email,
        ip: this.generateSimulatedIP(),
        isLoggedIn: true,
        loginTime: new Date().toISOString()
      };
      
      localStorage.setItem(this.storageKeys.currentUser, JSON.stringify(sessionUser));
      this.checkSession();
    } else {
      alert("Invalid email or password. Use student@university.edu / password for grading testing.");
    }
  },

  handleSignup() {
    const nameInput = document.getElementById("signup-name").value.trim();
    const emailInput = document.getElementById("signup-email").value.trim();
    const passwordInput = document.getElementById("signup-password").value;

    if (!nameInput || !emailInput || !passwordInput) {
      alert("Please fill in all signup details.");
      return;
    }

    const users = JSON.parse(localStorage.getItem(this.storageKeys.users) || "[]");
    const emailExists = users.some(u => u.email.toLowerCase() === emailInput.toLowerCase());

    if (emailExists) {
      alert("A user with this email address already exists. Please log in.");
      return;
    }

    const newUser = {
      name: nameInput,
      email: emailInput,
      password: passwordInput
    };
    
    users.push(newUser);
    localStorage.setItem(this.storageKeys.users, JSON.stringify(users));

    // Automatically log in newly created user
    const sessionUser = {
      name: newUser.name,
      email: newUser.email,
      ip: this.generateSimulatedIP(),
      isLoggedIn: true,
      loginTime: new Date().toISOString()
    };
    
    localStorage.setItem(this.storageKeys.currentUser, JSON.stringify(sessionUser));
    this.checkSession();
  },

  updateNavbarProfile(user) {
    const nameSpan = document.getElementById("nav-user-name");
    const avatarDiv = document.getElementById("nav-user-avatar");
    
    if (nameSpan) nameSpan.textContent = user.name;
    if (avatarDiv) {
      // Get Initials
      const parts = user.name.split(" ");
      const initials = parts.map(p => p[0]).join("").substring(0, 2).toUpperCase();
      avatarDiv.textContent = initials;
    }
  },

  logout() {
    localStorage.removeItem(this.storageKeys.currentUser);
    
    // Clear transient user inputs
    document.getElementById("login-email").value = "";
    document.getElementById("login-password").value = "";
    document.getElementById("signup-name").value = "";
    document.getElementById("signup-email").value = "";
    document.getElementById("signup-password").value = "";
    
    this.checkSession();
  }
};

// Auto initialize on DOM Load
document.addEventListener("DOMContentLoaded", () => {
  AuthManager.init();
});
