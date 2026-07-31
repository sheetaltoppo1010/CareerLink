/* ==========================================================================
   ADMIN SCRIPTS
   Protected session logic, Notifications, and Data Handling.
   ========================================================================== */

// 1. Session Protection & Ghost Session Fix
const loggedInAdmin = sessionStorage.getItem("loggedInAdmin");
const globalUsers = JSON.parse(localStorage.getItem("users")) || [];
const sessionUser = JSON.parse(sessionStorage.getItem("loggedInUser"));

if (!loggedInAdmin || !sessionUser || sessionUser.role !== 'admin') {
    window.location.replace("Main AdminLogin.html");
} else {
    const userStillExists = globalUsers.find(u => u.email === sessionUser.email && u.role === 'admin');
    if (!userStillExists) {
        sessionStorage.removeItem("loggedInAdmin");
        sessionStorage.removeItem("loggedInUser");
        alert("Critical: Your admin account has been deactivated or removed. You have been safely logged out.");
        window.location.replace("Main AdminLogin.html");
    }
}

// 2. BACK/FORWARD CACHE GUARD
// If this page is ever restored from the browser's back/forward cache (e.g. by
// pressing Back or Refresh after logging out), force a full reload so the
// security check above always re-runs — a logged-out admin can never be shown
// a stale, still-authenticated view of this page.
window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
});

