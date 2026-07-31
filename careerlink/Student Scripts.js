/* ==========================================================================
   STUDENT SCRIPTS
   Protected session logic, Notifications, Cropper, and Quiz Engine.
   ========================================================================== */

const sessionUser = JSON.parse(sessionStorage.getItem("loggedInUser"));

// 1. STRICT SECURITY CHECK & GHOST SESSION PREVENTION
if (!sessionUser || sessionUser.role !== 'student') {
    window.location.replace("Main StudentLogin.html");
} else {
    const globalUsers = JSON.parse(localStorage.getItem("users")) || [];
    const userStillExists = globalUsers.find(u => u.id === sessionUser.id);
    
    if (!userStillExists) {
        sessionStorage.removeItem("loggedInUser");
        alert("Your account has been removed or deactivated by the Administrator. Please try again after sometime.");
        window.location.replace("Main StudentLogin.html");
    }
}

// 2. BACK/FORWARD CACHE GUARD
// If this page is ever restored from the browser's back/forward cache (e.g. by
// pressing Back or Refresh after logging out), force a full reload so the
// security check above always re-runs — a logged-out user can never be shown
// a stale, still-authenticated view of this page.
window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
});

document.addEventListener('DOMContentLoaded', () => {

    // --- MODULE: Offline Icons ---
    const offlineIcons = {
        'fa-bars': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>',
        'fa-house': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 12h3v9h6v-6h4v6h6v-9h3L12 3z"/></svg>',
        'fa-book': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
        'fa-file-circle-check': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16l-4-4 1.41-1.41L12 14.17l3.59-3.59L17 12l-5 6zm-3-11V3.5L18.5 9H13z"/></svg>',
        'fa-chart-pie': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M11 2v20c-5.07-.5-9-4.79-9-10s3.93-9.5 9-10zm2 0v8.99L21.46 17c1.23-1.63 1.83-3.69 1.43-5.83C22.15 7.15 18.85 3.85 14.83 3.06 14.23 2.92 13.62 2.87 13 2.87V2zm0 10.99V22c3.55-.42 6.54-2.89 7.82-6.19L13 12.99z"/></svg>',
        'fa-chart-line': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 7.09-4-4L2 17.09l1.5 1.41zM2 20h20v2H2z"/></svg>',
        'fa-user': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
        'fa-right-from-bracket': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>',
        'fa-bell': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
        'fa-magnifying-glass': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 14z"/></svg>',
        'fa-image': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>',
        'fa-arrow-left-long': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M8 12l6-6 1.41 1.41L11.83 11H20v2h-8.17l3.58 3.59L14 18z"/></svg>',
        'fa-download': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
        'fa-file-circle-check': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16l-4-4 1.41-1.41L12 14.17l3.59-3.59L17 12l-5 6zm-3-11V3.5L18.5 9H13z"/></svg>'
    };

    document.querySelectorAll('i[class^="fa-"]').forEach(i => {
        const iconName = Array.from(i.classList).find(c => c.startsWith('fa-') && c !== 'fa-solid' && c !== 'fa-regular');
        if (offlineIcons[iconName]) {
            const svgSpan = document.createElement('span');
            svgSpan.innerHTML = offlineIcons[iconName];
            svgSpan.className = i.className;
            svgSpan.style.display = 'inline-flex';
            svgSpan.style.alignItems = 'center';
            svgSpan.style.justifyContent = 'center';
            i.replaceWith(svgSpan);
        }
    });

    const getDB = table => JSON.parse(localStorage.getItem(table)) || [];
    const saveDB = (table, data) => localStorage.setItem(table, JSON.stringify(data));
    
    if (!localStorage.getItem('student_attempts')) saveDB('student_attempts', []);

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = (type === 'success' ? '✅ ' : '⚠️ ') + message;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
    }

    function updateGlobalAvatars() {
        document.querySelectorAll('.avatar').forEach(a => {
            if (sessionUser.profilePic) {
                a.innerHTML = `<img src="${sessionUser.profilePic}" alt="Profile" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
            } else {
                a.textContent = (sessionUser.fullname || 'ST').substring(0, 2).toUpperCase();
            }
        });
    }
    updateGlobalAvatars(); 

    // Clicking the topbar avatar takes the student to their profile page
    document.querySelectorAll('.avatar').forEach(a => {
        a.setAttribute('title', 'View Profile');
        a.addEventListener('click', () => { window.location.href = "Student Profile.html"; });
    });
    
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault(); 
        if (confirm("Are you sure you want to log out?")) {
            sessionStorage.removeItem('loggedInUser'); 
            window.location.replace("Main StudentLogin.html"); 
        }
    });

    const sidebar = document.querySelector('.sidebar'), navbar = document.querySelector('.navbar');
    if (sidebar && navbar && !navbar.querySelector('.nav-toggle')) {
        const toggle = document.createElement('button');
        toggle.className = 'nav-toggle'; toggle.innerHTML = offlineIcons['fa-bars'];
        navbar.prepend(toggle);
        toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    const allCourses = getDB('admin_courses');
    const allAssessments = getDB('admin_assessments');
    const myAttempts = getDB('student_attempts').filter(a => a.studentId === sessionUser.id);

    // A student can gain access to a course two ways: an admin can assign one
    // directly on their profile (sessionUser.courseId), or the student can
    // self-enroll from the Courses page (tracked per-student in
    // "student_courses_<id>" -> { "Course Name": "Enrolled" }). Assessments
    // must be visible either way, not just for admin-assigned students.
    const myEnrollMap = JSON.parse(localStorage.getItem(`student_courses_${sessionUser.id}`) || '{}');
    const myEnrolledCourseNames = Object.keys(myEnrollMap).filter(name => myEnrollMap[name] === 'Enrolled');

    const myAssessments = allAssessments.filter(ass => {
        if (!ass.courseId || ass.courseId === 'General') return true;

        const isAssignedCourse = ass.courseId === sessionUser.courseId;
        const assCourseName = allCourses.find(c => c.id === ass.courseId)?.name;
        const isSelfEnrolledCourse = assCourseName && myEnrolledCourseNames.includes(assCourseName);

        if (!isAssignedCourse && !isSelfEnrolledCourse) return false;
        // A branch-restricted assessment only applies to students in that branch.
        return !ass.branch || ass.branch === sessionUser.branch;
    });

    function updateGlobalScore() {
        if (myAttempts.length === 0) return;
        const totalPercents = myAttempts.reduce((acc, attempt) => acc + ((attempt.score / attempt.total) * 100), 0);
        const avgScore = Math.round(totalPercents / myAttempts.length);
        
        let users = getDB('users');
        let uIdx = users.findIndex(u => u.id === sessionUser.id);
        if (uIdx > -1) {
            users[uIdx].score = avgScore;
            saveDB('users', users);
            sessionUser.score = avgScore;
            sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
        }
    }

    // --- MODULE: DYNAMIC NOTIFICATIONS ---
    const notifBtn = document.getElementById('student-notif-btn');
    const notifDropdown = document.getElementById('notif-dropdown');
    const notifBadge = document.getElementById('student-notif-badge');
    const notifList = document.getElementById('notif-list');
    const markReadBtn = document.getElementById('mark-read-btn');
    const clearNotifBtn = document.getElementById('clear-notif-btn');

    if (!sessionUser.readNotifs) sessionUser.readNotifs = [];
    if (!sessionUser.clearedNotifs) sessionUser.clearedNotifs = [];

    function generateNotifications() {
        let notifs = [];
        allCourses.forEach(c => {
            if(c.id && c.id.startsWith('c_')) {
                notifs.push({ id: 'notif_' + c.id, message: `New Course Added: ${c.name}`, timestamp: parseInt(c.id.split('_')[1]) || Date.now() });
            }
        });
        myAssessments.forEach(a => {
            notifs.push({ id: 'notif_ass_' + a.id, message: `New Assessment Available: ${a.name}`, timestamp: a.registrationDate || a.id });
        });
        notifs.sort((a, b) => b.timestamp - a.timestamp);
        return notifs.filter(n => !sessionUser.clearedNotifs.includes(n.id));
    }

    function renderNotifications() {
        if(!notifBtn) return;
        const notifs = generateNotifications();
        const unreadCount = notifs.filter(n => !sessionUser.readNotifs.includes(n.id)).length;

        if (unreadCount > 0) {
            notifBadge.textContent = unreadCount > 9 ? '9+' : unreadCount;
            notifBadge.classList.remove('hidden');
        } else {
            notifBadge.classList.add('hidden');
        }

        notifList.innerHTML = '';
        if (notifs.length === 0) {
            notifList.innerHTML = '<div class="empty-msg">No notifications right now.</div>';
            return;
        }

        notifs.forEach(n => {
            const isRead = sessionUser.readNotifs.includes(n.id);
            const date = new Date(n.timestamp).toLocaleDateString();
            const div = document.createElement('div');
            div.className = `notif-item ${isRead ? '' : 'unread'}`;
            div.innerHTML = `<span class="notif-text">${n.message}</span><span class="notif-time">${date}</span>`;
            notifList.appendChild(div);
        });
    }

    notifBtn?.addEventListener('click', (e) => { e.stopPropagation(); notifDropdown.classList.toggle('hidden'); });
    document.addEventListener('click', (e) => { if(notifDropdown && !notifDropdown.contains(e.target) && !notifBtn.contains(e.target)) notifDropdown.classList.add('hidden'); });

    markReadBtn?.addEventListener('click', () => {
        const notifs = generateNotifications();
        sessionUser.readNotifs = [...new Set([...sessionUser.readNotifs, ...notifs.map(n => n.id)])];
        sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
        let users = getDB('users');
        let uIdx = users.findIndex(u => u.id === sessionUser.id);
        if(uIdx > -1) { users[uIdx].readNotifs = sessionUser.readNotifs; saveDB('users', users); }
        renderNotifications();
    });

    clearNotifBtn?.addEventListener('click', () => {
        const notifs = generateNotifications();
        const readNotifsToClear = notifs.filter(n => sessionUser.readNotifs.includes(n.id));
        if (readNotifsToClear.length === 0) return; 

        sessionUser.clearedNotifs = [...new Set([...sessionUser.clearedNotifs, ...readNotifsToClear.map(n => n.id)])];
        sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
        
        let users = getDB('users');
        let uIdx = users.findIndex(u => u.id === sessionUser.id);
        if(uIdx > -1) { users[uIdx].clearedNotifs = sessionUser.clearedNotifs; saveDB('users', users); }
        renderNotifications();
    });

    renderNotifications();

    // --- PAGE: INDEX / DASHBOARD ---
    if (document.body.id === 'page-student-dashboard') {
        const welcomeHeading = document.getElementById('welcome-heading');
        if (welcomeHeading) {
            if (sessionUser.isFirstLogin || sessionUser.loginCount === 1) {
                welcomeHeading.textContent = `Welcome, ${sessionUser.fullname}! 🎉`;
            } else {
                welcomeHeading.textContent = `Welcome back, ${sessionUser.fullname}! 👋`;
            }
        }

        // NOTE: The "profile incomplete" reminder no longer appears on the
        // dashboard/index page. The option to complete/edit personal details
        // now lives entirely on the Profile page itself (see below).

        // Enrolled courses (a student can be enrolled in more than one),
        // sourced from the same per-student map used on the Courses page.
        const enrollMap = JSON.parse(localStorage.getItem(`student_courses_${sessionUser.id}`) || '{}');
        const enrolledCourses = allCourses.filter(c => enrollMap[c.name] === 'Enrolled');

        document.getElementById('dash-enrolled-count').textContent = enrolledCourses.length;

        const dashCoursesList = document.getElementById('dash-courses-list');
        if (dashCoursesList) {
            if (enrolledCourses.length === 0) {
                dashCoursesList.innerHTML = `<tr><td colspan="4" class="empty-msg">You haven't enrolled in any courses yet. <a href="Student Courses.html">Browse courses</a></td></tr>`;
            } else {
                dashCoursesList.innerHTML = '';
                enrolledCourses.forEach(c => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td><strong>${c.name}</strong></td><td>${c.category || '-'}</td><td>${c.difficulty || '-'}</td>
                        <td><a href="Student Course Details.html?id=${encodeURIComponent(c.id)}" class="action-link-btn edit-color">View</a></td>`;
                    dashCoursesList.appendChild(tr);
                });
            }
        }

        document.getElementById('stat-total-ass').textContent = myAssessments.length;
        document.getElementById('stat-completed').textContent = myAttempts.length;
        document.getElementById('stat-score').textContent = (sessionUser.score || 0) + "%";

        const recentLog = document.getElementById('dash-recent-log');
        if (recentLog) {
            if (myAttempts.length === 0) {
                recentLog.innerHTML = '<tr><td colspan="3" class="empty-msg">No assessments completed yet.</td></tr>';
            } else {
                recentLog.innerHTML = '';
                [...myAttempts].reverse().slice(0, 4).forEach(att => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td>${att.assessmentName}</td><td>${att.score} / ${att.total}</td><td>${new Date(att.date).toLocaleDateString()}</td>`;
                    recentLog.appendChild(tr);
                });
            }
        }
    }

    // --- PAGE: PROFILE ---
    if (document.body.id === 'page-student-profile') {
        document.getElementById('prof-name').value = sessionUser.fullname;
        document.getElementById('prof-email').value = sessionUser.email;
        document.getElementById('prof-pass').value = sessionUser.password;
        
        const setProfPre = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
        setProfPre('prof-qualification', sessionUser.qualification);
        setProfPre('prof-qualification-other', sessionUser.qualificationOther);
        setProfPre('prof-institution', sessionUser.institution);
        setProfPre('prof-phone', sessionUser.phone);

        // Show/hide the "please specify" field based on whether "Other" is
        // the currently selected qualification.
        function syncQualificationOtherVisibility() {
            const qualSel = document.getElementById('prof-qualification');
            const otherWrap = document.getElementById('prof-qualification-other-wrap');
            if (!qualSel || !otherWrap) return;
            otherWrap.classList.toggle('hidden', qualSel.value !== 'Other');
        }
        syncQualificationOtherVisibility();
        document.getElementById('prof-qualification')?.addEventListener('change', syncQualificationOtherVisibility);
        setProfPre('prof-dob', sessionUser.dob);
        setProfPre('prof-gender', sessionUser.gender);
        setProfPre('prof-location', sessionUser.location);
        // Backward-compatible: older accounts may still have data saved under
        // the old "linkedin" key; new accounts save under "social".
        setProfPre('prof-social', sessionUser.social || sessionUser.linkedin);
        setProfPre('prof-github', sessionUser.github);
        setProfPre('prof-bio', sessionUser.bio);

        let profSkillsArr = Array.isArray(sessionUser.skills) ? [...sessionUser.skills] : [];

        // --- MODULE: Enrolled Courses (read-only; sourced from the same
        // per-student enrollment map used on the Courses page) ---
        function renderProfEnrolledCourses() {
            const wrap = document.getElementById('prof-enrolled-courses');
            if (!wrap) return;
            const enrollMap = JSON.parse(localStorage.getItem(`student_courses_${sessionUser.id}`) || '{}');
            const enrolled = allCourses.filter(c => enrollMap[c.name] === 'Enrolled');
            if (enrolled.length === 0) {
                wrap.innerHTML = `<p class="empty-msg">Not enrolled in any courses yet. <a href="Student Courses.html">Browse courses</a></p>`;
                return;
            }
            wrap.innerHTML = enrolled.map(c =>
                `<a href="Student Course Details.html?id=${encodeURIComponent(c.id)}" class="status-pill success enrolled-course-pill">${c.name}</a>`
            ).join('');
        }
        renderProfEnrolledCourses();

        // --- MODULE: Edit / Save Toggle ---
        // The profile page loads in read-only "view mode". Clicking "Edit
        // Profile" unlocks every field, turns the button into "Cancel", and
        // enables Save. Saving (or cancelling) locks everything again.
        let isProfileEditMode = false;

        // --- MODULE: Skills Tag Input (Profile Page) ---
        const profSkillsTagList = document.getElementById('prof-skills-tag-list');
        const profSkillsInput = document.getElementById('prof-skills-input');

        function renderProfSkillTags() {
            if (!profSkillsTagList) return;
            profSkillsTagList.innerHTML = '';
            profSkillsArr.forEach((skill, idx) => {
                const tag = document.createElement('span');
                tag.className = 'skill-tag';
                tag.innerHTML = `<span></span><button type="button" data-idx="${idx}" aria-label="Remove skill">&times;</button>`;
                tag.querySelector('span').textContent = skill;
                if (!isProfileEditMode) tag.querySelector('button').style.display = 'none';
                profSkillsTagList.appendChild(tag);
            });
            profSkillsTagList.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (!isProfileEditMode) return;
                    profSkillsArr.splice(parseInt(btn.dataset.idx), 1);
                    renderProfSkillTags();
                });
            });
        }
        renderProfSkillTags();

        profSkillsInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                const val = profSkillsInput.value.trim().replace(/,$/, '');
                if (val && !profSkillsArr.some(s => s.toLowerCase() === val.toLowerCase())) {
                    profSkillsArr.push(val);
                    renderProfSkillTags();
                }
                profSkillsInput.value = '';
            } else if (e.key === 'Backspace' && !profSkillsInput.value && profSkillsArr.length) {
                profSkillsArr.pop();
                renderProfSkillTags();
            }
        });

        let uploadedPicBase64 = sessionUser.profilePic || null;

        function renderProfilePicPreview() {
            const preview = document.getElementById('prof-pic-preview');
            if (uploadedPicBase64) {
                preview.innerHTML = `<img src="${uploadedPicBase64}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
            } else {
                preview.textContent = (sessionUser.fullname || 'ST').substring(0, 2).toUpperCase();
            }
        }
        renderProfilePicPreview();

        const profEditableFieldIds = [
            'prof-name', 'prof-email', 'prof-pass', 'prof-qualification', 'prof-qualification-other',
            'prof-institution', 'prof-phone', 'prof-dob', 'prof-gender', 'prof-location',
            'prof-social', 'prof-github', 'prof-bio', 'prof-skills-input'
        ];
        const editProfileBtn = document.getElementById('edit-profile-btn');
        const saveProfileBtn = document.getElementById('save-profile');
        const profPicUploadBtn = document.getElementById('prof-pic-upload-btn');

        // Snapshot of every field's value, taken the moment Edit is pressed,
        // so a Cancel can restore exactly what was on screen before editing.
        let profSnapshot = null;

        function setProfileEditMode(on) {
            isProfileEditMode = on;
            profEditableFieldIds.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.disabled = !on;
            });
            if (profPicUploadBtn) profPicUploadBtn.disabled = !on;
            if (saveProfileBtn) saveProfileBtn.disabled = !on;
            if (editProfileBtn) {
                editProfileBtn.innerHTML = on
                    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:-2px; margin-right:6px;"><path d="M18 6L6 18M6 6l12 12"/></svg>Cancel'
                    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:-2px; margin-right:6px;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>Edit Profile';
            }
            renderProfSkillTags();
        }

        editProfileBtn?.addEventListener('click', () => {
            if (!isProfileEditMode) {
                // Entering edit mode: remember current state so Cancel can revert it.
                profSnapshot = {
                    name: document.getElementById('prof-name').value,
                    email: document.getElementById('prof-email').value,
                    pass: document.getElementById('prof-pass').value,
                    qualification: document.getElementById('prof-qualification').value,
                    qualificationOther: document.getElementById('prof-qualification-other').value,
                    institution: document.getElementById('prof-institution').value,
                    phone: document.getElementById('prof-phone').value,
                    dob: document.getElementById('prof-dob').value,
                    gender: document.getElementById('prof-gender').value,
                    location: document.getElementById('prof-location').value,
                    social: document.getElementById('prof-social').value,
                    github: document.getElementById('prof-github').value,
                    bio: document.getElementById('prof-bio').value,
                    skills: [...profSkillsArr],
                    pic: uploadedPicBase64
                };
                setProfileEditMode(true);
            } else {
                // Cancel: restore the snapshot and re-lock the form.
                if (profSnapshot) {
                    document.getElementById('prof-name').value = profSnapshot.name;
                    document.getElementById('prof-email').value = profSnapshot.email;
                    document.getElementById('prof-pass').value = profSnapshot.pass;
                    document.getElementById('prof-qualification').value = profSnapshot.qualification;
                    document.getElementById('prof-qualification-other').value = profSnapshot.qualificationOther;
                    document.getElementById('prof-institution').value = profSnapshot.institution;
                    document.getElementById('prof-phone').value = profSnapshot.phone;
                    document.getElementById('prof-dob').value = profSnapshot.dob;
                    document.getElementById('prof-gender').value = profSnapshot.gender;
                    document.getElementById('prof-location').value = profSnapshot.location;
                    document.getElementById('prof-social').value = profSnapshot.social;
                    document.getElementById('prof-github').value = profSnapshot.github;
                    document.getElementById('prof-bio').value = profSnapshot.bio;
                    profSkillsArr = [...profSnapshot.skills];
                    uploadedPicBase64 = profSnapshot.pic;
                    renderProfilePicPreview();
                    syncQualificationOtherVisibility();
                }
                setProfileEditMode(false);
            }
        });

        const cropModal = document.getElementById('crop-modal');
        const cropCanvas = document.getElementById('crop-canvas');
        const cropCtx = cropCanvas ? cropCanvas.getContext('2d') : null;
        const zoomSlider = document.getElementById('crop-zoom');
        const cropArea = document.getElementById('crop-area');
        
        let cropImg = new Image();
        let cropScale = 1;
        let cropOffsetX = 0;
        let cropOffsetY = 0;
        let isDragging = false;
        let startX, startY;

        function drawCrop() {
            if (!cropCtx || !cropImg.src) return;
            cropCtx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
            const w = cropImg.width * cropScale;
            const h = cropImg.height * cropScale;
            const x = (cropCanvas.width - w) / 2 + cropOffsetX;
            const y = (cropCanvas.height - h) / 2 + cropOffsetY;
            cropCtx.drawImage(cropImg, x, y, w, h);
        }

        document.getElementById('prof-pic-upload')?.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    cropImg.src = event.target.result;
                    cropImg.onload = () => {
                        cropScale = Math.max(300 / cropImg.width, 300 / cropImg.height);
                        zoomSlider.min = cropScale / 2;
                        zoomSlider.max = cropScale * 3;
                        zoomSlider.value = cropScale;
                        cropOffsetX = 0; cropOffsetY = 0;
                        cropModal.classList.remove('hidden');
                        drawCrop();
                    };
                };
                reader.readAsDataURL(file);
                e.target.value = ''; 
            }
        });

        zoomSlider?.addEventListener('input', (e) => { cropScale = parseFloat(e.target.value); drawCrop(); });

        if (cropArea) {
            const startDrag = (clientX, clientY) => { isDragging = true; startX = clientX - cropOffsetX; startY = clientY - cropOffsetY; };
            const doDrag = (clientX, clientY) => { if (!isDragging) return; cropOffsetX = clientX - startX; cropOffsetY = clientY - startY; drawCrop(); };
            const endDrag = () => { isDragging = false; };
            cropArea.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
            window.addEventListener('mousemove', e => doDrag(e.clientX, e.clientY));
            window.addEventListener('mouseup', endDrag);
            cropArea.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY), {passive: false});
            window.addEventListener('touchmove', e => doDrag(e.touches[0].clientX, e.touches[0].clientY), {passive: false});
            window.addEventListener('touchend', endDrag);
        }

        const closeCrop = () => cropModal.classList.add('hidden');
        document.getElementById('close-crop-modal')?.addEventListener('click', closeCrop);
        document.getElementById('cancel-crop')?.addEventListener('click', closeCrop);

        document.getElementById('confirm-crop')?.addEventListener('click', () => {
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = 300; finalCanvas.height = 300;
            const finalCtx = finalCanvas.getContext('2d');
            finalCtx.drawImage(cropCanvas, 0, 0);
            finalCtx.globalCompositeOperation = 'destination-in';
            finalCtx.beginPath();
            finalCtx.arc(150, 150, 150, 0, Math.PI * 2);
            finalCtx.fill();
            uploadedPicBase64 = finalCanvas.toDataURL('image/png');
            renderProfilePicPreview();
            closeCrop();
        });

        document.getElementById('save-profile')?.addEventListener('click', () => {
            const newName = document.getElementById('prof-name').value.trim();
            const newEmail = document.getElementById('prof-email').value.trim().toLowerCase();
            const newPass = document.getElementById('prof-pass').value.trim();

            if (!newName || !newEmail || !newPass) return showToast("Fields cannot be empty.", "error");

            const qualification = document.getElementById('prof-qualification')?.value || '';
            let qualificationOther = document.getElementById('prof-qualification-other')?.value.trim() || '';
            if (qualification !== 'Other') qualificationOther = '';
            const institution = document.getElementById('prof-institution')?.value.trim() || '';
            const phone = document.getElementById('prof-phone')?.value.trim() || '';
            const dob = document.getElementById('prof-dob')?.value || '';
            const gender = document.getElementById('prof-gender')?.value || '';
            const location = document.getElementById('prof-location')?.value.trim() || '';
            const social = document.getElementById('prof-social')?.value.trim() || '';
            const github = document.getElementById('prof-github')?.value.trim() || '';
            const bio = document.getElementById('prof-bio')?.value.trim() || '';

            if (phone && !/^[0-9]{7,15}$/.test(phone.replace(/[\s+\-()]/g, ''))) {
                return showToast("Please enter a valid phone number.", "error");
            }
            if (qualification === 'Other' && !qualificationOther) {
                return showToast("Please specify your qualification.", "error");
            }

            let users = getDB('users');
            if (newEmail !== sessionUser.email && users.some(u => u.email === newEmail)) {
                return showToast("This email is already in use by another account.", "error");
            }

            let idx = users.findIndex(u => u.id === sessionUser.id);
            if (idx > -1) {
                const isNowComplete = !!(phone && dob && gender);
                Object.assign(users[idx], {
                    fullname: newName, email: newEmail, password: newPass, profilePic: uploadedPicBase64,
                    qualification, qualificationOther, institution,
                    phone, dob, gender, location, social, github, bio,
                    skills: profSkillsArr,
                    profileCompleted: isNowComplete,
                    profileSetupDone: true
                });
                saveDB('users', users);
                Object.assign(sessionUser, users[idx]);
                sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
                updateGlobalAvatars();
                showToast("Profile Updated Successfully.", "success");
                // Lock the form again now that changes are saved.
                setProfileEditMode(false);
            }
        });
    }

    // --- PAGE: PROFILE SETUP (POST-REGISTRATION ONBOARDING) ---
    // Once a student has been through this page (whether they completed it or
    // skipped it), they should never be able to reach it again — not via a
    // dashboard link, and not via the browser Back/Forward buttons. From then
    // on, any remaining profile details are edited from the Profile page itself.
    if (document.body.id === 'page-profile-setup' && sessionUser.profileSetupDone) {
        window.location.replace("Student Index.html");
    }
    if (document.body.id === 'page-profile-setup' && !sessionUser.profileSetupDone) {
        const welcomeNameEl = document.getElementById('setup-welcome-name');
        if (welcomeNameEl) welcomeNameEl.textContent = sessionUser.fullname.split(' ')[0];

        const setupAvatarBadge = document.getElementById('setup-avatar-badge');
        function renderSetupAvatarBadge() {
            if (!setupAvatarBadge) return;
            if (sessionUser.profilePic) {
                setupAvatarBadge.innerHTML = `<img src="${sessionUser.profilePic}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
            } else {
                setupAvatarBadge.textContent = (sessionUser.fullname || 'ST').substring(0, 2).toUpperCase();
            }
        }
        renderSetupAvatarBadge();

        // Pre-fill in case the student revisits this page later
        const setPre = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
        setPre('setup-phone', sessionUser.phone);
        setPre('setup-dob', sessionUser.dob);
        setPre('setup-gender', sessionUser.gender);
        setPre('setup-location', sessionUser.location);
        setPre('setup-social', sessionUser.social || sessionUser.linkedin);
        setPre('setup-github', sessionUser.github);
        setPre('setup-bio', sessionUser.bio);

        let uploadedPicBase64 = sessionUser.profilePic || null;
        let skillsArr = Array.isArray(sessionUser.skills) ? [...sessionUser.skills] : [];

        function renderSetupPicPreview() {
            const preview = document.getElementById('setup-pic-preview');
            if (!preview) return;
            if (uploadedPicBase64) {
                preview.innerHTML = `<img src="${uploadedPicBase64}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
            } else {
                preview.textContent = (sessionUser.fullname || 'ST').substring(0, 2).toUpperCase();
            }
        }
        renderSetupPicPreview();

        // --- MODULE: Skills Tag Input ---
        const skillsTagList = document.getElementById('skills-tag-list');
        const skillsInput = document.getElementById('setup-skills-input');

        function renderSkillTags() {
            if (!skillsTagList) return;
            skillsTagList.innerHTML = '';
            skillsArr.forEach((skill, idx) => {
                const tag = document.createElement('span');
                tag.className = 'skill-tag';
                tag.innerHTML = `<span></span><button type="button" data-idx="${idx}" aria-label="Remove skill">&times;</button>`;
                tag.querySelector('span').textContent = skill;
                skillsTagList.appendChild(tag);
            });
            skillsTagList.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', () => {
                    skillsArr.splice(parseInt(btn.dataset.idx), 1);
                    renderSkillTags();
                });
            });
        }
        renderSkillTags();

        skillsInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                const val = skillsInput.value.trim().replace(/,$/, '');
                if (val && !skillsArr.some(s => s.toLowerCase() === val.toLowerCase())) {
                    skillsArr.push(val);
                    renderSkillTags();
                }
                skillsInput.value = '';
            } else if (e.key === 'Backspace' && !skillsInput.value && skillsArr.length) {
                skillsArr.pop();
                renderSkillTags();
            }
        });

        // --- MODULE: Profile Picture Cropper (Setup Page instance) ---
        const setupCropModal = document.getElementById('setup-crop-modal');
        const setupCropCanvas = document.getElementById('setup-crop-canvas');
        const setupCropCtx = setupCropCanvas ? setupCropCanvas.getContext('2d') : null;
        const setupZoomSlider = document.getElementById('setup-crop-zoom');
        const setupCropArea = document.getElementById('setup-crop-area');

        let setupCropImg = new Image();
        let setupCropScale = 1, setupCropOffsetX = 0, setupCropOffsetY = 0, setupIsDragging = false, setupStartX, setupStartY;

        function drawSetupCrop() {
            if (!setupCropCtx || !setupCropImg.src) return;
            setupCropCtx.clearRect(0, 0, setupCropCanvas.width, setupCropCanvas.height);
            const w = setupCropImg.width * setupCropScale;
            const h = setupCropImg.height * setupCropScale;
            const x = (setupCropCanvas.width - w) / 2 + setupCropOffsetX;
            const y = (setupCropCanvas.height - h) / 2 + setupCropOffsetY;
            setupCropCtx.drawImage(setupCropImg, x, y, w, h);
        }

        document.getElementById('setup-pic-upload')?.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    setupCropImg.src = event.target.result;
                    setupCropImg.onload = () => {
                        setupCropScale = Math.max(300 / setupCropImg.width, 300 / setupCropImg.height);
                        setupZoomSlider.min = setupCropScale / 2;
                        setupZoomSlider.max = setupCropScale * 3;
                        setupZoomSlider.value = setupCropScale;
                        setupCropOffsetX = 0; setupCropOffsetY = 0;
                        setupCropModal.classList.remove('hidden');
                        drawSetupCrop();
                    };
                };
                reader.readAsDataURL(file);
                e.target.value = '';
            }
        });

        setupZoomSlider?.addEventListener('input', (e) => { setupCropScale = parseFloat(e.target.value); drawSetupCrop(); });

        if (setupCropArea) {
            const startDrag = (clientX, clientY) => { setupIsDragging = true; setupStartX = clientX - setupCropOffsetX; setupStartY = clientY - setupCropOffsetY; };
            const doDrag = (clientX, clientY) => { if (!setupIsDragging) return; setupCropOffsetX = clientX - setupStartX; setupCropOffsetY = clientY - setupStartY; drawSetupCrop(); };
            const endDrag = () => { setupIsDragging = false; };
            setupCropArea.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
            window.addEventListener('mousemove', e => doDrag(e.clientX, e.clientY));
            window.addEventListener('mouseup', endDrag);
            setupCropArea.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY), {passive: false});
            window.addEventListener('touchmove', e => doDrag(e.touches[0].clientX, e.touches[0].clientY), {passive: false});
            window.addEventListener('touchend', endDrag);
        }

        const closeSetupCrop = () => setupCropModal.classList.add('hidden');
        document.getElementById('setup-close-crop-modal')?.addEventListener('click', closeSetupCrop);
        document.getElementById('setup-cancel-crop')?.addEventListener('click', closeSetupCrop);

        document.getElementById('setup-confirm-crop')?.addEventListener('click', () => {
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = 300; finalCanvas.height = 300;
            const finalCtx = finalCanvas.getContext('2d');
            finalCtx.drawImage(setupCropCanvas, 0, 0);
            finalCtx.globalCompositeOperation = 'destination-in';
            finalCtx.beginPath();
            finalCtx.arc(150, 150, 150, 0, Math.PI * 2);
            finalCtx.fill();
            uploadedPicBase64 = finalCanvas.toDataURL('image/png');
            renderSetupPicPreview();
            renderSetupAvatarBadge();
            closeSetupCrop();
        });

        // --- MODULE: Save / Skip ---
        function persistSetupProfile(markCompleted) {
            const phone = document.getElementById('setup-phone').value.trim();
            const dob = document.getElementById('setup-dob').value;
            const gender = document.getElementById('setup-gender').value;
            const location = document.getElementById('setup-location').value.trim();
            const social = document.getElementById('setup-social').value.trim();
            const github = document.getElementById('setup-github').value.trim();
            const bio = document.getElementById('setup-bio').value.trim();

            let users = getDB('users');
            let idx = users.findIndex(u => u.id === sessionUser.id);
            if (idx > -1) {
                Object.assign(users[idx], {
                    phone, dob, gender, location, social, github, bio,
                    skills: skillsArr, profilePic: uploadedPicBase64,
                    profileCompleted: markCompleted,
                    profileSetupDone: true
                });
                saveDB('users', users);
                Object.assign(sessionUser, users[idx]);
                sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
            }
        }

        document.getElementById('complete-setup-btn')?.addEventListener('click', () => {
            const phone = document.getElementById('setup-phone').value.trim();
            const dob = document.getElementById('setup-dob').value;
            const gender = document.getElementById('setup-gender').value;

            if (!phone || !dob || !gender) {
                return showToast("Please fill Phone, Date of Birth and Gender to complete your profile.", "error");
            }
            if (!/^[0-9]{7,15}$/.test(phone.replace(/[\s+\-()]/g, ''))) {
                return showToast("Please enter a valid phone number.", "error");
            }

            persistSetupProfile(true);
            showToast("Profile completed! Redirecting to your dashboard...", "success");
            setTimeout(() => window.location.href = "Student Index.html", 900);
        });

        document.getElementById('skip-setup-btn')?.addEventListener('click', () => {
            persistSetupProfile(false);
            window.location.href = "Student Index.html";
        });
    }

    // --- PAGE: COURSES ---
    if (document.body.id === 'page-student-courses') {
        const grid = document.getElementById('course-grid');
        const emptyState = document.getElementById('course-empty-state');
        const searchInput = document.getElementById('course-search');
        const categoryFilter = document.getElementById('course-category-filter');
        const difficultyFilter = document.getElementById('course-difficulty-filter');

        // Each student's enrollment is tracked independently under this key,
        // e.g. "student_courses_12345" -> { "Advanced JavaScript": "Enrolled" }
        const enrollKey = `student_courses_${sessionUser.id}`;
        const getEnrollMap = () => getDB(enrollKey) && JSON.parse(localStorage.getItem(enrollKey) || '{}');

        let filters = { search: '', category: 'All', difficulty: 'All' };

        // Populate the category dropdown from whatever categories admins have created
        const categories = [...new Set(getDB('admin_courses').map(c => c.category).filter(Boolean))];
        categories.forEach(cat => categoryFilter.add(new Option(cat, cat)));

        function courseImageMarkup(course) {
            return course.image
                ? `<img src="${course.image}" alt="${course.name}">`
                : `<span class="course-card-image-placeholder">${offlineIcons['fa-image'] || ''}</span>`;
        }

        function renderCourseGrid() {
            const courses = getDB('admin_courses').filter(c => (c.status || 'Active') === 'Active');
            const enrollMap = getEnrollMap();
            const q = filters.search.trim().toLowerCase();

            const filtered = courses.filter(c => {
                const matchesSearch = !q || c.name.toLowerCase().includes(q) || (c.category || '').toLowerCase().includes(q);
                const matchesCategory = filters.category === 'All' || c.category === filters.category;
                const matchesDifficulty = filters.difficulty === 'All' || c.difficulty === filters.difficulty;
                return matchesSearch && matchesCategory && matchesDifficulty;
            });

            grid.innerHTML = '';
            emptyState.classList.toggle('hidden', filtered.length > 0);

            filtered.forEach(course => {
                const status = enrollMap[course.name] || 'Not Enrolled';
                const card = document.createElement('article');
                card.className = 'course-card';
                card.dataset.id = course.id;
                card.innerHTML = `
                    <div class="course-card-image">${courseImageMarkup(course)}</div>
                    <div class="course-card-body">
                        <div class="course-card-meta">
                            <span class="status-pill">${course.difficulty || 'Beginner'}</span>
                            <span class="status-pill success">${course.category || 'General'}</span>
                        </div>
                        <h4>${course.name}</h4>
                        <p class="course-card-desc">${(course.description || 'No description provided yet.').slice(0, 90)}${(course.description || '').length > 90 ? '…' : ''}</p>
                        <div class="course-card-footer">
                            <span class="status-pill ${status === 'Enrolled' ? 'success' : 'warning'}">${status}</span>
                            <button type="button" class="btn primary view-course-btn" data-id="${course.id}">View</button>
                        </div>
                    </div>`;
                grid.appendChild(card);
            });

            document.querySelectorAll('.view-course-btn').forEach(btn => {
                btn.addEventListener('click', (e) => { e.stopPropagation(); goToCourseDetails(btn.dataset.id); });
            });
            document.querySelectorAll('.course-card').forEach(card => {
                card.addEventListener('click', () => goToCourseDetails(card.dataset.id));
            });
        }

        function goToCourseDetails(courseId) {
            window.location.href = `Student Course Details.html?id=${encodeURIComponent(courseId)}`;
        }

        searchInput?.addEventListener('input', (e) => { filters.search = e.target.value; renderCourseGrid(); });
        categoryFilter?.addEventListener('change', (e) => { filters.category = e.target.value; renderCourseGrid(); });
        difficultyFilter?.addEventListener('change', (e) => { filters.difficulty = e.target.value; renderCourseGrid(); });

        renderCourseGrid();
    }

    // --- PAGE: COURSE DETAILS (dedicated page, linked from the course grid) ---
    if (document.body.id === 'page-student-course-details') {
        function courseImageMarkup(course) {
            return course.image
                ? `<img src="${course.image}" alt="${course.name}">`
                : `<span class="course-card-image-placeholder">${offlineIcons['fa-image'] || ''}</span>`;
        }

        const courseId = new URLSearchParams(window.location.search).get('id');
        const course = getDB('admin_courses').find(c => c.id === courseId);

        const contentEl = document.getElementById('cd-content');
        const notFoundEl = document.getElementById('cd-not-found');

        if (!course) {
            notFoundEl.classList.remove('hidden');
        } else {
            contentEl.classList.remove('hidden');

            const enrollKey = `student_courses_${sessionUser.id}`;
            const getEnrollMap = () => JSON.parse(localStorage.getItem(enrollKey) || '{}');
            const saveEnrollMap = (map) => saveDB(enrollKey, map);

            const actionBtn = document.getElementById('cd-action-btn');

            function render() {
                const status = getEnrollMap()[course.name] || 'Not Enrolled';
                const isEnrolled = status === 'Enrolled';

                document.getElementById('cd-title').textContent = course.name;

                const imageEl = document.getElementById('cd-image');
                // Once enrolled, the page focuses on the course heading rather than the image.
                imageEl.classList.toggle('hidden', isEnrolled);
                if (!isEnrolled) imageEl.innerHTML = courseImageMarkup(course);

                document.getElementById('cd-difficulty').textContent = course.difficulty || 'Beginner';
                document.getElementById('cd-category').textContent = course.category || 'General';
                document.getElementById('cd-description').textContent = course.description || 'No description provided yet.';
                document.getElementById('cd-instructor').textContent = course.instructor || 'Admin Team';
                document.getElementById('cd-duration').textContent = course.duration || 'Self-paced';

                const statusEl = document.getElementById('cd-status');
                statusEl.textContent = status;
                statusEl.classList.toggle('success', isEnrolled);
                statusEl.classList.toggle('warning', !isEnrolled);

                actionBtn.textContent = isEnrolled ? 'Unenroll' : 'Enroll';
                actionBtn.classList.toggle('primary', !isEnrolled);

                // PDF download is only available to enrolled students, and only if the admin uploaded one.
                const pdfRow = document.getElementById('cd-pdf-row');
                if (isEnrolled && course.pdf) {
                    pdfRow.classList.remove('hidden');
                    document.getElementById('cd-pdf-name').textContent = course.pdfName || 'Course-material.pdf';
                    const dlLink = document.getElementById('cd-pdf-download');
                    dlLink.href = course.pdf;
                    dlLink.setAttribute('download', course.pdfName || `${course.name}.pdf`);
                } else {
                    pdfRow.classList.add('hidden');
                }

                renderRelatedAssessments();
            }

            // Surface any assessment(s) an admin has linked to this specific
            // course, so a student can jump straight from the course page
            // into taking it instead of having to go find it on the
            // Assessments page themselves.
            function renderRelatedAssessments() {
                const assessCard = document.getElementById('cd-assessments');
                const assessBody = document.getElementById('cd-assessments-tbody');
                if (!assessCard || !assessBody) return;

                const isEnrolled = (getEnrollMap()[course.name] || 'Not Enrolled') === 'Enrolled';
                // Only course-specific assessments belong here (a "General"
                // assessment isn't tied to any one course), and only once
                // enrolled, matching the same access rule the Assessments
                // page already uses.
                const related = isEnrolled ? myAssessments.filter(a => a.courseId === course.id) : [];

                if (related.length === 0) {
                    assessCard.classList.add('hidden');
                    return;
                }

                assessCard.classList.remove('hidden');
                assessBody.innerHTML = '';
                related.forEach(ass => {
                    const totalQs = ass.questions?.length || 0;
                    const pastAttempt = myAttempts.find(a => a.assessmentId === ass.id);
                    const statusHtml = pastAttempt
                        ? `<span class="status-pill success">Completed (${pastAttempt.score}/${pastAttempt.total})</span>`
                        : `<span class="status-pill warning">Pending</span>`;
                    const btnHtml = pastAttempt
                        ? `<a href="Student Assessments.html" class="btn">View Results</a>`
                        : `<a href="Student Assessments.html?assessmentId=${ass.id}" class="btn primary">Start Assessment</a>`;
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td><strong>${ass.name}</strong></td><td>${totalQs}</td><td>${statusHtml}</td><td>${btnHtml}</td>`;
                    assessBody.appendChild(tr);
                });
            }

            actionBtn?.addEventListener('click', () => {
                const enrollMap = getEnrollMap();
                if (enrollMap[course.name] === 'Enrolled') {
                    delete enrollMap[course.name];
                    showToast(`Unenrolled from ${course.name}.`, "success");
                } else {
                    enrollMap[course.name] = 'Enrolled';
                    showToast(`Enrolled in ${course.name}!`, "success");
                }
                saveEnrollMap(enrollMap);
                render();
            });

            render();
        }
    }

    // --- PAGE: ASSESSMENTS ---
    if (document.body.id === 'page-student-assessments') {
        const tbody = document.getElementById('assessments-tbody');
        const modal = document.getElementById('quiz-modal');
        let currentQuizId = null;

        // Each assessment links to a course (or "General"). Look the course
        // up so we can show/filter/sort by its name and difficulty level.
        function courseFor(ass) {
            if (!ass.courseId || ass.courseId === 'General') return null;
            return allCourses.find(c => c.id === ass.courseId) || null;
        }

        const courseFilter = document.getElementById('assessment-course-filter');
        const difficultyFilter = document.getElementById('assessment-difficulty-filter');
        let assFilters = { course: 'All', difficulty: 'All' };

        // Populate the course dropdown with only the courses that actually
        // have an assessment the student can see (plus "General" if present).
        if (courseFilter) {
            const courseNames = [...new Set(myAssessments.map(ass => {
                const c = courseFor(ass);
                return c ? c.name : (ass.courseId === 'General' ? 'General' : null);
            }).filter(Boolean))].sort();
            courseNames.forEach(name => courseFilter.add(new Option(name, name)));
        }

        function renderAssessments() {
            if (!tbody) return; tbody.innerHTML = '';
            if (myAssessments.length === 0) return tbody.innerHTML = '<tr><td colspan="6" class="empty-msg">No pending assessments.</td></tr>';

            const difficultyRank = { 'Beginner': 0, 'Intermediate': 1, 'Advanced': 2 };

            const filtered = myAssessments.filter(ass => {
                const c = courseFor(ass);
                const courseName = c ? c.name : (ass.courseId === 'General' ? 'General' : 'General');
                const difficulty = c?.difficulty || 'Beginner';
                const matchesCourse = assFilters.course === 'All' || courseName === assFilters.course;
                const matchesDifficulty = assFilters.difficulty === 'All' || difficulty === assFilters.difficulty;
                return matchesCourse && matchesDifficulty;
            });

            // Sort by course name first, then by difficulty level (Beginner -> Advanced).
            const sorted = [...filtered].sort((a, b) => {
                const cA = courseFor(a), cB = courseFor(b);
                const nameA = cA ? cA.name : 'General', nameB = cB ? cB.name : 'General';
                if (nameA !== nameB) return nameA.localeCompare(nameB);
                const rankA = difficultyRank[cA?.difficulty] ?? 0, rankB = difficultyRank[cB?.difficulty] ?? 0;
                return rankA - rankB;
            });

            if (sorted.length === 0) return tbody.innerHTML = '<tr><td colspan="6" class="empty-msg">No assessments match your filters.</td></tr>';

            sorted.forEach(ass => {
                const c = courseFor(ass);
                const courseName = c ? c.name : (ass.courseId === 'General' ? 'General' : 'General');
                const difficulty = c?.difficulty || '-';
                const totalQs = ass.questions?.length || 0;
                const pastAttempt = myAttempts.find(a => a.assessmentId === ass.id);
                const statusHtml = pastAttempt ? `<span class="status-pill success">Completed (${pastAttempt.score}/${pastAttempt.total})</span>` : `<span class="status-pill warning">Pending</span>`;
                const btnHtml = pastAttempt ? `<button class="btn" disabled>Done</button>` : `<button class="btn primary start-quiz-btn" data-id="${ass.id}">Start</button>`;

                const tr = document.createElement('tr');
                tr.innerHTML = `<td><strong>${ass.name}</strong></td><td>${courseName}</td><td>${difficulty}</td><td>${totalQs}</td><td>${statusHtml}</td><td>${btnHtml}</td>`;
                tbody.appendChild(tr);
            });

            document.querySelectorAll('.start-quiz-btn').forEach(btn => btn.addEventListener('click', e => {
                currentQuizId = parseInt(e.target.dataset.id);
                startQuiz(currentQuizId);
            }));
        }

        courseFilter?.addEventListener('change', e => { assFilters.course = e.target.value; renderAssessments(); });
        difficultyFilter?.addEventListener('change', e => { assFilters.difficulty = e.target.value; renderAssessments(); });

        function startQuiz(id) {
            const assessment = myAssessments.find(a => a.id === id);
            if (!assessment || !assessment.questions || assessment.questions.length === 0) return showToast("This assessment has no questions.", "error");

            document.getElementById('quiz-title').textContent = assessment.name;
            const qBody = document.getElementById('quiz-body');
            qBody.innerHTML = '';

            assessment.questions.forEach((q, qIndex) => {
                const block = document.createElement('div');
                block.className = 'quiz-question-block';
                block.innerHTML = `<div class="quiz-q-title">${qIndex + 1}. ${q.title}</div><div class="quiz-options" id="options-${q.id}"></div>`;
                
                const optCont = block.querySelector('.quiz-options');
                if (q.type === 'Multiple Choice') {
                    q.options.forEach(opt => {
                        const lbl = document.createElement('label'); lbl.className = 'quiz-option-label';
                        lbl.innerHTML = `<input type="radio" name="q_${q.id}" value="${opt.id}" class="quiz-radio"> <span>${opt.text}</span>`;
                        optCont.appendChild(lbl);
                    });
                }
                qBody.appendChild(block);
            });

            modal.classList.remove('hidden');
        }

        document.getElementById('close-quiz')?.addEventListener('click', () => { if(confirm("Cancel attempt? Progress will be lost.")) modal.classList.add('hidden'); });

        document.getElementById('submit-quiz')?.addEventListener('click', () => {
            const assessment = myAssessments.find(a => a.id === currentQuizId);
            if (!assessment) return;

            let score = 0;
            const total = assessment.questions.length;

            assessment.questions.forEach(q => {
                if (q.type === 'Multiple Choice') {
                    const selected = document.querySelector(`input[name="q_${q.id}"]:checked`);
                    if (selected) {
                        const correctOpt = q.options.find(o => o.isCorrect);
                        if (correctOpt && selected.value === correctOpt.id) score++;
                    }
                }
            });

            let attempts = getDB('student_attempts');
            attempts.push({ id: Date.now(), studentId: sessionUser.id, assessmentId: assessment.id, assessmentName: assessment.name, score: score, total: total, date: Date.now() });
            saveDB('student_attempts', attempts);
            
            myAttempts.push(attempts[attempts.length - 1]); 
            updateGlobalScore(); 

            modal.classList.add('hidden');
            showToast(`Assessment Completed! You scored ${score} out of ${total}.`, "success");
            renderAssessments();
        });

        renderAssessments();

        // If we arrived here via a "Start Assessment" link from a course
        // page (Student Assessments.html?assessmentId=123), jump straight
        // into that assessment instead of making the student find it again.
        const linkedAssessmentId = parseInt(new URLSearchParams(window.location.search).get('assessmentId'));
        if (!isNaN(linkedAssessmentId)) {
            const alreadyDone = myAttempts.find(a => a.assessmentId === linkedAssessmentId);
            const target = myAssessments.find(a => a.id === linkedAssessmentId);
            if (target && !alreadyDone) {
                currentQuizId = linkedAssessmentId;
                startQuiz(linkedAssessmentId);
            } else {
                document.querySelector(`.start-quiz-btn[data-id="${linkedAssessmentId}"]`)
                    ?.closest('tr')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    // --- PAGE: RESULTS ---
    if (document.body.id === 'page-student-results') {
        const tbody = document.getElementById('results-tbody');
        if (tbody) {
            if (myAttempts.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="empty-msg">No completed assessments yet.</td></tr>';
            } else {
                [...myAttempts].reverse().forEach(att => {
                    const percentage = Math.round((att.score / att.total) * 100);
                    const pClass = percentage >= 75 ? 'success' : (percentage >= 40 ? 'warning' : '');
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td><strong>${att.assessmentName}</strong></td><td>${att.score} / ${att.total}</td>
                        <td><span class="status-pill ${pClass}">${percentage}%</span></td><td>${new Date(att.date).toLocaleDateString()}</td>`;
                    tbody.appendChild(tr);
                });
            }
        }

        document.getElementById('download-results-btn')?.addEventListener('click', () => {
            if (myAttempts.length === 0) return showToast("No results to download.", "error");

            const rows = [...myAttempts].reverse().map(att => {
                const percentage = Math.round((att.score / att.total) * 100);
                return `"${att.assessmentName}","${att.score} / ${att.total}","${percentage}%","${new Date(att.date).toLocaleDateString()}"`;
            });
            const csvString = "data:text/csv;charset=utf-8,Assessment,Score,Percentage,Date\n" + rows.join('\n');
            const link = document.createElement("a");
            link.href = encodeURI(csvString);
            link.download = `${sessionUser.fullname || 'Student'}_Results.csv`;
            link.click();
            showToast("Results downloaded.", "success");
        });
    }

    // --- PAGE: PROGRESS / REPORTS ---
    if ((document.body.id === 'page-student-progress' || document.body.id === 'page-student-reports') && typeof Chart !== 'undefined') {
        
        // DYNAMIC LABELS: Extract real dates from the database
        const labels = myAttempts.map(a => {
            const d = new Date(a.date);
            return d.toLocaleDateString('default', { day: 'numeric', month: 'short', year: 'numeric' });
        });
        
        const scores = myAttempts.map(a => Math.round((a.score / a.total) * 100));

        if(document.getElementById('progressChart')) {
            new Chart(document.getElementById('progressChart').getContext('2d'), {
                type: 'line',
                data: { 
                    labels: labels.length ? labels : ['No Data'], 
                    datasets: [{ label: 'Score %', data: scores.length ? scores : [0], borderColor: '#2563EB', backgroundColor: 'rgba(37, 99, 235, 0.1)', fill: true, tension: 0.3 }] 
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { min: 0, max: 100, ticks: { callback: v => v + '%' } } },
                    plugins: { legend: { display: false } }
                }
            });
        }

        if(document.getElementById('reportsChart')) {
            let pass = 0, fail = 0;
            scores.forEach(s => s >= 50 ? pass++ : fail++);
            const hasData = scores.length > 0;
            new Chart(document.getElementById('reportsChart').getContext('2d'), {
                type: 'doughnut',
                data: hasData
                    ? { labels: ['Passed', 'Failed'], datasets: [{ data: [pass, fail], backgroundColor: ['#22C55E', '#EF4444'] }] }
                    : { labels: ['No Data'], datasets: [{ data: [1], backgroundColor: ['#E2E8F0'] }] },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: { legend: { display: hasData } }
                }
            });
        }
    }
});