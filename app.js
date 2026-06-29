/* ============================================================
   EXPENSE TRACKER — PRO EDITION
   Single-file vanilla JS. No frameworks. Fully responsive.
   ============================================================ */

(function () {
    'use strict';

    /* ---------- STATE ---------- */
    const LS_KEYS = {
        users: 'et_users',
        session: 'et_session',
        dark: 'et_dark',
        expenses: (u) => `et_exp_${u}`,
        goals:    (u) => `et_goal_${u}`,
        budget:   (u) => `et_budget_${u}`,
        profile:  (u) => `et_pic_${u}`,
    };

    let currentUser = null;
    let expenses = [];
    let goals    = [];
    let budget   = 100000;

    /* ---------- UTILITIES ---------- */
    const $  = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));
    const fmtMoney = (n) => '₦' + Number(n).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fmtDate  = (d) => new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
    const uid      = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const toast    = (msg, type = 'info') => {
        if (typeof Toastify !== 'undefined') {
            const colors = {
                success: 'linear-gradient(135deg, #10b981, #059669)',
                error:   'linear-gradient(135deg, #ef4444, #dc2626)',
                info:    'linear-gradient(135deg, #4f46e5, #3730a3)',
                warn:    'linear-gradient(135deg, #f59e0b, #d97706)',
            };
            Toastify({
                text: msg,
                duration: 3000,
                gravity: 'top',
                position: 'right',
                close: true,
                style: { background: colors[type] || colors.info, fontSize: '0.9rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
            }).showToast();
        } else {
            alert(msg);
        }
    };

    /* ---------- STORAGE ---------- */
    function loadUsers() {
        try { return JSON.parse(localStorage.getItem(LS_KEYS.users)) || {}; } catch { return {}; }
    }
    function saveUsers(users) { localStorage.setItem(LS_KEYS.users, JSON.stringify(users)); }

    function loadUserData() {
        if (!currentUser) return;
        const u = currentUser.username;
        try { expenses = JSON.parse(localStorage.getItem(LS_KEYS.expenses(u))) || []; } catch { expenses = []; }
        try { goals    = JSON.parse(localStorage.getItem(LS_KEYS.goals(u)))    || []; } catch { goals = []; }
        budget = Number(localStorage.getItem(LS_KEYS.budget(u))) || 100000;
    }
    function saveUserData() {
        if (!currentUser) return;
        const u = currentUser.username;
        localStorage.setItem(LS_KEYS.expenses(u), JSON.stringify(expenses));
        localStorage.setItem(LS_KEYS.goals(u),    JSON.stringify(goals));
        localStorage.setItem(LS_KEYS.budget(u),   budget);
    }

    /* ---------- AUTH ---------- */
    function getSession() {
        try {
            const s = JSON.parse(localStorage.getItem(LS_KEYS.session));
            if (s && s.expires > Date.now()) return s;
        } catch { /* noop */ }
        localStorage.removeItem(LS_KEYS.session);
        return null;
    }
    function setSession(user) {
        localStorage.setItem(LS_KEYS.session, JSON.stringify({ username: user.username, expires: Date.now() + 86400000 }));
    }

    function register() {
        const uEl = document.getElementById('user');
        const pEl = document.getElementById('pass');
        const u = uEl?.value.trim();
        const p = pEl?.value;
        if (!u || u.length < 3) { toast('Username must be at least 3 characters', 'error'); return; }
        if (!p || p.length < 4) { toast('Password must be at least 4 characters', 'error'); return; }

        const users = loadUsers();
        if (users[u]) { toast('Username already taken', 'error'); return; }

        users[u] = { username: u, password: p, createdAt: new Date().toISOString() };
        saveUsers(users);
        toast('Account created! Redirecting…', 'success');

        const btn = document.getElementById('btn');
        if (btn) btn.innerHTML = `<span class="spinner"></span> Creating…`;

        setTimeout(() => { location.href = 'login.html'; }, 1200);
    }

    function login() {
        const uEl = document.getElementById('user');
        const pEl = document.getElementById('pass');
        const u = uEl?.value.trim();
        const p = pEl?.value;
        if (!u || !p) { toast('Please enter username and password', 'warn'); return; }

        const users = loadUsers();
        const user = users[u];
        if (!user || user.password !== p) { toast('Invalid username or password', 'error'); return; }

        currentUser = user;
        setSession(user);
        toast('Welcome back, ' + u + '!', 'success');

        const btn = document.getElementById('btn');
        if (btn) btn.innerHTML = `<span class="spinner"></span> Signing in…`;

        setTimeout(() => { location.href = 'dashboard.html'; }, 1200);
    }

    function logout() {
        localStorage.removeItem(LS_KEYS.session);
        currentUser = null;
        location.href = 'login.html';
    }

    function requireAuth() {
        const s = getSession();
        if (!s) { location.href = 'login.html'; return false; }
        const users = loadUsers();
        currentUser = users[s.username] || null;
        if (!currentUser) { logout(); return false; }
        loadUserData();
        return true;
    }

    /* ---------- PROFILE ---------- */
    function uploadProfilePic(event) {
        const file = event.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) { toast('Please select an image file', 'warn'); return; }
        if (file.size > 2 * 1024 * 1024) { toast('Image must be under 2MB', 'warn'); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            localStorage.setItem(LS_KEYS.profile(currentUser.username), e.target.result);
            const av = document.getElementById('nav-avatar');
            if (av) av.src = e.target.result;
            toast('Profile picture updated', 'success');
        };
        reader.readAsDataURL(file);
    }

    function renderProfile() {
        const nameEl = document.getElementById('nav-username');
        const avEl   = document.getElementById('nav-avatar');
        if (nameEl && currentUser) nameEl.textContent = currentUser.username.charAt(0).toUpperCase() + currentUser.username.slice(1);
        if (avEl && currentUser) {
            const pic = localStorage.getItem(LS_KEYS.profile(currentUser.username));
            avEl.src = pic || 'https://cdn-icons-png.flaticon.com/512/3177/3177440.png';
        }
    }

    /* ---------- EXPENSES ---------- */
    function addExpense() {
        const nEl = document.getElementById('name');
        const aEl = document.getElementById('amount');
        const cEl = document.getElementById('cat');
        const n = nEl?.value.trim();
        const a = Number(aEl?.value);
        const c = cEl?.value;
        if (!n) { toast('Enter an expense name', 'warn'); return; }
        if (!a || a <= 0 || isNaN(a)) { toast('Enter a valid amount', 'warn'); return; }

        expenses.unshift({ id: uid(), n, a, c, date: new Date().toISOString().split('T')[0] });
        saveUserData();
        nEl.value = ''; aEl.value = '';
        renderExpenses();
        toast('Expense added', 'success');
    }

    function delExpense(id) {
        if (!confirm('Delete this expense?')) return;
        expenses = expenses.filter(e => e.id !== id);
        saveUserData(); renderExpenses();
        toast('Expense deleted', 'info');
    }

    function editExpense(id) {
        const e = expenses.find(x => x.id === id);
        const v = prompt('Edit amount (₦):', e.a);
        if (v && !isNaN(v) && Number(v) > 0) {
            e.a = Number(v);
            saveUserData(); renderExpenses();
            toast('Expense updated', 'success');
        }
    }

    function editBudget() {
        const v = prompt('Set monthly budget (₦):', budget);
        if (v && !isNaN(v) && Number(v) >= 0) {
            budget = Number(v);
            saveUserData(); renderExpenses();
            toast('Budget updated', 'success');
        }
    }

    function exportData() {
        const data = { expenses, goals, budget, exportedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `expenses_${currentUser.username}_${new Date().toISOString().split('T')[0]}.json`;
        a.click(); URL.revokeObjectURL(url);
        toast('Data exported', 'success');
    }

    /* ---------- GOALS ---------- */
    function addGoal() {
        const gEl = document.getElementById('goal');
        const tEl = document.getElementById('target');
        const g = gEl?.value.trim();
        const a = Number(tEl?.value);
        if (!g) { toast('Enter a goal name', 'warn'); return; }
        if (!a || a <= 0 || isNaN(a)) { toast('Enter a valid target amount', 'warn'); return; }
        goals.unshift({ id: uid(), g, a, done: 0, createdAt: new Date().toISOString().split('T')[0] });
        saveUserData(); gEl.value = ''; tEl.value = '';
        renderGoals();
        toast('Goal created', 'success');
    }

    function deleteGoal(id) {
        if (!confirm('Delete this goal?')) return;
        goals = goals.filter(g => g.id !== id);
        saveUserData(); renderGoals();
        toast('Goal deleted', 'info');
    }

    function contributeGoal(id) {
        const g = goals.find(x => x.id === id);
        const v = prompt(`Contribute to "${g.g}" (target ₦${g.a.toLocaleString()}):`);
        if (v && !isNaN(v) && Number(v) > 0) {
            g.done = Math.min(g.done + Number(v), g.a);
            saveUserData(); renderGoals();
            toast('Contribution recorded', 'success');
        }
    }

    /* ---------- RENDER ---------- */
    function renderExpenses() {
        const listEl = document.getElementById('list');
        if (!listEl) return;

        const searchVal = ($('#search-expenses')?.value || '').toLowerCase();
        let filtered = expenses;
        if (searchVal) filtered = expenses.filter(e => e.n.toLowerCase().includes(searchVal) || e.c.toLowerCase().includes(searchVal));

        const total = filtered.reduce((s, e) => s + e.a, 0);
        const rem   = budget - total;

        const totalEl = document.getElementById('total');
        if (totalEl) totalEl.textContent = fmtMoney(total);
        const budgetEl = document.getElementById('budget-display');
        if (budgetEl) budgetEl.textContent = fmtMoney(budget);
        const remEl = document.getElementById('remaining');
        if (remEl) {
            remEl.textContent = fmtMoney(rem);
            remEl.className = 'stat-value ' + (rem < 0 ? 'negative' : (rem < budget * 0.2 ? 'warning' : 'positive'));
        }

        if (filtered.length === 0) {
            listEl.innerHTML = `<tr><td colspan="5" class="empty-state">No expenses found. Add your first expense above!</td></tr>`;
        } else {
            listEl.innerHTML = filtered.map(e => `
                <tr class="fade">
                    <td><div class="exp-name">${e.n}</div><div class="exp-date">${fmtDate(e.date)}</div></td>
                    <td><span class="badge badge-${e.c.toLowerCase()}">${e.c}</span></td>
                    <td class="amount">${fmtMoney(e.a)}</td>
                    <td class="exp-date">${fmtDate(e.date)}</td>
                    <td>
                        <button class="btn-icon" onclick="window.ET.editExpense('${e.id}')" title="Edit">✎</button>
                        <button class="btn-icon btn-danger" onclick="window.ET.delExpense('${e.id}')" title="Delete">🗑</button>
                    </td>
                </tr>`).join('');
        }
        updateChart();
    }

    function renderGoals() {
        const el = document.getElementById('glist');
        if (!el) return;
        if (goals.length === 0) {
            el.innerHTML = `<div class="card empty-card fade"><div class="empty-state">No goals yet. Create your first savings goal above!</div></div>`;
            return;
        }
        el.innerHTML = goals.map(g => {
            const pct = Math.min((g.done / g.a) * 100, 100);
            const completed = g.done >= g.a;
            return `
            <div class="card goal-card fade ${completed ? 'completed' : ''}">
                <div class="goal-header">
                    <div class="goal-title">${g.g}</div>
                    <span class="goal-status">${completed ? '✓ Completed' : 'In Progress'}</span>
                </div>
                <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
                <div class="goal-stats">
                    <span>${fmtMoney(g.done)} / ${fmtMoney(g.a)}</span>
                    <span class="goal-pct">${pct.toFixed(1)}%</span>
                </div>
                <div class="goal-actions">
                    <button class="btn-sm btn-primary" onclick="window.ET.contributeGoal('${g.id}')">Contribute</button>
                    <button class="btn-sm btn-danger" onclick="window.ET.deleteGoal('${g.id}')">Delete</button>
                </div>
            </div>`;
        }).join('');
    }

    /* ---------- CHART ---------- */
    function updateChart() {
        const canvas = document.getElementById('expenseChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const cats = {};
        expenses.forEach(e => { cats[e.c] = (cats[e.c] || 0) + e.a; });
        const labels = Object.keys(cats);
        const data   = Object.values(cats);
        const colors = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];
        const total  = data.reduce((a, b) => a + b, 0);

        const w = rect.width, h = rect.height;
        ctx.clearRect(0, 0, w, h);

        if (total === 0) {
            ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#94a3b8';
            ctx.font = '14px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('No expense data yet', w/2, h/2);
            const leg = document.getElementById('chartLegend');
            if (leg) leg.innerHTML = '';
            return;
        }

        const cx = w / 2, cy = h / 2, r = Math.min(cx, cy) - 24;
        let start = -Math.PI / 2;
        data.forEach((val, i) => {
            const angle = (val / total) * 2 * Math.PI;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r, start, start + angle);
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();
            start += angle;
        });

        // Donut hole
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.55, 0, 2 * Math.PI);
        ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--card').trim() || '#ffffff';
        ctx.fill();

        // Center text
        ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text').trim() || '#1e1e1e';
        ctx.font = 'bold 16px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(fmtMoney(total), cx, cy - 6);
        ctx.font = '12px Inter, system-ui, sans-serif';
        ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#94a3b8';
        ctx.fillText('Total Spent', cx, cy + 12);

        // Legend
        const legendEl = document.getElementById('chartLegend');
        if (legendEl) {
            legendEl.innerHTML = labels.map((l, i) => `
                <div class="legend-item">
                    <span class="legend-dot" style="background:${colors[i % colors.length]}"></span>
                    <span class="legend-label">${l}</span>
                    <span class="legend-val">${fmtMoney(data[i])}</span>
                </div>`).join('');
        }
    }

    /* ---------- DARK MODE ---------- */
    function initDarkMode() {
        const dark = localStorage.getItem(LS_KEYS.dark) === '1';
        if (dark) document.body.classList.add('dark');
    }
    function toggleDark() {
        document.body.classList.toggle('dark');
        localStorage.setItem(LS_KEYS.dark, document.body.classList.contains('dark') ? '1' : '0');
        setTimeout(updateChart, 50);
    }

    /* ---------- CHART RESIZE ---------- */
    function handleResize() {
        updateChart();
    }

    /* ---------- INIT ---------- */
    function init() {
        initDarkMode();

        // Auth-guarded pages
        const authPages = ['dashboard.html', 'goals.html'];
        const page = (location.pathname.split('/').pop() || 'dashboard.html').split('?')[0].split('#')[0];
        if (authPages.includes(page)) {
            if (!requireAuth()) return;
            renderProfile();
        }

        // Page-specific init
        if (page === 'dashboard.html' || page === '') {
            renderExpenses();
            const searchEl = document.getElementById('search-expenses');
            if (searchEl) searchEl.addEventListener('input', renderExpenses);
        }
        if (page === 'goals.html') {
            renderGoals();
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'd') { e.preventDefault(); toggleDark(); }
        });

        // Handle resize for chart
        window.addEventListener('resize', handleResize);
    }

    document.addEventListener('DOMContentLoaded', init);

    /* ---------- EXPOSE GLOBALS ---------- */
    window.ET = {
        register, login, logout,
        addExpense, delExpense, editExpense,
        addGoal, deleteGoal, contributeGoal,
        editBudget, exportData,
        uploadProfilePic, toggleDark,
    };
})();