document.addEventListener('DOMContentLoaded', () => {

    // --- MODULE: Offline Icon Injection ---
    const offlineIcons = {
      'fa-bell': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
      'fa-house': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 12h3v9h6v-6h4v6h6v-9h3L12 3z"/></svg>',
      'fa-user-graduate': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>',
      'fa-book': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
      'fa-file-circle-check': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16l-4-4 1.41-1.41L12 14.17l3.59-3.59L17 12l-5 6zm-3-11V3.5L18.5 9H13z"/></svg>',
      'fa-chart-line': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 7.09-4-4L2 17.09l1.5 1.41zM2 20h20v2H2z"/></svg>',
      'fa-right-from-bracket': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>',
      'fa-calendar': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>',
      'fa-download': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
      'fa-print': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>',
      'fa-magnifying-glass': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 14z"/></svg>',
      'fa-plus': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
      'fa-bars': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>',
      'fa-image': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>'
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

    // --- MODULE: Toast Notifications ---
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = (type === 'success' ? '✅ ' : '⚠️ ') + message;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
    }

    // --- MODULE: Database Core ---
    const getDB = table => JSON.parse(localStorage.getItem(table)) || [];
    const saveDB = (table, data) => localStorage.setItem(table, JSON.stringify(data));

    function initDatabase() {
        if (!localStorage.getItem('admin_courses')) saveDB('admin_courses', []); 
        if (!localStorage.getItem('admin_assessments')) saveDB('admin_assessments', []);
        if (!localStorage.getItem('users')) {
            saveDB('users', [{ id: 0, fullname: "System Admin", email: "admin@123.com", password: "Admin@123", role: "admin" }]);
        }
    }
    initDatabase();

    const branchPresets = {
        'BTech': ['Computer Science', 'Civil Engineering', 'Mechanical Engineering', 'Information Technology', 'Electrical Engineering'],
        'BBA': ['Human Resource', 'Marketing', 'Finance'],
        'BCA': ['Software Development', 'Data Analytics', 'Web Development'],
        'MBA': ['Business Analytics', 'Finance', 'Human Resource', 'Marketing'],
        'MCA': ['Cyber Security', 'Data Science', 'Artificial Intelligence']
    };

    function syncCourseToDB(courseName, branchName) {
        if (!courseName || courseName === 'General') return 'General';
        let courses = getDB('admin_courses');
        let course = courses.find(c => c.name.toLowerCase() === courseName.toLowerCase());
        
        if (!course) {
            course = { id: 'c_' + Date.now(), name: courseName, status: "Active", branches: branchName ? [branchName] : [] };
            courses.push(course);
        } else if (branchName && !course.branches.includes(branchName)) {
            course.branches.push(branchName);
        }
        saveDB('admin_courses', courses);
        return course.id;
    }

    function populateUniversalCourseSelect(selectId, includeGeneral = false) {
        const select = document.getElementById(selectId);
        if (!select) return;
        select.innerHTML = includeGeneral ? '<option value="General">General (All Students)</option>' : '<option value="" disabled selected>Select Course</option>';
        
        let allCourseNames = [...new Set([...Object.keys(branchPresets), ...getDB('admin_courses').map(c => c.name)])];
        allCourseNames.forEach(name => select.add(new Option(name, name)));
        select.add(new Option('Other (Add New Custom Course)', 'Custom'));
    }

    // Assessments must only ever be linked to a course that actually exists
    // and is Active — no ad-hoc/custom course creation from this page.
    // Options use the course's real id as the value (not its name).
    function populateAvailableCoursesSelect(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;
        const activeCourses = getDB('admin_courses').filter(c => c.status === 'Active');

        select.innerHTML = '<option value="General">General (All Students)</option>';
        if (activeCourses.length === 0) {
            select.add(new Option('No active courses available', '', true, true));
            select.options[select.options.length - 1].disabled = true;
        } else {
            activeCourses.forEach(c => select.add(new Option(c.name, c.id)));
        }
    }

    // Branch options for an assessment come only from the branches already
    // recorded on that specific course (if any) — never invented on the fly.
    function populateAssessmentBranchSelect(courseId) {
        const select = document.getElementById('assessment-branch');
        if (!select) return;
        select.innerHTML = '<option value="">All Branches</option>';

        const course = getDB('admin_courses').find(c => c.id === courseId);
        const branches = course?.branches || [];

        if (!courseId || courseId === 'General' || branches.length === 0) {
            select.disabled = true; return;
        }
        select.disabled = false;
        branches.forEach(b => select.add(new Option(b, b)));
    }

    function populateUniversalBranchSelect(courseName, selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;
        select.innerHTML = '<option value="" disabled selected>Select Branch</option>';
        
        if (!courseName || courseName === 'Custom' || courseName === 'General') {
            select.disabled = true; return;
        }

        let dbCourse = getDB('admin_courses').find(c => c.name.toLowerCase() === courseName.toLowerCase());
        let availableBranches = [...new Set([...(branchPresets[courseName] || []), ...(dbCourse?.branches || [])])];

        select.disabled = false;
        availableBranches.forEach(b => select.add(new Option(b, b)));
        select.add(new Option('Other (Add New Custom Branch)', 'Custom'));
    }

    function bindCustomSelects(courseId, customCId, branchId, customBId) {
        const courseSelect = document.getElementById(courseId), customCourse = document.getElementById(customCId);
        const branchSelect = document.getElementById(branchId), customBranch = document.getElementById(customBId);

        if (courseSelect) {
            courseSelect.addEventListener('change', (e) => {
                const val = e.target.value;
                customCourse?.classList.toggle('hidden', val !== 'Custom');
                branchSelect?.classList.toggle('hidden', val === 'Custom');
                customBranch?.classList.toggle('hidden', val !== 'Custom');
                if (val !== 'Custom') populateUniversalBranchSelect(val, branchId);
            });
        }
        if (branchSelect) {
            branchSelect.addEventListener('change', (e) => customBranch?.classList.toggle('hidden', e.target.value !== 'Custom'));
        }
    }

    // --- MODULE: General Navigation & Handlers ---
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault(); 
        if (confirm("Are you sure you want to log out?")) {
            sessionStorage.removeItem('loggedInAdmin'); 
            sessionStorage.removeItem('loggedInUser'); 
            window.location.replace("Main AdminLogin.html"); 
        }
    });

    const sidebar = document.querySelector('.sidebar'), navbar = document.querySelector('.navbar');
    if (sidebar && navbar && !navbar.querySelector('.nav-toggle')) {
      const toggle = document.createElement('button');
      toggle.className = 'nav-toggle'; toggle.innerHTML = offlineIcons['fa-bars'] || '≡';
      navbar.prepend(toggle);
      toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    // --- MODULE: ADMIN DYNAMIC NOTIFICATIONS ---
    const adminNotifBtn = document.getElementById('admin-notif-btn');
    const adminNotifDropdown = document.getElementById('notif-dropdown');
    const adminNotifBadge = document.getElementById('admin-notif-badge');
    const adminNotifList = document.getElementById('notif-list');
    const markReadBtn = document.getElementById('mark-read-btn');
    const clearNotifBtn = document.getElementById('clear-notif-btn');

    if (!sessionUser.readNotifs) sessionUser.readNotifs = [];
    if (!sessionUser.clearedNotifs) sessionUser.clearedNotifs = [];

    function generateAdminNotifications() {
        let notifs = [];
        const allUsers = getDB('users').filter(u => u.role === 'student');
        const allAttempts = getDB('student_attempts') || [];

        allUsers.forEach(u => {
            notifs.push({ id: 'notif_reg_' + u.id, message: `New student registered: <strong>${u.fullname}</strong>`, timestamp: u.id });
        });

        allAttempts.forEach(a => {
            const student = allUsers.find(u => u.id === a.studentId);
            const studentName = student ? student.fullname : 'A student';
            notifs.push({ id: 'notif_att_' + a.id, message: `${studentName} completed <strong>${a.assessmentName}</strong>`, timestamp: a.date });
        });

        notifs.sort((a, b) => b.timestamp - a.timestamp);
        return notifs.filter(n => !sessionUser.clearedNotifs.includes(n.id));
    }

    function renderAdminNotifications() {
        if(!adminNotifBtn) return;
        const notifs = generateAdminNotifications();
        const unreadCount = notifs.filter(n => !sessionUser.readNotifs.includes(n.id)).length;

        if (unreadCount > 0) {
            adminNotifBadge.textContent = unreadCount > 9 ? '9+' : unreadCount;
            adminNotifBadge.classList.remove('hidden');
        } else {
            adminNotifBadge.classList.add('hidden');
        }

        adminNotifList.innerHTML = '';
        if (notifs.length === 0) {
            adminNotifList.innerHTML = '<div class="empty-msg">No admin notifications yet.</div>';
            return;
        }

        notifs.forEach(n => {
            const isRead = sessionUser.readNotifs.includes(n.id);
            const date = new Date(n.timestamp).toLocaleDateString();
            const div = document.createElement('div');
            div.className = `notif-item ${isRead ? '' : 'unread'}`;
            div.innerHTML = `<span class="notif-text">${n.message}</span><span class="notif-time">${date}</span>`;
            adminNotifList.appendChild(div);
        });
    }

    adminNotifBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        adminNotifDropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if(adminNotifDropdown && !adminNotifDropdown.contains(e.target) && !adminNotifBtn.contains(e.target)) {
            adminNotifDropdown.classList.add('hidden');
        }
    });

    markReadBtn?.addEventListener('click', () => {
        const notifs = generateAdminNotifications();
        sessionUser.readNotifs = [...new Set([...sessionUser.readNotifs, ...notifs.map(n => n.id)])];
        sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
        let users = getDB('users');
        let uIdx = users.findIndex(u => u.id === sessionUser.id);
        if(uIdx > -1) { users[uIdx].readNotifs = sessionUser.readNotifs; saveDB('users', users); }
        renderAdminNotifications();
    });

    clearNotifBtn?.addEventListener('click', () => {
        const notifs = generateAdminNotifications();
        const readNotifsToClear = notifs.filter(n => sessionUser.readNotifs.includes(n.id));
        if (readNotifsToClear.length === 0) return; 

        sessionUser.clearedNotifs = [...new Set([...sessionUser.clearedNotifs, ...readNotifsToClear.map(n => n.id)])];
        sessionStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
        let users = getDB('users');
        let uIdx = users.findIndex(u => u.id === sessionUser.id);
        if(uIdx > -1) { users[uIdx].clearedNotifs = sessionUser.clearedNotifs; saveDB('users', users); }
        renderAdminNotifications();
    });

    renderAdminNotifications();

    // --- CHART UTILITY FUNCTIONS (Dynamic Data) ---
    function getLast5Months() {
        const labels = [];
        const d = new Date();
        for (let i = 4; i >= 0; i--) {
            const tempDate = new Date(d.getFullYear(), d.getMonth() - i, 1);
            labels.push(tempDate.toLocaleString('default', { month: 'short', year: 'numeric' }));
        }
        return labels;
    }

    function getMonthlyCount(dataArray, dateKey) {
        const counts = [0, 0, 0, 0, 0];
        const d = new Date();
        for (let i = 0; i < 5; i++) {
            const targetMonth = new Date(d.getFullYear(), d.getMonth() - (4 - i), 1).getMonth();
            const targetYear = new Date(d.getFullYear(), d.getMonth() - (4 - i), 1).getFullYear();
            counts[i] = dataArray.filter(item => {
                const itemDate = new Date(item[dateKey]);
                return itemDate.getMonth() === targetMonth && itemDate.getFullYear() === targetYear;
            }).length;
        }
        return counts;
    }

    function getMonthlyAvgScore(attemptsArray) {
         const avgs = [0, 0, 0, 0, 0];
         const d = new Date();
         for (let i = 0; i < 5; i++) {
             const targetMonth = new Date(d.getFullYear(), d.getMonth() - (4 - i), 1).getMonth();
             const targetYear = new Date(d.getFullYear(), d.getMonth() - (4 - i), 1).getFullYear();
             const monthAttempts = attemptsArray.filter(item => {
                 const itemDate = new Date(item.date); 
                 return itemDate.getMonth() === targetMonth && itemDate.getFullYear() === targetYear;
             });
             if (monthAttempts.length > 0) {
                 const sum = monthAttempts.reduce((acc, curr) => acc + (curr.score / curr.total) * 100, 0);
                 avgs[i] = Math.round(sum / monthAttempts.length);
             }
         }
         return avgs;
    }

    // --- PAGE: DASHBOARD ---
    if (document.body.id === 'page-admin-dashboard') {
        const users = getDB('users').filter(u => u.role === 'student');
        const courses = getDB('admin_courses'), assessments = getDB('admin_assessments');
        const allAttempts = getDB('student_attempts');
  
        const avgScore = users.length ? Math.round(users.reduce((acc, u) => acc + (parseInt(u.score) || 0), 0) / users.length) : 0;
        
        document.getElementById('dash-students').textContent = users.length;
        document.getElementById('dash-courses').textContent = courses.length;
        document.getElementById('dash-assessments').textContent = assessments.length;
        document.getElementById('dash-avg-score').textContent = avgScore + "%";
  
        const recentCont = document.getElementById('dash-recent-assessments');
        if (recentCont) {
            if (assessments.length === 0) {
                recentCont.innerHTML = '<p class="empty-msg">No recent assessments available.</p>';
            } else {
                recentCont.innerHTML = '';
                [...assessments].reverse().slice(0, 4).forEach(ass => {
                    const cObj = courses.find(c => c.id === ass.courseId);
                    const div = document.createElement('div');
                    div.className = 'recent-ass-item';
                    div.innerHTML = `<div><span class="recent-ass-title">${ass.name}</span><br><span class="recent-ass-meta">${cObj ? cObj.name : 'General'} • ${ass.questions?.length || 0} Qs</span></div><span class="status-pill active recent-ass-pill">Active</span>`;
                    recentCont.appendChild(div);
                });
            }
        }

        document.querySelector('.filters .action-btn.outline')?.addEventListener('click', () => window.print());
        document.querySelector('.filters .action-btn:not(.outline)')?.addEventListener('click', () => {
            showToast("Generating text summary...", "success");
            let text = "=== CAREER LINK DASHBOARD SUMMARY ===\n\n";
            text += `Students: ${users.length} | Courses: ${courses.length} | Assessments: ${assessments.length} | Avg Readiness: ${avgScore}%\n`;
            const blob = new Blob([text], { type: "text/plain" }), a = document.createElement("a");
            a.href = window.URL.createObjectURL(blob); a.download = "CareerLink_Summary.txt"; a.click();
        });

        if (typeof Chart !== 'undefined') {
            const chartLabels = getLast5Months(); 
            const growthData = getMonthlyCount(users, 'registrationDate');
            const scoreData = getMonthlyAvgScore(allAttempts);

            new Chart(document.getElementById('growthChart').getContext('2d'), { 
                type: 'bar', 
                data: { labels: chartLabels, datasets: [{ label: 'New Students Registered', data: growthData, backgroundColor: '#2563EB', borderRadius: 4 }] } 
            });
            
            let high = 0, med = 0, low = 0;
            users.forEach(u => u.score >= 75 ? high++ : u.score >= 40 ? med++ : low++);
            new Chart(document.getElementById('engagementChart').getContext('2d'), { 
                type: 'line', 
                data: { labels: chartLabels, datasets: [{ label: 'Avg Assessment Score (%)', data: scoreData, borderColor: '#F59E0B', tension: 0.3 }] },
                options: { scales: { y: { min: 0, max: 100 } } }
            });
            new Chart(document.getElementById('completionChart').getContext('2d'), { 
                type: 'doughnut', 
                data: { labels: ['Ready', 'Needs Work'], datasets: [{ data: [high+med, low], backgroundColor: ['#22C55E', '#EF4444'] }] } 
            });
        }
    }
  
    // --- PAGE: STUDENTS ---
    if (document.body.id === 'page-admin-students') {
        const tableBody = document.querySelector('#students-tbody');
        const modal = document.getElementById('student-modal');
        let currentEditId = null;

        bindCustomSelects('student-course', 'custom-student-course', 'student-branch', 'custom-student-branch');

        // A student's courses can come from two places: the single course an
        // admin assigns on their profile (student.courseId), and any courses
        // the student self-enrolled in from the Courses page (tracked under
        // "student_courses_<id>" -> { "Course Name": "Enrolled" }). Combine
        // both so the admin sees every course a student is actually taking.
        function getStudentCourseNames(student, courses) {
            const names = new Set();
            const assignedName = courses.find(c => c.id === student.courseId)?.name;
            if (assignedName) names.add(assignedName);

            const enrollMap = JSON.parse(localStorage.getItem(`student_courses_${student.id}`) || '{}');
            Object.keys(enrollMap).forEach(name => { if (enrollMap[name] === 'Enrolled') names.add(name); });

            return [...names];
        }

        function renderStudents() {
            if (!tableBody) return; tableBody.innerHTML = '';
            const users = getDB('users').filter(u => u.role === 'student'), courses = getDB('admin_courses');
            
            document.getElementById('student-total').textContent = users.length;
            document.getElementById('student-courses').textContent = courses.length;
            document.getElementById('student-readiness').textContent = users.filter(u => (u.score || 0) > 75).length;
            document.getElementById('student-new').textContent = users.length ? Math.round(users.reduce((acc, u) => acc + (u.score || 0), 0) / users.length) + "%" : "0%"; 
  
            if (!users.length) return tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No students.</td></tr>';
  
            users.forEach(student => {
                const displayName = student.fullname || 'Unnamed Student';
                const initials = displayName.substring(0, 2).toUpperCase();
                const courseNames = getStudentCourseNames(student, courses);
                const courseName = courseNames.length ? courseNames.join(', ') : 'Unassigned';
                const score = student.score || 0; 
                const scoreClass = score > 75 ? 'score-high' : (score > 40 ? 'score-med' : 'score-low');
  
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="student-cell"><span class="student-avatar">${initials}</span>${displayName}</td>
                    <td>${student.email || '-'}</td><td title="${courseName}">${courseName}</td><td>${student.branch || '-'}</td>
                    <td><span class="${scoreClass}">${score}%</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="action-link-btn edit-color edit-btn" data-id="${student.id}">Edit</button>
                        <button class="action-link-btn del-color del-btn" data-id="${student.id}">Del</button>
                    </td>`;
                tableBody.appendChild(tr);
            });
  
            document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', e => {
                currentEditId = parseInt(e.target.dataset.id); const student = getDB('users').find(u => u.id === currentEditId);
                if (modal && student) {
                    populateUniversalCourseSelect('student-course');
                    document.getElementById('student-modal-title').textContent = "Edit Student";
                    ['name','email','password','score'].forEach(k => document.getElementById(`student-${k}`).value = student[k === 'name' ? 'fullname' : k] || 0);
                    
                    const cObj = courses.find(c => c.id === student.courseId);
                    if (cObj) {
                        const courseSel = document.getElementById('student-course'); courseSel.value = cObj.name; courseSel.dispatchEvent(new Event('change'));
                        setTimeout(() => { if (student.branch) document.getElementById('student-branch').value = student.branch; }, 50);
                    }
                    modal.classList.remove('hidden');
                }
            }));
            
            document.querySelectorAll('.del-btn').forEach(btn => btn.addEventListener('click', e => {
                if(confirm("Are you sure you want to delete this student? This action cannot be undone.")) {
                    saveDB('users', getDB('users').filter(u => u.id !== parseInt(e.target.dataset.id)));
                    showToast("Student deleted.", "success"); renderStudents();
                }
            }));
        }

        document.getElementById('open-student-modal')?.addEventListener('click', () => {
            currentEditId = null; populateUniversalCourseSelect('student-course');
            document.getElementById('student-modal-title').textContent = "Add Student";
            ['name','email','password'].forEach(k => document.getElementById(`student-${k}`).value = '');
            document.getElementById('student-score').value = '0';
            const courseSelect = document.getElementById('student-course');
            if (courseSelect) { courseSelect.value = ''; courseSelect.dispatchEvent(new Event('change')); }
            modal.classList.remove('hidden');
        });

        ['close-student-modal', 'cancel-student-modal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => modal.classList.add('hidden')));

        document.getElementById('save-student-modal')?.addEventListener('click', () => {
            const fullname = document.getElementById('student-name').value.trim(), email = document.getElementById('student-email').value.trim().toLowerCase();
            const password = document.getElementById('student-password').value.trim(), score = parseInt(document.getElementById('student-score').value);
            const courseSelect = document.getElementById('student-course'), branchSelect = document.getElementById('student-branch');
            const isCustom = courseSelect.value === 'Custom';
            const courseVal = isCustom ? document.getElementById('custom-student-course').value.trim() : courseSelect.value;
            const branchVal = (isCustom || branchSelect.value === 'Custom') ? document.getElementById('custom-student-branch').value.trim() : (branchSelect.value || '');

            if (!fullname || !email || !password || isNaN(score) || !courseVal) return showToast("Fill all required fields.", "error");
            if (!isCustom && courseVal !== 'General' && !branchVal) return showToast("Select a Branch.", "error");

            let users = getDB('users');
            if (currentEditId) {
                const idx = users.findIndex(u => u.id === currentEditId);
                if(idx > -1) { users[idx] = { ...users[idx], fullname, email, password, score, courseId: syncCourseToDB(courseVal, branchVal), branch: branchVal }; }
            } else {
                if (users.find(u => u.email === email)) return showToast("Email exists!", "error");
                users.push({ id: Date.now(), fullname, email, password, courseId: syncCourseToDB(courseVal, branchVal), branch: branchVal, role: "student", score, registrationDate: Date.now() });
            }
            saveDB('users', users); modal.classList.add('hidden'); renderStudents(); showToast("Saved.", "success");
        });
  
        document.getElementById('student-search-page')?.addEventListener('input', e => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('#students-table-page tbody tr').forEach(row => row.style.display = row.textContent.toLowerCase().includes(query) ? '' : 'none');
        });
        renderStudents();
    }
  
    // --- PAGE: COURSES ---
    if (document.body.id === 'page-admin-courses') {
        const tableBody = document.getElementById('courses-tbody');
        const courseModal = document.getElementById('course-modal');
        const courseSearchInput = document.getElementById('course-search-page');
        let currentCourseEditId = null;
        let pendingCourseImage = null;
        let pendingCoursePdf = null;
        let pendingCoursePdfName = null;
        let courseSearchQuery = '';

        // Per-student course enrollment (set from the Student Courses page) is
        // stored under this key, scoped to each student's id, e.g. "student_courses_12345".
        function studentCoursesKey(studentId) { return `student_courses_${studentId}`; }
        function enrolledCountFor(courseName) {
            return getDB('users').filter(u => u.role === 'student').filter(u => {
                const map = JSON.parse(localStorage.getItem(studentCoursesKey(u.id)) || '{}');
                return !!map[courseName];
            }).length;
        }
        // Renames a course's key inside every student's enrollment map so editing
        // a course's name doesn't silently disconnect existing enrollments.
        function migrateStudentCourseKey(oldName, newName) {
            if (oldName === newName) return;
            getDB('users').filter(u => u.role === 'student').forEach(s => {
                const key = studentCoursesKey(s.id);
                const map = JSON.parse(localStorage.getItem(key) || '{}');
                if (map[oldName] !== undefined) {
                    map[newName] = map[oldName];
                    delete map[oldName];
                    saveDB(key, map);
                }
            });
        }

        function renderImagePreview(src) {
            const preview = document.getElementById('course-image-preview');
            if (!preview) return;
            preview.innerHTML = src ? `<img src="${src}" alt="Course preview">` : (offlineIcons['fa-image'] || '');
        }

        function renderPdfPreview() {
            const preview = document.getElementById('course-pdf-preview');
            const removeBtn = document.getElementById('remove-course-pdf');
            if (!preview) return;
            if (pendingCoursePdf) {
                preview.innerHTML = `<span class="course-pdf-filename" title="${pendingCoursePdfName}">${offlineIcons['fa-file-circle-check'] || ''} ${pendingCoursePdfName}</span>`;
                removeBtn?.classList.remove('hidden');
            } else {
                preview.innerHTML = offlineIcons['fa-file-circle-check'] || '';
                removeBtn?.classList.add('hidden');
            }
        }

        document.getElementById('course-image-input')?.addEventListener('change', (e) => {
            const file = e.target.files[0]; if (!file) return;
            if (file.size > 2 * 1024 * 1024) { showToast("Image must be under 2MB.", "error"); e.target.value = ''; return; }
            const reader = new FileReader();
            reader.onload = (ev) => { pendingCourseImage = ev.target.result; renderImagePreview(pendingCourseImage); };
            reader.readAsDataURL(file);
        });

        document.getElementById('course-pdf-input')?.addEventListener('change', (e) => {
            const file = e.target.files[0]; if (!file) return;
            if (file.type !== 'application/pdf') { showToast("Only PDF files are allowed.", "error"); e.target.value = ''; return; }
            if (file.size > 5 * 1024 * 1024) { showToast("PDF must be under 5MB.", "error"); e.target.value = ''; return; }
            const reader = new FileReader();
            reader.onload = (ev) => { pendingCoursePdf = ev.target.result; pendingCoursePdfName = file.name; renderPdfPreview(); };
            reader.readAsDataURL(file);
        });

        document.getElementById('remove-course-pdf')?.addEventListener('click', () => {
            pendingCoursePdf = null; pendingCoursePdfName = null;
            document.getElementById('course-pdf-input').value = '';
            renderPdfPreview();
        });

        function openCourseModal(course) {
            currentCourseEditId = course ? course.id : null;
            pendingCourseImage = course ? (course.image || null) : null;
            pendingCoursePdf = course ? (course.pdf || null) : null;
            pendingCoursePdfName = course ? (course.pdfName || null) : null;
            document.getElementById('course-modal-title').textContent = course ? "Edit Course" : "Add Course";
            document.getElementById('course-name-input').value = course?.name || '';
            document.getElementById('course-category-input').value = course?.category || '';
            document.getElementById('course-difficulty-input').value = course?.difficulty || 'Beginner';
            document.getElementById('course-instructor-input').value = course?.instructor || '';
            document.getElementById('course-duration-input').value = course?.duration || '';
            document.getElementById('course-description-input').value = course?.description || '';
            document.getElementById('course-status-input').value = course?.status || 'Active';
            document.getElementById('course-image-input').value = '';
            document.getElementById('course-pdf-input').value = '';
            renderImagePreview(pendingCourseImage);
            renderPdfPreview();
            courseModal.classList.remove('hidden');
        }

        function renderCourses() {
            if (!tableBody) return; tableBody.innerHTML = '';
            let courses = getDB('admin_courses');
            const q = courseSearchQuery.trim().toLowerCase();
            if (q) courses = courses.filter(c => c.name.toLowerCase().includes(q) || (c.category || '').toLowerCase().includes(q));

            if (!courses.length) return tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No courses found.</td></tr>';

            courses.forEach(course => {
                const tr = document.createElement('tr');
                const thumb = course.image
                    ? `<img src="${course.image}" alt="${course.name}" class="course-thumb">`
                    : `<span class="course-thumb course-thumb-placeholder">${offlineIcons['fa-image'] || ''}</span>`;
                tr.innerHTML = `<td><div class="course-name-cell">${thumb}<strong>${course.name}</strong></div></td>
                    <td>${course.category || '-'}</td>
                    <td>${course.difficulty || '-'}</td>
                    <td>${enrolledCountFor(course.name)} Students</td>
                    <td><span class="status-pill ${course.status === 'Active' ? 'active' : ''}">${course.status || 'Active'}</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="action-link-btn edit-color edit-course" data-id="${course.id}">Edit</button>
                        <button class="action-link-btn del-color del-course" data-id="${course.id}">Del</button>
                    </td>`;
                tableBody.appendChild(tr);
            });

            document.querySelectorAll('.edit-course').forEach(btn => btn.addEventListener('click', e => {
                const course = getDB('admin_courses').find(c => c.id === e.target.dataset.id);
                if (course) openCourseModal(course);
            }));

            document.querySelectorAll('.del-course').forEach(btn => btn.addEventListener('click', e => {
                if (confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
                    saveDB('admin_courses', getDB('admin_courses').filter(c => c.id !== e.target.dataset.id));
                    showToast("Deleted.", "success"); renderCourses();
                }
            }));
        }

        document.getElementById('open-course-modal')?.addEventListener('click', () => openCourseModal(null));
        ['close-course-modal', 'cancel-course-modal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => courseModal.classList.add('hidden')));

        courseSearchInput?.addEventListener('input', (e) => { courseSearchQuery = e.target.value; renderCourses(); });

        document.getElementById('save-course-modal')?.addEventListener('click', () => {
            const name = document.getElementById('course-name-input').value.trim();
            const category = document.getElementById('course-category-input').value.trim();
            const difficulty = document.getElementById('course-difficulty-input').value;
            const instructor = document.getElementById('course-instructor-input').value.trim();
            const duration = document.getElementById('course-duration-input').value.trim();
            const description = document.getElementById('course-description-input').value.trim();
            const status = document.getElementById('course-status-input').value;

            if (!name || !category) return showToast("Course Name and Category are required!", "error");

            let courses = getDB('admin_courses');
            if (currentCourseEditId) {
                const idx = courses.findIndex(c => c.id === currentCourseEditId);
                if (idx > -1) {
                    const oldName = courses[idx].name;
                    courses[idx] = { ...courses[idx], name, category, difficulty, instructor, duration, description, status, image: pendingCourseImage || courses[idx].image || null, pdf: pendingCoursePdf || null, pdfName: pendingCoursePdf ? pendingCoursePdfName : null };
                    if (oldName !== name) migrateStudentCourseKey(oldName, name);
                }
            } else {
                if (courses.some(c => c.name.toLowerCase() === name.toLowerCase())) return showToast("A course with this name already exists.", "error");
                courses.push({ id: 'c_' + Date.now(), name, category, difficulty, instructor, duration, description, status, image: pendingCourseImage || null, pdf: pendingCoursePdf || null, pdfName: pendingCoursePdf ? pendingCoursePdfName : null, createdAt: Date.now() });
            }
            saveDB('admin_courses', courses); courseModal.classList.add('hidden'); renderCourses(); showToast("Saved.", "success");
        });

        renderCourses();
    }
  
    // --- PAGE: ASSESSMENTS ---
    if (document.body.id === 'page-admin-assessments') {
        const tableBody = document.getElementById('assessments-list'), modal = document.getElementById('assessment-modal');
        document.getElementById('assessment-course')?.addEventListener('change', (e) => populateAssessmentBranchSelect(e.target.value));

        let currentAssessmentId = null, currentAssEditId = null, currentQuestionEditIndex = null, optionUniqueId = 0;
        const qbType = document.getElementById('qb-question-type'), qbMcqCont = document.getElementById('qb-mcq-container'), qbOptsList = document.getElementById('qb-options-list');

        qbType?.addEventListener('change', e => {
            qbMcqCont.style.display = e.target.value === 'Multiple Choice' ? 'block' : 'none';
            if (e.target.value === 'Multiple Choice' && qbOptsList.children.length === 0) addOptionRow(); 
        });

        function addOptionRow(text = '', isCorrect = false) {
            if(!qbOptsList) return; optionUniqueId++;
            const div = document.createElement('div'); div.className = 'mcq-option-row';
            div.innerHTML = `<input type="radio" name="mcq-correct" class="mcq-radio" value="opt_${optionUniqueId}" ${isCorrect ? 'checked' : ''}>
                <input type="text" class="mcq-opt-val" data-id="opt_${optionUniqueId}" value="${text}" placeholder="Option ${qbOptsList.children.length + 1} text...">
                <button type="button" class="del-opt-btn">&times;</button>`;
            qbOptsList.appendChild(div);
            div.querySelector('.del-opt-btn').addEventListener('click', () => { div.remove(); Array.from(qbOptsList.querySelectorAll('.mcq-opt-val')).forEach((inp, idx) => inp.placeholder = `Option ${idx + 1} text...`); });
        }
        
        document.getElementById('qb-add-option-btn')?.addEventListener('click', () => addOptionRow());

        function resetQuestionBuilderForm() {
            document.getElementById('qb-question-title').value = ''; qbType.value = ''; qbType.dispatchEvent(new Event('change'));
            if (qbOptsList) qbOptsList.innerHTML = ''; optionUniqueId = 0; currentQuestionEditIndex = null;
            document.getElementById('qb-add-btn').textContent = 'Save Question'; document.getElementById('qb-cancel-edit-btn').classList.add('hidden');
        }

        document.getElementById('qb-cancel-edit-btn')?.addEventListener('click', resetQuestionBuilderForm);

        function renderQuestions(assId) {
            const assessment = getDB('admin_assessments').find(a => a.id === assId), qbList = document.getElementById('qb-question-list');
            if(!qbList) return; qbList.innerHTML = '';
            document.getElementById('qb-empty-state').style.display = (!assessment || !assessment.questions?.length) ? 'block' : 'none';
            
            assessment?.questions?.forEach((q, idx) => {
                const li = document.createElement('li'); li.className = 'qb-list-item';
                li.innerHTML = `<div class="qb-list-header"><span class="qb-list-title"><strong>Q${idx + 1}:</strong> ${q.title} <span class="qb-list-tag">${q.type}</span></span> 
                    <div class="qb-list-actions"><button class="action-link-btn edit-color edit-q-btn" data-index="${idx}">Edit</button><button class="action-link-btn del-color del-q-btn" data-index="${idx}">Del</button></div></div>
                    ${q.type === 'Multiple Choice' ? `<ul class="qb-list-mcq-options">${q.options.map(o => `<li>${o.text} ${o.isCorrect ? '✅' : ''}</li>`).join('')}</ul>` : ''}`;
                qbList.appendChild(li);
            });

            document.querySelectorAll('.edit-q-btn').forEach(btn => btn.addEventListener('click', e => {
                currentQuestionEditIndex = parseInt(e.target.dataset.index); const q = assessment.questions[currentQuestionEditIndex];
                document.getElementById('qb-question-title').value = q.title; qbType.value = q.type; qbType.dispatchEvent(new Event('change'));
                qbOptsList.innerHTML = ''; if (q.type === 'Multiple Choice') q.options.forEach(opt => addOptionRow(opt.text, opt.isCorrect));
                document.getElementById('qb-add-btn').textContent = "Update"; document.getElementById('qb-cancel-edit-btn').classList.remove('hidden');
            }));

            document.querySelectorAll('.del-q-btn').forEach(btn => btn.addEventListener('click', e => {
                if(confirm("Are you sure you want to delete this question?")) {
                    const idx = parseInt(e.target.dataset.index); let assessments = getDB('admin_assessments');
                    assessments.find(a => a.id === assId).questions.splice(idx, 1); saveDB('admin_assessments', assessments);
                    if (currentQuestionEditIndex === idx) resetQuestionBuilderForm();
                    renderQuestions(assId); renderAssessments(); showToast("Deleted.", "success");
                }
            }));
        }
  
        function renderAssessments() {
            if(!tableBody) return; tableBody.innerHTML = '';
            const assessments = getDB('admin_assessments'), courses = getDB('admin_courses');
            if (!assessments.length) return tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px;">No assessments.</td></tr>';
  
            assessments.forEach(ass => {
                const cObj = courses.find(c => c.id === ass.courseId);
                const tr = document.createElement('tr');
                tr.innerHTML = `<td><strong>${ass.name}</strong></td><td>${ass.courseId === 'General' ? 'General' : (cObj ? cObj.name + (ass.branch ? ` - ${ass.branch}` : '') : 'Unknown')}</td>
                    <td>${ass.questions?.length || 0} Questions</td><td><span class="status-pill active">${ass.status}</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="action-link-btn edit-color edit-ass" data-id="${ass.id}">Edit</button>
                        <button class="btn primary manage-qs-btn" data-id="${ass.id}" data-name="${ass.name}" style="padding:4px 8px; font-size:12px;">Manage Qs</button>
                        <button class="action-link-btn del-color del-ass" data-id="${ass.id}">Del</button>
                    </td>`;
                tableBody.appendChild(tr);
            });

            document.querySelectorAll('.edit-ass').forEach(btn => btn.addEventListener('click', e => {
                currentAssEditId = parseInt(e.target.dataset.id); const ass = getDB('admin_assessments').find(a => a.id === currentAssEditId);
                if (modal && ass) {
                    populateAvailableCoursesSelect('assessment-course');
                    document.getElementById('modal-title').textContent = "Edit Assessment"; document.getElementById('assessment-name').value = ass.name;
                    const courseSelect = document.getElementById('assessment-course');
                    // If the assessment was linked to a course that's since been
                    // deleted or made Inactive, fall back to General rather than
                    // silently keeping a dangling reference.
                    courseSelect.value = [...courseSelect.options].some(o => o.value === ass.courseId) ? ass.courseId : 'General';
                    populateAssessmentBranchSelect(courseSelect.value);
                    if (ass.branch) document.getElementById('assessment-branch').value = ass.branch;
                    modal.classList.remove('hidden');
                }
            }));
  
            document.querySelectorAll('.del-ass').forEach(btn => btn.addEventListener('click', e => {
                if(confirm("Are you sure you want to delete this assessment? This action cannot be undone.")) {
                    const id = parseInt(e.target.dataset.id); saveDB('admin_assessments', getDB('admin_assessments').filter(a => a.id !== id));
                    if (currentAssessmentId === id) { currentAssessmentId = null; document.getElementById('qb-container').style.display = 'none'; document.getElementById('qb-prompt').style.display = 'block'; }
                    showToast("Deleted.", "success"); renderAssessments();
                }
            }));

            document.querySelectorAll('.manage-qs-btn').forEach(btn => btn.addEventListener('click', e => {
                currentAssessmentId = parseInt(e.target.dataset.id); resetQuestionBuilderForm();
                document.getElementById('qb-prompt').style.display = 'none'; document.getElementById('qb-container').style.display = 'grid'; 
                document.getElementById('qb-title').textContent = `Adding Questions to: ${e.target.getAttribute('data-name')}`;
                renderQuestions(currentAssessmentId); document.querySelector('.question-builder').scrollIntoView({ behavior: 'smooth' });
            }));
        }

        document.getElementById('qb-add-btn')?.addEventListener('click', () => {
            if (!currentAssessmentId) return showToast("Select assessment first.", "error");
            const title = document.getElementById('qb-question-title').value.trim(), type = qbType.value;
            if (!title || !type) return showToast("Enter title & type.", "error");
            let questionObj = { id: Date.now(), title, type };

            if (type === 'Multiple Choice') {
                const optInputs = document.querySelectorAll('.mcq-opt-val'), selected = document.querySelector('input[name="mcq-correct"]:checked');
                if (optInputs.length < 2) return showToast("Min 2 options.", "error");
                if (!selected) return showToast("Select correct answer.", "error");
                questionObj.options = Array.from(optInputs).map(inp => ({ id: inp.dataset.id, text: inp.value, isCorrect: selected.value === inp.dataset.id }));
            }

            let assessments = getDB('admin_assessments'), assIndex = assessments.findIndex(a => a.id === currentAssessmentId);
            if (assIndex > -1) {
                if (currentQuestionEditIndex !== null) assessments[assIndex].questions[currentQuestionEditIndex] = questionObj;
                else { assessments[assIndex].questions = assessments[assIndex].questions || []; assessments[assIndex].questions.push(questionObj); }
                saveDB('admin_assessments', assessments); resetQuestionBuilderForm(); renderQuestions(currentAssessmentId); renderAssessments(); showToast("Saved.", "success");
            }
        });
  
        document.getElementById('create-assessment')?.addEventListener('click', () => {
            if (getDB('admin_courses').filter(c => c.status === 'Active').length === 0) {
                showToast("No active courses yet — you can still create a General assessment, or add a course first.", "error");
            }
            currentAssEditId = null; document.getElementById('modal-title').textContent = "Create Assessment";
            populateAvailableCoursesSelect('assessment-course'); document.getElementById('assessment-name').value = '';
            document.getElementById('assessment-course').value = 'General';
            populateAssessmentBranchSelect('General');
            modal?.classList.remove('hidden');
        });
  
        ['close-modal', 'cancel-modal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => modal.classList.add('hidden')));
  
        document.getElementById('save-modal')?.addEventListener('click', () => {
            const name = document.getElementById('assessment-name').value.trim(), courseId = document.getElementById('assessment-course').value, bVal = document.getElementById('assessment-branch').value || '';
            if (!name || !courseId) return showToast("Name & Course required.", "error");

            // Belt-and-braces: refuse to save against anything that isn't
            // General or a course id that's genuinely in the Active list right now.
            const isValidCourse = courseId === 'General' || getDB('admin_courses').some(c => c.id === courseId && c.status === 'Active');
            if (!isValidCourse) return showToast("Please select an available course.", "error");
  
            let assessments = getDB('admin_assessments');
            if (currentAssEditId) {
                const idx = assessments.findIndex(a => a.id === currentAssEditId);
                if (idx > -1) assessments[idx] = { ...assessments[idx], name, courseId, branch: bVal };
            } else { assessments.push({ id: Date.now(), name, courseId, branch: bVal, status: "Active", questions: [], registrationDate: Date.now() }); }
            saveDB('admin_assessments', assessments); modal.classList.add('hidden'); renderAssessments(); showToast("Saved.", "success");
        });
        renderAssessments();
    }
  
    // --- PAGE: REPORTS ---
    if (document.body.id === 'page-admin-reports' && typeof Chart !== 'undefined') {
        const reportCourseSelect = document.querySelector('.filter-select');
        
        if (reportCourseSelect) {
            reportCourseSelect.innerHTML = '<option value="">All Courses</option>';
            getDB('admin_courses').forEach(c => reportCourseSelect.add(new Option(c.name, c.id)));
        }

        let completionChart, studentChart, distChart, trendChart;
        function initReportCharts(filteredCourseId = "") {
            let users = getDB('users').filter(u => u.role === 'student');
            let allAttempts = getDB('student_attempts') || [];
            let assessments = getDB('admin_assessments');
            
            if (filteredCourseId) { 
                users = users.filter(u => u.courseId === filteredCourseId); 
                assessments = assessments.filter(a => a.courseId === filteredCourseId); 
            }

            let passed = 0, failed = 0; 
            users.forEach(u => (u.score || 0) >= 50 ? passed++ : failed++);
            const passPercent = users.length ? Math.round((passed / users.length) * 100) : 0, failPercent = users.length ? 100 - passPercent : 0; 
      
            ['rep-pass-rate', 'rep-completion-rate'].forEach(id => { if(document.getElementById(id)) document.getElementById(id).textContent = passPercent + "%"; });
            if (document.getElementById('rep-total-assessments')) document.getElementById('rep-total-assessments').textContent = assessments.length;

            if (completionChart) completionChart.destroy(); if (studentChart) studentChart.destroy();
            if (distChart) distChart.destroy(); if (trendChart) trendChart.destroy();

            const cOpts = { type: 'doughnut', options: { cutout: '70%', plugins: { legend: { display: false } } } };
            if(document.getElementById('completionRateChart')) completionChart = new Chart(document.getElementById('completionRateChart').getContext('2d'), { ...cOpts, data: { labels: ['Passed', 'Failed'], datasets: [{ data: [passPercent, failPercent], backgroundColor: ['#22C55E', '#e2e8f0'], borderWidth: 0 }] } });
            if(document.getElementById('studentCompletionChart')) studentChart = new Chart(document.getElementById('studentCompletionChart').getContext('2d'), { ...cOpts, data: { labels: ['Ready', 'Needs Work'], datasets: [{ data: [passPercent, failPercent], backgroundColor: ['#2563EB', '#e2e8f0'], borderWidth: 0 }] } });

            // Dynamic X-Axis Labels
            const chartLabels = getLast5Months();
            const monthlyAttempts = getMonthlyCount(allAttempts, 'date');
            const monthlyScoreTrend = getMonthlyAvgScore(allAttempts);

            if(document.getElementById('performanceDistChart')) distChart = new Chart(document.getElementById('performanceDistChart').getContext('2d'), { 
                type: 'bar', 
                data: { labels: chartLabels, datasets: [{ label: 'Assessments Taken', data: monthlyAttempts, backgroundColor: '#2563EB', borderRadius: 4 }] }
            });
            if(document.getElementById('topSkillsChart')) trendChart = new Chart(document.getElementById('topSkillsChart').getContext('2d'), { 
                type: 'line', 
                data: { labels: chartLabels, datasets: [{ label: 'Readiness Trend (%)', data: monthlyScoreTrend, borderColor: '#22C55E', backgroundColor: 'rgba(34, 197, 94, 0.15)', fill: true, tension: 0.4 }] },
                options: { scales: { y: { min: 0, max: 100 } } }
            });
        }

        document.querySelector('.filter-actions .btn.primary')?.addEventListener('click', () => { initReportCharts(reportCourseSelect?.value || ""); showToast("Filtered.", "success"); });
        document.querySelector('.filter-actions .btn:not(.primary)')?.addEventListener('click', () => {
            let students = getDB('users').filter(u => u.role === 'student');
            if (reportCourseSelect?.value) students = students.filter(u => u.courseId === reportCourseSelect.value);
            if (!students.length) return showToast("No data to export.", "error");

            let csvString = "data:text/csv;charset=utf-8,Full Name,Email,Branch,Score\n" + students.map(st => `"${st.fullname}","${st.email}","${st.branch || '-'}","${st.score || 0}%"`).join('\n');
            const link = document.createElement("a"); link.href = encodeURI(csvString); link.download = "Report.csv"; link.click(); showToast("Exported CSV.", "success");
        });

        initReportCharts();
    }
});