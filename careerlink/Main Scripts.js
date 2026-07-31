// =====================================================
// Scripts.js
// Optimized Logic for Public & Student Portal
// =====================================================

// --- SESSION GUARD ---
// 1. If a user is already logged in, don't let them sit on the Login/Register
//    forms (e.g. by pressing Back) — send them straight to their dashboard.
// 2. Force a fresh check whenever this page is restored from the browser's
//    back/forward cache, so a logged-out user can never "go back" into a
//    still-authenticated-looking page.
(function sessionGuard() {
    const sessionUser = JSON.parse(sessionStorage.getItem("loggedInUser") || "null");
    const isRegisterPage = !!document.getElementById("registerForm");
    const isStudentLoginPage = !!document.getElementById("studentLoginForm");
    const isAdminLoginPage = !!document.getElementById("adminLoginForm");

    if (sessionUser) {
        if (sessionUser.role === 'student' && (isRegisterPage || isStudentLoginPage)) {
            window.location.replace(sessionUser.profileSetupDone ? "Student Index.html" : "Profilecompletion.html");
        } else if (sessionUser.role === 'admin' && isAdminLoginPage) {
            window.location.replace("Admin Index.html");
        }
    }

    window.addEventListener('pageshow', (event) => {
        if (event.persisted) window.location.reload();
    });
})();

document.addEventListener("DOMContentLoaded", () => {
    initPublicDatabase(); 
    initNavigation();
    initRegistration();
    initStudentLogin();
    initAdminLogin();
    initForgotPassword();
    initDynamicStats();
});

// --- MODULE: Mock Database Initialization ---
function initPublicDatabase() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([
            { id: 0, fullname: "System Admin", email: "admin@123.com", password: "Admin@123", role: "admin" }
        ]));
    }
    if (!localStorage.getItem('admin_courses')) {
        localStorage.setItem('admin_courses', JSON.stringify([])); 
    }
    if (!localStorage.getItem('admin_assessments')) {
        localStorage.setItem('admin_assessments', JSON.stringify([])); 
    }
}

// --- MODULE: General Navigation & Stats ---
function initNavigation() {
    const attachNav = (id, url) => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener("click", () => window.location.href = url);
    };
    attachNav("loginBtn", "Main StudentLogin.html");
    attachNav("registerBtn", "Main Register.html");
    attachNav("startJourneyBtn", "Main Register.html");
    
    const learnMoreBtn = document.getElementById("learnMoreBtn");
    if (learnMoreBtn) {
        learnMoreBtn.addEventListener("click", () => {
            const features = document.getElementById("features");
            if (features) features.scrollIntoView({ behavior: "smooth" });
        });
    }
}

function initDynamicStats() {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const courses = JSON.parse(localStorage.getItem("admin_courses")) || [];
    const assessments = JSON.parse(localStorage.getItem("admin_assessments")) || [];

    const studentCount = users.filter(u => u.role === 'student').length;

    const setStat = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val + "+";
    };
    
    setStat("front-students", studentCount);
    setStat("front-courses", courses.length);
    setStat("front-assessments", assessments.length);
}

// --- MODULE: Registration Validation & Creation ---
// Note: students no longer pick a Course/Branch at signup. Course enrollment
// now happens self-service from the Courses page inside the student dashboard,
// where each course carries its own Category/Difficulty/Instructor/Duration.
function initRegistration() {
    const form = document.getElementById("registerForm");

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const fullname = document.getElementById("fullname").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value.trim();
            const confirmPassword = document.getElementById("confirmPassword").value.trim();

            if (!fullname || !email || !password || !confirmPassword) {
                alert("Please fill all the required fields."); return;
            }
            if (!/^[A-Za-z ]{3,50}$/.test(fullname)) {
                alert("Please enter a valid Full Name."); return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert("Please enter a valid Email Address."); return;
            }
            if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password)) {
                alert("Password must contain: Minimum 8 characters, Uppercase, Lowercase, Number, and Special Character."); return;
            }
            if (password !== confirmPassword) {
                alert("Passwords do not match."); return;
            }

            let users = JSON.parse(localStorage.getItem("users")) || [];
            if (users.some(user => user.email === email)) {
                alert("This Email is already Registered."); return;
            }

            const newUser = {
                id: Date.now(), fullname, email, password,
                registrationDate: Date.now(), role: "student", score: 0,
                loginCount: 0, isFirstLogin: true, profileCompleted: false, profileSetupDone: false
            };
            users.push(newUser);

            localStorage.setItem("users", JSON.stringify(users));

            form.reset();
            alert("Account created successfully! Please log in to continue.");
            window.location.replace("Main StudentLogin.html");
        });
    }
}

// --- MODULE: Authentications ---
function initStudentLogin() {
    const form = document.getElementById("studentLoginForm");
    if (!form) return;

    const emailInp = document.getElementById("email");
    const rememberChk = document.getElementById("remember");
    const rememberedUser = JSON.parse(localStorage.getItem("rememberUser"));

    if (rememberedUser && rememberedUser.email) {
        emailInp.value = rememberedUser.email;
        rememberChk.checked = true;
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = emailInp.value.trim().toLowerCase();
        const password = document.getElementById("password").value.trim();

        if (!email || !password) { alert("Please fill all the fields."); return; }

        let users = JSON.parse(localStorage.getItem("users")) || [];
        const userIndex = users.findIndex(u => u.email === email && u.password === password && u.role === 'student');
        
        if (userIndex === -1) { alert("Invalid Email or Password."); return; }

        const user = users[userIndex];

        // Track Login Count & First-Time Status
        if (!user.loginCount) {
            user.loginCount = 1;
            user.isFirstLogin = true;
        } else {
            user.loginCount += 1;
            user.isFirstLogin = false;
        }

        // Save updated login stats back to users database
        users[userIndex] = user;
        localStorage.setItem("users", JSON.stringify(users));

        // Use sessionStorage instead of localStorage so multiple tabs don't overlap
        sessionStorage.setItem("loggedInUser", JSON.stringify(user));

        if (rememberChk.checked) localStorage.setItem("rememberUser", JSON.stringify({ email }));
        else localStorage.removeItem("rememberUser");

        // First-time students (who haven't been through Profile Setup yet) go
        // there first; everyone else goes straight to their dashboard.
        if (!user.profileSetupDone) {
            window.location.replace("Profilecompletion.html");
        } else {
            window.location.replace("Student Index.html");
        }
    });
}

function initAdminLogin() {
    const form = document.getElementById("adminLoginForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value.trim();

        if (!email || !password) { alert("Please fill all the fields."); return; }

        let users = JSON.parse(localStorage.getItem("users")) || [];
        const adminUser = users.find(u => u.email === email && u.password === password && u.role === 'admin');

        if (adminUser) {
            // Use sessionStorage to isolate admin session to this tab
            sessionStorage.setItem("loggedInAdmin", "true");
            sessionStorage.setItem("loggedInUser", JSON.stringify(adminUser)); 
            window.location.replace("Admin Index.html");
        } else {
            alert("Invalid Admin Credentials.");
        }
    });
}

function initForgotPassword() {
    const btn = document.getElementById("forgotPassword");
    if (btn) btn.addEventListener("click", (e) => { e.preventDefault(); alert("Forgot Password feature will be available soon."); });
}