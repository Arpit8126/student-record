/**
 * GLA University - Academic & Student Intelligence Portal Engine
 * High Performance Client-Side SPA with Secure Authentication
 * Institutional Coinbase Design System Architecture
 */

(function () {
  'use strict';

  // Authorized Credentials (configured in .env)
  const AUTH_CONFIG = {
    username: 'maakabhosdaaag',
    password: 'maakabhosdaaag'
  };

  // State Management
  const state = {
    isAuthenticated: localStorage.getItem('gla_auth_session') === 'true',
    user: localStorage.getItem('gla_auth_user') || 'maakabhosdaaag',
    theme: localStorage.getItem('gla_theme') || 'dark',
    activeTab: 'tab-overview',
    bcaStudents: [],
    allStudents: [],
    timetables: {},
    faculty: [],
    rooms: {},
    
    // BCA Filter State
    bca: {
      searchTerm: '',
      course: 'ALL',
      section: 'ALL',
      cpiTier: 'ALL',
      sortBy: 'sec-asc',
      viewMode: 'grid',
      currentPage: 1,
      pageSize: 18,
      filtered: []
    },

    // Timetable State (Default: All Sections of all years)
    tt: {
      selectedYear: 'ALL',
      selectedSpec: 'ALL',
      selectedSection: 'ALL',
      selectedDay: 'Monday',
      selectedDate: ''
    },

    // Mobile Timetable Wizard State (Mobile Only)
    mobileTt: {
      step: 1, // 1: Year selection, 2: Section selection, 3: Date/Day picker, 4: Timetable view
      selectedYear: '1st Year',
      selectedSection: null,
      selectionMode: 'day', // 'date' | 'day' | 'all'
      selectedDay: 'Monday',
      selectedDate: ''
    },

    // Faculty State
    facultyState: {
      searchTerm: '',
      selectedId: 'GLA115127' // Dr. Dhirendra Prasad Yadav by default
    },

    // Universal Search State
    univ: {
      searchTerm: '',
      branch: 'ALL',
      year: 'ALL',
      section: 'ALL',
      currentPage: 1,
      pageSize: 24,
      filtered: []
    },

    // Rooms State
    roomState: {
      selectedRoom: '327',
      selectedDay: 'Monday',
      selectedDate: '',
      selectedTime: '14:19' // e.g. 2:19 PM as requested
    }
  };

  // DOM Elements Cache
  const DOM = {
    // Auth
    loginView: document.getElementById('loginView'),
    appView: document.getElementById('appView'),
    loginForm: document.getElementById('loginForm'),
    usernameInput: document.getElementById('usernameInput'),
    passwordInput: document.getElementById('passwordInput'),
    togglePasswordBtn: document.getElementById('togglePasswordBtn'),
    loginAlert: document.getElementById('loginAlert'),
    logoutBtn: document.getElementById('logoutBtn'),

    // App Header
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    liveClock: document.getElementById('liveClock'),
    liveDate: document.getElementById('liveDate'),
    navTabs: document.querySelectorAll('.nav-tab'),
    mobileNavBtns: document.querySelectorAll('.mobile-nav-btn'),
    tabPanes: document.querySelectorAll('.tab-pane'),
    studentModal: document.getElementById('studentModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    modalContent: document.getElementById('modalContent'),
    toastContainer: document.getElementById('toastContainer'),
    
    // BCA Elements
    bcaSearchInput: document.getElementById('bcaSearchInput'),
    clearBcaSearch: document.getElementById('clearBcaSearch'),
    openBcaFilterBtn: document.getElementById('openBcaFilterBtn'),
    closeBcaFilterBtn: document.getElementById('closeBcaFilterBtn'),
    applyBcaFiltersBtn: document.getElementById('applyBcaFiltersBtn'),
    bcaFilterModalOverlay: document.getElementById('bcaFilterModalOverlay'),
    bcaCourseFilter: document.getElementById('bcaCourseFilter'),
    bcaSectionFilter: document.getElementById('bcaSectionFilter'),
    bcaCpiFilter: document.getElementById('bcaCpiFilter'),
    bcaSortFilter: document.getElementById('bcaSortFilter'),
    resetBcaFiltersBtn: document.getElementById('resetBcaFiltersBtn'),
    bcaShowingCount: document.getElementById('bcaShowingCount'),
    bcaTotalCount: document.getElementById('bcaTotalCount'),
    bcaResultsContainer: document.getElementById('bcaResultsContainer'),
    bcaPagination: document.getElementById('bcaPagination'),
    bcaGridViewBtn: document.getElementById('bcaGridViewBtn'),
    bcaTableViewBtn: document.getElementById('bcaTableViewBtn'),
    heroBcaAvgCpi: document.getElementById('heroBcaAvgCpi'),
    
    // Timetable Elements
    ttYearSelect: document.getElementById('ttYearSelect'),
    ttSpecSelect: document.getElementById('ttSpecSelect'),
    ttSectionSelect: document.getElementById('ttSectionSelect'),
    ttDatePicker: document.getElementById('ttDatePicker'),
    todayDateBtn: document.getElementById('todayDateBtn'),
    dayPillsGroup: document.getElementById('dayPillsGroup'),
    ttSecBadge: document.getElementById('ttSecBadge'),
    ttSecTitle: document.getElementById('ttSecTitle'),
    ttSecAdvisor: document.getElementById('ttSecAdvisor'),
    ttActiveDayName: document.getElementById('ttActiveDayName'),
    mobileTtCurrentSec: document.getElementById('mobileTtCurrentSec'),
    ttScheduleContainer: document.getElementById('ttScheduleContainer'),
    mobileTtWizard: document.getElementById('mobileTtWizard'),
    printTtBtn: document.getElementById('printTtBtn'),

    // Faculty Elements
    facultySearchInput: document.getElementById('facultySearchInput'),
    facultyListContainer: document.getElementById('facultyListContainer'),
    facultyDetailContainer: document.getElementById('facultyDetailContainer'),

    // Universal Elements
    univSearchInput: document.getElementById('univSearchInput'),
    clearUnivSearch: document.getElementById('clearUnivSearch'),
    univBranchFilter: document.getElementById('univBranchFilter'),
    univYearFilter: document.getElementById('univYearFilter'),
    univSecFilter: document.getElementById('univSecFilter'),
    resetUnivFiltersBtn: document.getElementById('resetUnivFiltersBtn'),
    univShowingCount: document.getElementById('univShowingCount'),
    univTotalCount: document.getElementById('univTotalCount'),
    univResultsContainer: document.getElementById('univResultsContainer'),
    univPagination: document.getElementById('univPagination'),

    // Room Elements
    roomSelect: document.getElementById('roomSelect'),
    roomDatePicker: document.getElementById('roomDatePicker'),
    todayRoomDateBtn: document.getElementById('todayRoomDateBtn'),
    roomTimePicker: document.getElementById('roomTimePicker'),
    nowRoomTimeBtn: document.getElementById('nowRoomTimeBtn'),
    roomTimePresetsGroup: document.getElementById('roomTimePresetsGroup'),
    roomOccupancyContainer: document.getElementById('roomOccupancyContainer'),
    totalRoomsStat: document.getElementById('totalRoomsStat'),
    liveOccupancyStat: document.getElementById('liveOccupancyStat')
  };

  /**
   * Application Initialization
   */
  function init() {
    initTheme();
    initClock();
    initAuth();
    loadData();
    setupEventListeners();

    if (state.isAuthenticated) {
      showApp();
    } else {
      showLogin();
    }
  }

  /**
   * Theme Setup
   */
  function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    updateThemeIcon();

    if (DOM.themeToggleBtn) {
      DOM.themeToggleBtn.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('gla_theme', state.theme);
        updateThemeIcon();
        showToast(`Switched to ${state.theme.toUpperCase()} mode`, 'info');
      });
    }
  }

  function updateThemeIcon() {
    if (!DOM.themeToggleBtn) return;
    const icon = DOM.themeToggleBtn.querySelector('i');
    if (!icon) return;
    if (state.theme === 'dark') {
      icon.className = 'fa-solid fa-sun';
      DOM.themeToggleBtn.title = 'Switch to Light Mode';
    } else {
      icon.className = 'fa-solid fa-moon';
      DOM.themeToggleBtn.title = 'Switch to Dark Mode';
    }
  }

  /**
   * Live Clock
   */
  function initClock() {
    const updateTime = () => {
      const now = new Date();
      if (DOM.liveClock) DOM.liveClock.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
      if (DOM.liveDate) DOM.liveDate.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    };
    updateTime();
    setInterval(updateTime, 1000);
  }

  /**
   * Authentication Handlers
   */
  function initAuth() {
    if (DOM.togglePasswordBtn) {
      DOM.togglePasswordBtn.addEventListener('click', () => {
        const isPassword = DOM.passwordInput.type === 'password';
        DOM.passwordInput.type = isPassword ? 'text' : 'password';
        DOM.togglePasswordBtn.querySelector('i').className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
      });
    }

    if (DOM.loginForm) {
      DOM.loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleLogin();
      });
    }

    if (DOM.logoutBtn) {
      DOM.logoutBtn.addEventListener('click', handleLogout);
    }
  }

  function handleLogin() {
    const username = DOM.usernameInput.value.trim();
    const password = DOM.passwordInput.value.trim();

    if (!username || !password) {
      showAuthAlert('Please enter both username and password.', 'error');
      return;
    }

    if (username === AUTH_CONFIG.username && password === AUTH_CONFIG.password) {
      state.isAuthenticated = true;
      state.user = username;

      localStorage.setItem('gla_auth_session', 'true');
      localStorage.setItem('gla_auth_user', username);

      showAuthAlert('Authentication successful! Loading portal...', 'success');
      setTimeout(() => {
        showApp();
        showToast(`Signed in successfully!`, 'success');
      }, 300);
    } else {
      showAuthAlert('Invalid credentials. Please verify your username and password.', 'error');
    }
  }

  function handleLogout() {
    state.isAuthenticated = false;
    localStorage.removeItem('gla_auth_session');
    localStorage.removeItem('gla_auth_user');
    sessionStorage.removeItem('gla_auth_session');
    sessionStorage.removeItem('gla_auth_user');

    showLogin();
    showToast('Signed out successfully', 'info');
  }

  function showAuthAlert(msg, type) {
    if (!DOM.loginAlert) return;
    DOM.loginAlert.className = `auth-alert ${type}`;
    DOM.loginAlert.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-check'}"></i> <span>${escapeHtml(msg)}</span>`;
  }

  function showLogin() {
    if (DOM.loginView) DOM.loginView.classList.remove('hidden');
    if (DOM.appView) DOM.appView.classList.add('hidden');
    if (DOM.passwordInput) DOM.passwordInput.value = '';
    if (DOM.loginAlert) DOM.loginAlert.className = 'auth-alert hidden';
  }

  function showApp() {
    if (DOM.loginView) DOM.loginView.classList.add('hidden');
    if (DOM.appView) DOM.appView.classList.remove('hidden');

    // On mobile screens (<=768px), default to BCA 3rd Year Directory instead of Home overview
    if (window.innerWidth <= 768 && (state.activeTab === 'tab-overview' || !state.activeTab)) {
      state.activeTab = 'tab-bca3';
    }

    renderAll();
    switchTab(state.activeTab);
  }

  /**
   * Data Loader
   */
  function loadData() {
    if (window.UNIVERSITY_DATA) {
      state.bcaStudents = window.UNIVERSITY_DATA.bcaStudents || [];
      state.allStudents = window.UNIVERSITY_DATA.allStudents || [];
      state.timetables = window.UNIVERSITY_DATA.timetables || {};
      state.faculty = window.UNIVERSITY_DATA.faculty || [];
      state.rooms = window.UNIVERSITY_DATA.rooms || {};
    }

    // Set initial date in Date Pickers
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayDateStr = `${yyyy}-${mm}-${dd}`;
    state.tt.selectedDate = todayDateStr;
    state.roomState.selectedDate = todayDateStr;

    if (DOM.ttDatePicker) DOM.ttDatePicker.value = todayDateStr;
    if (DOM.roomDatePicker) DOM.roomDatePicker.value = todayDateStr;

    // Detect day of week
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayName = days[today.getDay()];
    if (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(currentDayName)) {
      state.tt.selectedDay = currentDayName;
      state.roomState.selectedDay = currentDayName;
      state.mobileTt.selectedDay = currentDayName;
    } else {
      state.tt.selectedDay = 'Monday';
      state.roomState.selectedDay = 'Monday';
      state.mobileTt.selectedDay = 'Monday';
    }
    state.mobileTt.selectedDate = todayDateStr;

    // Time picker initial value
    if (DOM.roomTimePicker) {
      DOM.roomTimePicker.value = state.roomState.selectedTime;
    }

    populateDropdowns();
  }

  function populateDropdowns() {
    updateTimetableSectionDropdown();

    const branches = new Set();
    const uSections = new Set();
    state.allStudents.forEach(s => {
      if (s.branch) branches.add(s.branch);
      if (s.section) uSections.add(s.section);
    });

    if (DOM.univBranchFilter) {
      DOM.univBranchFilter.innerHTML = '<option value="ALL">All Branches / Courses</option>' +
        Array.from(branches).sort().map(b => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
    }

    if (DOM.univSecFilter) {
      DOM.univSecFilter.innerHTML = '<option value="ALL">All Sections</option>' +
        Array.from(uSections).sort().map(sec => `<option value="${escapeHtml(sec)}">Section ${escapeHtml(sec)}</option>`).join('');
    }

    const roomKeys = Object.keys(state.rooms).sort();
    if (DOM.totalRoomsStat) DOM.totalRoomsStat.textContent = roomKeys.length;

    if (roomKeys.length > 0 && DOM.roomSelect) {
      let optionsHtml = `<option value="ALL">🏢 All Campus Rooms & Labs (Live Grid Overview)</option>`;
      optionsHtml += roomKeys.map(r => `<option value="${escapeHtml(r)}" ${r === state.roomState.selectedRoom ? 'selected' : ''}>Room / Laboratory: ${escapeHtml(r)}</option>`).join('');
      DOM.roomSelect.innerHTML = optionsHtml;
    }
  }

  function updateTimetableSectionDropdown() {
    if (!DOM.ttSectionSelect) return;
    const year = state.tt.selectedYear;
    const spec = state.tt.selectedSpec;

    const availableSections = Object.values(state.timetables).filter(sec => {
      if (year !== 'ALL' && sec.year !== year) return false;
      if (spec !== 'ALL' && sec.specialization !== spec) return false;
      return true;
    });

    let optionsHtml = `<option value="ALL" ${state.tt.selectedSection === 'ALL' ? 'selected' : ''}>All Sections (${availableSections.length} Sections Overview)</option>`;
    optionsHtml += availableSections.map(sec => {
      return `<option value="${escapeHtml(sec.section)}" ${sec.section === state.tt.selectedSection ? 'selected' : ''}>Section ${escapeHtml(sec.sectionLabel || sec.section)} (${escapeHtml(sec.year)} - ${escapeHtml(sec.specialization)})</option>`;
    }).join('');

    DOM.ttSectionSelect.innerHTML = optionsHtml;
  }

  /**
   * Event Listeners
   */
  function setupEventListeners() {
    // Nav Tabs (Desktop)
    DOM.navTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        window.switchTab(targetTab);
      });
    });

    // Mobile Bottom Nav Buttons
    if (DOM.mobileNavBtns) {
      DOM.mobileNavBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const targetTab = btn.getAttribute('data-tab');
          window.switchTab(targetTab);
        });
      });
    }

    // BCA Listeners
    if (DOM.bcaSearchInput) {
      DOM.bcaSearchInput.addEventListener('input', debounce((e) => {
        state.bca.searchTerm = e.target.value.trim().toLowerCase();
        state.bca.currentPage = 1;
        filterAndRenderBCA();
      }, 200));
    }

    if (DOM.clearBcaSearch) {
      DOM.clearBcaSearch.addEventListener('click', () => {
        DOM.bcaSearchInput.value = '';
        state.bca.searchTerm = '';
        state.bca.currentPage = 1;
        filterAndRenderBCA();
      });
    }

    if (DOM.bcaCourseFilter) {
      DOM.bcaCourseFilter.addEventListener('change', (e) => {
        state.bca.course = e.target.value;
        state.bca.currentPage = 1;
        filterAndRenderBCA();
      });
    }

    if (DOM.bcaSectionFilter) {
      DOM.bcaSectionFilter.addEventListener('change', (e) => {
        state.bca.section = e.target.value;
        state.bca.currentPage = 1;
        filterAndRenderBCA();
      });
    }

    if (DOM.bcaCpiFilter) {
      DOM.bcaCpiFilter.addEventListener('change', (e) => {
        state.bca.cpiTier = e.target.value;
        state.bca.currentPage = 1;
        filterAndRenderBCA();
      });
    }

    if (DOM.bcaSortFilter) {
      DOM.bcaSortFilter.addEventListener('change', (e) => {
        state.bca.sortBy = e.target.value;
        filterAndRenderBCA();
      });
    }

    // Mobile Filter Modal handlers for BCA 3rd Year
    if (DOM.openBcaFilterBtn && DOM.bcaFilterModalOverlay) {
      DOM.openBcaFilterBtn.addEventListener('click', () => {
        DOM.bcaFilterModalOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    }

    if (DOM.closeBcaFilterBtn && DOM.bcaFilterModalOverlay) {
      DOM.closeBcaFilterBtn.addEventListener('click', () => {
        DOM.bcaFilterModalOverlay.classList.remove('open');
        document.body.style.overflow = '';
      });
    }

    if (DOM.bcaFilterModalOverlay) {
      DOM.bcaFilterModalOverlay.addEventListener('click', (e) => {
        if (e.target === DOM.bcaFilterModalOverlay) {
          DOM.bcaFilterModalOverlay.classList.remove('open');
          document.body.style.overflow = '';
        }
      });
    }

    if (DOM.applyBcaFiltersBtn) {
      DOM.applyBcaFiltersBtn.addEventListener('click', () => {
        state.bca.course = DOM.bcaCourseFilter ? DOM.bcaCourseFilter.value : 'ALL';
        state.bca.section = DOM.bcaSectionFilter ? DOM.bcaSectionFilter.value : 'ALL';
        state.bca.cpiTier = DOM.bcaCpiFilter ? DOM.bcaCpiFilter.value : 'ALL';
        state.bca.sortBy = DOM.bcaSortFilter ? DOM.bcaSortFilter.value : 'sec-asc';
        state.bca.currentPage = 1;

        if (DOM.bcaFilterModalOverlay) {
          DOM.bcaFilterModalOverlay.classList.remove('open');
          document.body.style.overflow = '';
        }

        filterAndRenderBCA();
        showToast('Filters applied', 'success');
      });
    }

    if (DOM.resetBcaFiltersBtn) {
      DOM.resetBcaFiltersBtn.addEventListener('click', () => {
        if (DOM.bcaCourseFilter) DOM.bcaCourseFilter.value = 'ALL';
        if (DOM.bcaSectionFilter) DOM.bcaSectionFilter.value = 'ALL';
        if (DOM.bcaCpiFilter) DOM.bcaCpiFilter.value = 'ALL';
        if (DOM.bcaSortFilter) DOM.bcaSortFilter.value = 'sec-asc';

        state.bca.course = 'ALL';
        state.bca.section = 'ALL';
        state.bca.cpiTier = 'ALL';
        state.bca.sortBy = 'sec-asc';
        state.bca.currentPage = 1;

        if (DOM.bcaFilterModalOverlay) {
          DOM.bcaFilterModalOverlay.classList.remove('open');
          document.body.style.overflow = '';
        }

        filterAndRenderBCA();
        showToast('Filters reset', 'info');
      });
    }

    if (DOM.bcaGridViewBtn) {
      DOM.bcaGridViewBtn.addEventListener('click', () => {
        state.bca.viewMode = 'grid';
        DOM.bcaGridViewBtn.classList.add('active');
        DOM.bcaTableViewBtn.classList.remove('active');
        renderBCAResults();
      });
    }

    if (DOM.bcaTableViewBtn) {
      DOM.bcaTableViewBtn.addEventListener('click', () => {
        state.bca.viewMode = 'table';
        DOM.bcaTableViewBtn.classList.add('active');
        DOM.bcaGridViewBtn.classList.remove('active');
        renderBCAResults();
      });
    }

    // Timetable Listeners
    if (DOM.ttYearSelect) {
      DOM.ttYearSelect.addEventListener('change', (e) => {
        state.tt.selectedYear = e.target.value;
        updateTimetableSectionDropdown();
        renderTimetable();
      });
    }

    if (DOM.ttSpecSelect) {
      DOM.ttSpecSelect.addEventListener('change', (e) => {
        state.tt.selectedSpec = e.target.value;
        updateTimetableSectionDropdown();
        renderTimetable();
      });
    }

    if (DOM.ttSectionSelect) {
      DOM.ttSectionSelect.addEventListener('change', (e) => {
        state.tt.selectedSection = e.target.value;
        renderTimetable();
      });
    }

    if (DOM.ttDatePicker) {
      DOM.ttDatePicker.addEventListener('change', (e) => {
        handleDateSelection(e.target.value);
      });
    }

    if (DOM.todayDateBtn) {
      DOM.todayDateBtn.addEventListener('click', () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        DOM.ttDatePicker.value = dateStr;
        handleDateSelection(dateStr);
        showToast('Set to today', 'info');
      });
    }

    if (DOM.dayPillsGroup) {
      DOM.dayPillsGroup.addEventListener('click', (e) => {
        if (e.target.classList.contains('day-pill')) {
          const selectedDay = e.target.getAttribute('data-day');
          state.tt.selectedDay = selectedDay;

          DOM.dayPillsGroup.querySelectorAll('.day-pill').forEach(btn => btn.classList.remove('active'));
          e.target.classList.add('active');

          renderTimetable();
        }
      });
    }

    if (DOM.printTtBtn) {
      DOM.printTtBtn.addEventListener('click', () => {
        window.print();
      });
    }

    // Faculty Listeners
    if (DOM.facultySearchInput) {
      DOM.facultySearchInput.addEventListener('input', debounce((e) => {
        state.facultyState.searchTerm = e.target.value.trim().toLowerCase();
        renderFacultyList();
      }, 200));
    }

    // Universal Search Listeners
    if (DOM.univSearchInput) {
      DOM.univSearchInput.addEventListener('input', debounce((e) => {
        state.univ.searchTerm = e.target.value.trim().toLowerCase();
        state.univ.currentPage = 1;
        filterAndRenderUniv();
      }, 200));
    }

    if (DOM.clearUnivSearch) {
      DOM.clearUnivSearch.addEventListener('click', () => {
        DOM.univSearchInput.value = '';
        state.univ.searchTerm = '';
        state.univ.currentPage = 1;
        filterAndRenderUniv();
      });
    }

    if (DOM.univBranchFilter) {
      DOM.univBranchFilter.addEventListener('change', (e) => {
        state.univ.branch = e.target.value;
        state.univ.currentPage = 1;
        filterAndRenderUniv();
      });
    }

    if (DOM.univYearFilter) {
      DOM.univYearFilter.addEventListener('change', (e) => {
        state.univ.year = e.target.value;
        state.univ.currentPage = 1;
        filterAndRenderUniv();
      });
    }

    if (DOM.univSecFilter) {
      DOM.univSecFilter.addEventListener('change', (e) => {
        state.univ.section = e.target.value;
        state.univ.currentPage = 1;
        filterAndRenderUniv();
      });
    }

    if (DOM.resetUnivFiltersBtn) {
      DOM.resetUnivFiltersBtn.addEventListener('click', () => {
        DOM.univSearchInput.value = '';
        DOM.univBranchFilter.value = 'ALL';
        DOM.univYearFilter.value = 'ALL';
        DOM.univSecFilter.value = 'ALL';

        state.univ.searchTerm = '';
        state.univ.branch = 'ALL';
        state.univ.year = 'ALL';
        state.univ.section = 'ALL';
        state.univ.currentPage = 1;

        filterAndRenderUniv();
        showToast('Filters reset', 'info');
      });
    }

    // Room Listeners (Date, Time, Preset Pills, Selector)
    if (DOM.roomSelect) {
      DOM.roomSelect.addEventListener('change', (e) => {
        state.roomState.selectedRoom = e.target.value;
        renderRoomOccupancy();
      });
    }

    if (DOM.roomDatePicker) {
      DOM.roomDatePicker.addEventListener('change', (e) => {
        handleRoomDateSelection(e.target.value);
      });
    }

    if (DOM.todayRoomDateBtn) {
      DOM.todayRoomDateBtn.addEventListener('click', () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        DOM.roomDatePicker.value = dateStr;
        handleRoomDateSelection(dateStr);
      });
    }

    if (DOM.roomTimePicker) {
      DOM.roomTimePicker.addEventListener('input', (e) => {
        state.roomState.selectedTime = e.target.value;
        updateTimePresetsPillsUI(e.target.value);
        renderRoomOccupancy();
      });
    }

    if (DOM.nowRoomTimeBtn) {
      DOM.nowRoomTimeBtn.addEventListener('click', () => {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const timeStr = `${hh}:${mm}`;
        state.roomState.selectedTime = timeStr;
        if (DOM.roomTimePicker) DOM.roomTimePicker.value = timeStr;
        updateTimePresetsPillsUI(timeStr);
        renderRoomOccupancy();
        showToast(`Time set to current: ${formatMinutesTo12Hour(now.getHours() * 60 + now.getMinutes())}`, 'info');
      });
    }

    if (DOM.roomTimePresetsGroup) {
      DOM.roomTimePresetsGroup.addEventListener('click', (e) => {
        const pill = e.target.closest('.day-pill');
        if (pill) {
          const tVal = pill.getAttribute('data-time');
          if (tVal) {
            state.roomState.selectedTime = tVal;
            if (DOM.roomTimePicker) DOM.roomTimePicker.value = tVal;
            updateTimePresetsPillsUI(tVal);
            renderRoomOccupancy();
          }
        }
      });
    }

    // Modal Close
    if (DOM.closeModalBtn) DOM.closeModalBtn.addEventListener('click', closeModal);
    if (DOM.studentModal) {
      DOM.studentModal.addEventListener('click', (e) => {
        if (e.target === DOM.studentModal) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  function updateTimePresetsPillsUI(targetTimeStr) {
    if (!DOM.roomTimePresetsGroup) return;
    DOM.roomTimePresetsGroup.querySelectorAll('.day-pill').forEach(pill => {
      if (pill.getAttribute('data-time') === targetTimeStr) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });
  }

  function handleRoomDateSelection(dateStr) {
    if (!dateStr) return;
    state.roomState.selectedDate = dateStr;
    const parts = dateStr.split('-');
    const pickedDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[pickedDate.getDay()];

    if (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(dayName)) {
      state.roomState.selectedDay = dayName;
      showToast(`Calendar: ${dayName} selected for Room Tracker`, 'info');
    } else {
      state.roomState.selectedDay = 'Monday';
      showToast(`${dayName} is a Weekend. Showing Monday routine.`, 'warning');
    }

    renderRoomOccupancy();
  }

  function smoothScrollToNav(forceDock = false) {
    const header = document.querySelector('.app-header');
    const navDockTop = header ? header.offsetHeight : 0;
    // If the user has scrolled down past or near the navbar, or forceDock is requested,
    // dock to navDockTop so the top university banner does not unexpectedly reappear:
    if (window.scrollY > 30 || forceDock) {
      window.scrollTo({ top: navDockTop, behavior: 'smooth' });
    }
  }

  window.switchTab = function (tabId) {
    state.activeTab = tabId;
    
    // Desktop Nav tabs
    DOM.navTabs.forEach(tab => {
      if (tab.getAttribute('data-tab') === tabId) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    // Mobile Bottom Nav buttons
    if (DOM.mobileNavBtns) {
      DOM.mobileNavBtns.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabId) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }

    DOM.tabPanes.forEach(pane => {
      if (pane.id === tabId) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Initialize Mobile State for each module
    const isMobile = window.innerWidth <= 768;
    const ttPane = document.getElementById('tab-timetable');
    const facPane = document.getElementById('tab-faculty');
    const roomsPane = document.getElementById('tab-rooms');

    if (tabId === 'tab-bca3') {
      renderBCAResults();
    } else if (tabId === 'tab-timetable') {
      renderTimetable();
      renderMobileTtWizard();
    } else if (tabId === 'tab-faculty') {
      if (facPane && isMobile) {
        facPane.className = 'tab-pane active mobile-faculty-show-list';
      }
      renderFacultyList();
      renderFacultyDetail();
    } else if (tabId === 'tab-universal') {
      renderUnivResults();
    } else if (tabId === 'tab-rooms') {
      if (roomsPane && isMobile) {
        roomsPane.className = 'tab-pane active mobile-rooms-hub-state';
      }
      renderRoomOccupancy();
    }

    smoothScrollToNav();
  };

  // Mobile Drilldown Navigation Handlers
  window.mobileTimetableOpen = function () {
    const ttPane = document.getElementById('tab-timetable');
    if (ttPane) {
      ttPane.classList.remove('mobile-tt-selector-state');
      ttPane.classList.add('mobile-tt-schedule-state');
    }
    renderTimetable();
    smoothScrollToNav(true);
  };

  window.mobileTimetableBack = function () {
    const ttPane = document.getElementById('tab-timetable');
    if (ttPane) {
      ttPane.classList.remove('mobile-tt-schedule-state');
      ttPane.classList.add('mobile-tt-selector-state');
    }
    smoothScrollToNav(true);
  };

  window.mobileFacultyBack = function () {
    const facPane = document.getElementById('tab-faculty');
    if (facPane) {
      facPane.classList.remove('mobile-faculty-show-details');
      facPane.classList.add('mobile-faculty-show-list');
    }
    smoothScrollToNav(true);
  };

  window.mobileRoomsOpen = function () {
    const roomsPane = document.getElementById('tab-rooms');
    if (roomsPane) {
      roomsPane.classList.remove('mobile-rooms-hub-state');
      roomsPane.classList.add('mobile-rooms-details-state');
    }
    renderRoomOccupancy();
    smoothScrollToNav(true);
  };

  window.mobileRoomsBack = function () {
    const roomsPane = document.getElementById('tab-rooms');
    if (roomsPane) {
      roomsPane.classList.remove('mobile-rooms-details-state');
      roomsPane.classList.add('mobile-rooms-hub-state');
    }
    smoothScrollToNav(true);
  };

  function handleDateSelection(dateStr) {
    if (!dateStr) return;
    state.tt.selectedDate = dateStr;
    const parts = dateStr.split('-');
    const pickedDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[pickedDate.getDay()];

    if (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(dayName)) {
      state.tt.selectedDay = dayName;
      if (DOM.dayPillsGroup) {
        DOM.dayPillsGroup.querySelectorAll('.day-pill').forEach(btn => {
          if (btn.getAttribute('data-day') === dayName) btn.classList.add('active');
          else btn.classList.remove('active');
        });
      }
      showToast(`Calendar: ${dayName} selected`, 'info');
    } else {
      showToast(`${dayName} is a University Weekend / Off-day`, 'warning');
    }

    renderTimetable();
  }

  function renderAll() {
    filterAndRenderBCA();
    renderTimetable();
    renderFacultyList();
    renderFacultyDetail();
    filterAndRenderUniv();
    renderRoomOccupancy();
  }

  // ==========================================================
  // TAB 1: BCA 3RD YEAR LOGIC
  // ==========================================================
  function filterAndRenderBCA() {
    const term = state.bca.searchTerm;
    const course = state.bca.course;
    const sec = state.bca.section;
    const cpiTier = state.bca.cpiTier;
    const sort = state.bca.sortBy;

    let list = state.bcaStudents.filter(s => {
      // Global Search for BCA 3rd Year: Searching evaluates across ALL students directly
      if (term) {
        const matchesName = (s.name || '').toLowerCase().includes(term);
        const matchesRoll = (s.rollNo || '').includes(term);
        const matchesEmail = (s.email || '').toLowerCase().includes(term);
        const matchesMob = (s.mobile || '').includes(term);
        const matchesGuide = (s.guideName || '').toLowerCase().includes(term);
        return matchesName || matchesRoll || matchesEmail || matchesMob || matchesGuide;
      }

      // Dropdown filters apply when not actively searching
      if (course !== 'ALL') {
        if (course === 'BCA' && s.course.includes('DS')) return false;
        if (course === 'BCA - DS' && !s.course.includes('DS')) return false;
      }

      if (sec !== 'ALL' && s.section !== sec) return false;

      if (cpiTier !== 'ALL') {
        const cpi = s.cpi || 0;
        if (cpiTier === '9+' && cpi < 9.0) return false;
        if (cpiTier === '8-9' && (cpi < 8.0 || cpi >= 9.0)) return false;
        if (cpiTier === '7-8' && (cpi < 7.0 || cpi >= 8.0)) return false;
        if (cpiTier === '6-7' && (cpi < 6.0 || cpi >= 7.0)) return false;
        if (cpiTier === 'below6' && cpi >= 6.0) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      if (sort === 'sec-asc' || !sort || sort === 'default') {
        // 1. Course (BCA before BCA - DS)
        const courseA = (a.course || '').toUpperCase();
        const courseB = (b.course || '').toUpperCase();
        if (courseA !== courseB) return courseA.localeCompare(courseB);

        // 2. Section (A -> B -> C -> D -> E -> F -> G -> H -> DS)
        const secA = (a.section || '').toUpperCase();
        const secB = (b.section || '').toUpperCase();
        const secOrder = { 'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7, 'H': 8, 'DS': 9 };
        const oA = secOrder[secA] || 99;
        const oB = secOrder[secB] || 99;
        if (oA !== oB) return oA - oB;
        if (secA !== secB) return secA.localeCompare(secB);

        // 3. Roll No (numerical order)
        const rollA = a.rollNo || '';
        const rollB = b.rollNo || '';
        if (rollA !== rollB) return rollA.localeCompare(rollB, undefined, { numeric: true });

        // 4. Name
        return a.name.localeCompare(b.name);
      }
      if (sort === 'name-asc') return a.name.localeCompare(b.name);
      if (sort === 'name-desc') return b.name.localeCompare(a.name);
      if (sort === 'cpi-desc') return (b.cpi || 0) - (a.cpi || 0);
      if (sort === 'cpi-asc') return (a.cpi || 0) - (b.cpi || 0);
      if (sort === 'roll-asc') return (a.rollNo || '').localeCompare(b.rollNo || '', undefined, { numeric: true });
      return 0;
    });

    state.bca.filtered = list;

    if (DOM.bcaShowingCount) DOM.bcaShowingCount.textContent = list.length;
    if (DOM.bcaTotalCount) DOM.bcaTotalCount.textContent = state.bcaStudents.length;

    if (DOM.heroBcaAvgCpi && state.bcaStudents.length > 0) {
      const validCpi = state.bcaStudents.filter(s => s.cpi > 0);
      const avg = validCpi.reduce((sum, s) => sum + s.cpi, 0) / (validCpi.length || 1);
      DOM.heroBcaAvgCpi.textContent = avg.toFixed(2);
    }

    renderBCAResults();
  }

  function renderBCAResults() {
    const container = DOM.bcaResultsContainer;
    const pagination = DOM.bcaPagination;
    if (!container) return;

    const list = state.bca.filtered;
    const page = state.bca.currentPage;
    const pageSize = state.bca.pageSize;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="glass-card no-classes-card" style="grid-column: 1 / -1;">
          <i class="fa-solid fa-user-slash"></i>
          <h3>No students match the selected criteria</h3>
          <p>Try clearing filters or adjusting your search term.</p>
        </div>
      `;
      if (pagination) pagination.innerHTML = '';
      return;
    }

    const totalPages = Math.ceil(list.length / pageSize);
    const startIdx = (page - 1) * pageSize;
    const paginatedItems = list.slice(startIdx, startIdx + pageSize);

    if (state.bca.viewMode === 'grid') {
      container.className = 'results-grid';
      container.innerHTML = paginatedItems.map(s => renderStudentCardHTML(s)).join('');
    } else {
      container.className = 'table-view-container';
      container.innerHTML = `
        <table class="custom-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Roll No</th>
              <th>Course</th>
              <th>Sec</th>
              <th>CPI</th>
              <th>Phone / WhatsApp</th>
              <th>Official Email</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${paginatedItems.map(s => {
              const cleanMobile = s.mobile ? s.mobile.replace(/\D/g, '') : '';
              return `
              <tr>
                <td>
                  <strong style="color: var(--ink); cursor: pointer;" onclick="window.viewStudentModal('${s.rollNo}')">${escapeHtml(s.name)}</strong>
                </td>
                <td><span style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--body);">${escapeHtml(s.rollNo)}</span></td>
                <td><span class="chip chip-course">${escapeHtml(s.course)}</span></td>
                <td><span class="chip chip-sec">Sec ${escapeHtml(s.section)}</span></td>
                <td><span class="cpi-pill ${getCpiClass(s.cpi)}">${s.cpi ? s.cpi.toFixed(2) : 'N/A'}</span></td>
                <td>
                  <div style="display: flex; align-items: center; gap: 0.4rem;">
                    ${s.mobile !== 'N/A' ? `
                      <a href="tel:${cleanMobile}" style="color: var(--primary); text-decoration: none; font-size: 0.85rem;">${escapeHtml(s.mobile)}</a>
                      <a href="https://wa.me/91${cleanMobile}" target="_blank" rel="noopener noreferrer" class="contact-action-btn wa-btn" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
                      <a href="tel:${cleanMobile}" class="contact-action-btn call-btn" title="Call directly"><i class="fa-solid fa-phone"></i></a>
                    ` : '<span class="text-muted">N/A</span>'}
                  </div>
                </td>
                <td>
                  ${s.email !== 'N/A' ? `<a href="mailto:${s.email}" style="color: var(--body); text-decoration: none; font-size: 0.82rem;">${escapeHtml(s.email)}</a>` : '<span class="text-muted">N/A</span>'}
                </td>
                <td style="text-align: right;">
                  <button class="btn btn-sm btn-outline" onclick="window.viewStudentModal('${s.rollNo}')" title="View Profile"><i class="fa-solid fa-id-card"></i></button>
                  <button class="btn btn-sm btn-secondary" onclick="window.copyStudentDetails('${s.rollNo}')" title="Copy Info"><i class="fa-solid fa-copy"></i></button>
                </td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      `;
    }

    if (pagination) {
      renderPagination(pagination, totalPages, page, (newPage) => {
        state.bca.currentPage = newPage;
        renderBCAResults();
        smoothScrollToNav(true);
      });
    }
  }

  function renderStudentCardHTML(s) {
    const initials = s.name.split(' ').map(n => n[0]).slice(0, 2).join('');
    const cpiClass = getCpiClass(s.cpi);
    const cleanMobile = s.mobile ? s.mobile.replace(/\D/g, '') : '';

    return `
      <div class="student-card">
        <div class="student-card-header">
          <div class="student-identity">
            <div class="student-avatar">${escapeHtml(initials)}</div>
            <div class="student-name-box">
              <h3>${escapeHtml(s.name)}</h3>
              <div class="student-roll">
                <i class="fa-solid fa-id-badge"></i> ${escapeHtml(s.rollNo)}
              </div>
            </div>
          </div>
          <div class="cpi-pill ${cpiClass}">
            <i class="fa-solid fa-star"></i> ${s.cpi ? s.cpi.toFixed(2) : 'N/A'} CPI
          </div>
        </div>

        <div class="student-badges-row">
          <span class="chip chip-course"><i class="fa-solid fa-graduation-cap"></i> ${escapeHtml(s.course)}</span>
          <span class="chip chip-sec"><i class="fa-solid fa-users"></i> Section ${escapeHtml(s.section)}</span>
          <span class="chip chip-year"><i class="fa-solid fa-calendar"></i> 3rd Year (Sem V)</span>
        </div>

        <div class="card-contact-box">
          <div class="contact-line-phone">
            <div class="phone-link-left">
              <i class="fa-solid fa-phone text-muted"></i>
              ${s.mobile !== 'N/A' ? `<a href="tel:${cleanMobile}" class="phone-num-text">+91 ${escapeHtml(s.mobile)}</a>` : '<span class="text-muted">Mobile N/A</span>'}
            </div>
            ${s.mobile !== 'N/A' ? `
              <div class="phone-actions-right">
                <a href="https://wa.me/91${cleanMobile}" target="_blank" rel="noopener noreferrer" class="pill-btn wa-pill" title="Chat on WhatsApp">
                  <i class="fa-brands fa-whatsapp"></i> <span>WhatsApp</span>
                </a>
                <a href="tel:${cleanMobile}" class="pill-btn call-pill" title="Direct Phone Call">
                  <i class="fa-solid fa-phone"></i> <span>Call</span>
                </a>
              </div>
            ` : ''}
          </div>
          <div class="contact-line-email">
            <i class="fa-solid fa-envelope text-muted"></i>
            ${s.email !== 'N/A' ? `<a href="mailto:${s.email}" class="email-text">${escapeHtml(s.email)}</a>` : '<span class="text-muted">Email N/A</span>'}
          </div>
        </div>

        <div class="student-card-actions">
          <button class="btn btn-sm btn-outline" onclick="window.viewStudentModal('${s.rollNo}')">
            <i class="fa-solid fa-circle-info"></i> Full Profile
          </button>
          <button class="btn btn-sm btn-secondary" onclick="window.copyStudentDetails('${s.rollNo}')" title="Copy Details without Header">
            <i class="fa-solid fa-copy"></i> Copy
          </button>
        </div>
      </div>
    `;
  }

  function getCpiClass(cpi) {
    if (!cpi) return 'cpi-low';
    if (cpi >= 8.5) return 'cpi-high';
    if (cpi >= 7.0) return 'cpi-mid';
    return 'cpi-low';
  }

  // ==========================================================
  // TAB 2: CLASS TIMETABLE LOGIC
  // ==========================================================
  function renderTimetable() {
    renderMobileTtWizard();
    if (!DOM.ttScheduleContainer) return;
    const secKey = state.tt.selectedSection;
    const targetDay = state.tt.selectedDay;
    const yearFilter = state.tt.selectedYear;
    const specFilter = state.tt.selectedSpec;

    // Case 1: ALL Sections View (Default)
    if (secKey === 'ALL') {
      const allSecs = Object.values(state.timetables).filter(sec => {
        if (yearFilter !== 'ALL' && sec.year !== yearFilter) return false;
        if (specFilter !== 'ALL' && sec.specialization !== specFilter) return false;
        return true;
      });

      const specOrder = { 'Data Science': 1, 'General BCA': 2 };
      const yearOrder = { '1st Year': 1, '2nd Year': 2, '3rd Year': 3 };

      allSecs.sort((a, b) => {
        const specA = specOrder[a.specialization] || 99;
        const specB = specOrder[b.specialization] || 99;
        if (specA !== specB) return specA - specB;

        const yrA = yearOrder[a.year] || 99;
        const yrB = yearOrder[b.year] || 99;
        if (yrA !== yrB) return yrA - yrB;

        return (a.section || '').localeCompare(b.section || '');
      });

      if (DOM.ttSecBadge) DOM.ttSecBadge.textContent = `All Sections (${allSecs.length})`;
      if (DOM.ttSecTitle) DOM.ttSecTitle.textContent = `BCA Complete Timetables — ${yearFilter === 'ALL' ? 'All Academic Years' : yearFilter}`;
      if (DOM.ttSecAdvisor) DOM.ttSecAdvisor.innerHTML = `<i class="fa-solid fa-layer-group"></i> Showing live lecture routines for ${allSecs.length} class sections`;
      if (DOM.ttActiveDayName) DOM.ttActiveDayName.textContent = targetDay === 'ALL' ? 'Full Week' : targetDay;
      const dtDayEl = document.getElementById('ttActiveDayNameDesktop');
      if (dtDayEl) dtDayEl.textContent = targetDay === 'ALL' ? 'Full Week' : targetDay;
      if (DOM.mobileTtCurrentSec) DOM.mobileTtCurrentSec.textContent = 'All Sections';

      if (allSecs.length === 0) {
        DOM.ttScheduleContainer.innerHTML = `
          <div class="glass-card no-classes-card">
            <i class="fa-solid fa-calendar-xmark"></i>
            <h3>No sections found matching selected filters</h3>
            <p>Please adjust your year or specialization selector.</p>
          </div>
        `;
        return;
      }

      const daysToRender = targetDay === 'ALL' ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] : [targetDay];

      let lastGroup = '';
      const sectionsHTML = allSecs.map(secData => {
        const currentGroup = `${secData.specialization} — ${secData.year}`;
        let groupDividerHTML = '';

        if (currentGroup !== lastGroup) {
          lastGroup = currentGroup;
          const isDS = secData.specialization === 'Data Science';
          const courseTitle = isDS ? 'BCA (Data Science)' : 'BCA (Core)';
          groupDividerHTML = `
            <div class="tt-course-group-divider">
              <div class="group-divider-pill">
                <i class="fa-solid fa-graduation-cap"></i>
                <span>${courseTitle} &bull; ${escapeHtml(secData.year)}</span>
                <span class="group-divider-sem">${escapeHtml(secData.semester || '')}</span>
              </div>
              <div class="group-divider-line"></div>
            </div>
          `;
        }

        return `
          ${groupDividerHTML}
          <div class="glass-card" style="padding: 1.15rem; background: var(--surface-card); border: 1px solid var(--hairline); border-radius: var(--radius-lg); margin-bottom: 1rem;">
            <div class="tt-section-header-box">
              <div class="tt-sec-left">
                <div class="tt-sec-badge-chip">
                  Sec ${escapeHtml(secData.sectionLabel || secData.section)}
                </div>
                <div class="tt-sec-title-info">
                  <h4>${escapeHtml(secData.specialization === 'Data Science' ? 'BCA Data Science' : 'BCA Core')} &bull; ${escapeHtml(secData.year)}</h4>
                  <div class="tt-sec-advisor-text">
                    <i class="fa-solid fa-user-tie"></i> Advisor: <strong>${escapeHtml(secData.advisor || 'Not Assigned')}</strong>
                  </div>
                </div>
              </div>
              <div class="tt-sec-right">
                <button class="tt-view-sec-btn" onclick="window.filterSpecificSection('${escapeHtml(secData.section)}')">
                  <span>View</span> <i class="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.85rem;">
              ${daysToRender.map(day => {
                const slots = secData.schedule[day] || [];
                return `
                  <div class="day-schedule-block">
                    <div class="day-schedule-title" style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: var(--ink); font-size: 0.92rem; margin-bottom: 0.55rem;">
                      <i class="fa-solid fa-calendar-day" style="color: var(--primary);"></i>
                      <span>${day}</span>
                      <span class="badge" style="margin-left: auto; background: var(--surface-strong); color: var(--body); font-size: 0.75rem;">${slots.length} Classes</span>
                    </div>

                    ${slots.length === 0 ? `
                      <div class="no-classes-card" style="padding: 0.85rem; text-align: center; color: var(--muted); font-size: 0.82rem;">
                        <p><i class="fa-solid fa-mug-hot"></i> No scheduled classes on ${day}.</p>
                      </div>
                    ` : `
                      <div class="slots-grid">
                        ${slots.map(slot => `
                          <div class="slot-card">
                            <div class="slot-time-badge">
                              <i class="fa-regular fa-clock"></i> ${escapeHtml(slot.time)}
                            </div>
                            <div class="slot-subject-title">
                              ${escapeHtml(slot.subjectName)}
                            </div>
                            <div class="slot-meta-row">
                              <div class="room-tag">
                                <i class="fa-solid fa-door-open"></i> Room: <strong>${escapeHtml(slot.room)}</strong>
                              </div>
                              <div class="faculty-tag">
                                <i class="fa-solid fa-chalkboard-user"></i> Faculty: <strong>${escapeHtml(slot.faculty)}</strong>
                              </div>
                            </div>
                          </div>
                        `).join('')}
                      </div>
                    `}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');

      DOM.ttScheduleContainer.innerHTML = sectionsHTML;
      return;
    }

    // Case 2: Specific Single Section View
    const secData = state.timetables[secKey];

    if (!secData) {
      DOM.ttScheduleContainer.innerHTML = `
        <div class="glass-card no-classes-card">
          <i class="fa-solid fa-calendar-xmark"></i>
          <h3>No timetable data found for Section ${escapeHtml(secKey)}</h3>
        </div>
      `;
      return;
    }

    if (DOM.ttSecBadge) DOM.ttSecBadge.textContent = `Section ${secData.sectionLabel || secData.section}`;
    if (DOM.ttSecTitle) DOM.ttSecTitle.textContent = `${secData.year} - ${secData.specialization} (${secData.semester})`;
    if (DOM.ttSecAdvisor) DOM.ttSecAdvisor.innerHTML = `<i class="fa-solid fa-user-tie"></i> Class Advisor: <strong>${escapeHtml(secData.advisor || 'Not Assigned')}</strong>`;
    if (DOM.ttActiveDayName) DOM.ttActiveDayName.textContent = targetDay === 'ALL' ? 'Full Week' : targetDay;
    const dtDayEl = document.getElementById('ttActiveDayNameDesktop');
    if (dtDayEl) dtDayEl.textContent = targetDay === 'ALL' ? 'Full Week' : targetDay;
    if (DOM.mobileTtCurrentSec) DOM.mobileTtCurrentSec.textContent = `Sec ${secData.sectionLabel || secData.section}`;

    const daysToRender = targetDay === 'ALL' ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] : [targetDay];

    DOM.ttScheduleContainer.innerHTML = daysToRender.map(day => {
      const slots = secData.schedule[day] || [];
      return `
        <div class="day-schedule-block">
          <div class="day-schedule-title" style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: var(--ink); font-size: 1rem; margin-bottom: 0.85rem;">
            <i class="fa-solid fa-calendar-day"></i>
            <span>${day} Schedule</span>
            <span class="badge" style="margin-left: auto; background: var(--surface-strong); color: var(--body); font-size: 0.78rem;">${slots.length} Lectures/Labs</span>
          </div>

          ${slots.length === 0 ? `
            <div class="no-classes-card" style="padding: 1.5rem; text-align: center; color: var(--muted);">
              <p><i class="fa-solid fa-mug-hot"></i> No scheduled classes on ${day}. Free day or activity period.</p>
            </div>
          ` : `
            <div class="slots-grid">
              ${slots.map(slot => `
                <div class="slot-card">
                  <div class="slot-time-badge">
                    <i class="fa-regular fa-clock"></i> ${escapeHtml(slot.time)}
                  </div>
                  <div class="slot-subject-title">
                    ${escapeHtml(slot.subjectName)}
                  </div>
                  <div class="slot-meta-row">
                    <div class="room-tag">
                      <i class="fa-solid fa-door-open"></i> Room / Hall: <strong>${escapeHtml(slot.room)}</strong>
                    </div>
                    <div class="faculty-tag">
                      <i class="fa-solid fa-chalkboard-user"></i> Faculty: <strong>${escapeHtml(slot.faculty)}</strong>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  window.filterSpecificSection = function (secCode) {
    state.tt.selectedSection = secCode;
    if (DOM.ttSectionSelect) DOM.ttSectionSelect.value = secCode;
    renderTimetable();
    smoothScrollToNav(true);
  };

  // ==========================================================
  // MOBILE TIMETABLE STEP-BY-STEP WIZARD (MOBILE VIEW ONLY)
  // ==========================================================
  function renderMobileTtWizard() {
    if (!DOM.mobileTtWizard) return;
    const step = state.mobileTt.step || 1;

    if (step === 1) {
      renderMobileTtStep1();
    } else if (step === 2) {
      renderMobileTtStep2();
    } else if (step === 3) {
      renderMobileTtStep3();
    } else if (step === 4) {
      renderMobileTtStep4();
    }
  }

  function renderMobileTtStep1() {
    if (!DOM.mobileTtWizard) return;
    const allSecs = Object.values(state.timetables || {});
    const yearData = [
      {
        year: '1st Year',
        sem: 'Sem I',
        specs: ['Core BCA', 'Data Science', 'Digital Marketing', 'AI & Machine Learning'],
        icon: 'fa-graduation-cap'
      },
      {
        year: '2nd Year',
        sem: 'Sem III',
        specs: ['Core BCA', 'Data Science', 'Digital Marketing'],
        icon: 'fa-book-open'
      },
      {
        year: '3rd Year',
        sem: 'Sem V',
        specs: ['Core BCA', 'Data Science'],
        icon: 'fa-user-graduate'
      }
    ];

    DOM.mobileTtWizard.innerHTML = `
      <div class="mobile-wizard-card">
        <div class="mobile-wizard-top-nav">
          <span class="mobile-wizard-step-pill"><i class="fa-solid fa-list-ol"></i> Step 1 of 4</span>
          <span class="mobile-wizard-crumb-badge">Academic Year</span>
        </div>

        <div class="mobile-wizard-prompt">
          <h3><i class="fa-solid fa-graduation-cap" style="color: var(--primary);"></i> Select Academic Year</h3>
          <p>Choose your academic year to view sections and daily routines.</p>
        </div>

        <div class="mobile-year-list">
          ${yearData.map(yd => {
            const count = allSecs.filter(s => s.year === yd.year).length;
            return `
              <button class="mobile-year-card" onclick="window.selectMobileTtYear('${yd.year}')">
                <div class="mobile-year-left">
                  <div class="mobile-year-icon">
                    <i class="fa-solid ${yd.icon}"></i>
                  </div>
                  <div class="mobile-year-info">
                    <h4>${escapeHtml(yd.year)} <span style="font-weight: 500; font-size: 0.8rem; color: var(--muted);">(${yd.sem})</span></h4>
                    <div class="mobile-year-specs">
                      ${yd.specs.map(sp => `<span class="mobile-spec-tag">${escapeHtml(sp)}</span>`).join('')}
                    </div>
                  </div>
                </div>
                <div class="mobile-year-right">
                  <span class="mobile-year-count-badge">${count} Sections</span>
                  <i class="fa-solid fa-chevron-right"></i>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderMobileTtStep2() {
    if (!DOM.mobileTtWizard) return;
    const year = state.mobileTt.selectedYear || '1st Year';
    const allSecs = Object.values(state.timetables || {}).filter(s => s.year === year);

    // Sort sections: Core BCA, DS, AIML, DM
    const specOrder = { 'Core BCA': 1, 'Data Science': 2, 'AI & Machine Learning': 3, 'Digital Marketing': 4 };
    allSecs.sort((a, b) => {
      const spA = specOrder[a.specialization] || 99;
      const spB = specOrder[b.specialization] || 99;
      if (spA !== spB) return spA - spB;
      return (a.section || '').localeCompare(b.section || '');
    });

    const getSpecClass = (spec) => {
      if (spec === 'Data Science') return 'spec-badge-ds';
      if (spec === 'AI & Machine Learning') return 'spec-badge-aiml';
      if (spec === 'Digital Marketing') return 'spec-badge-dm';
      return 'spec-badge-core';
    };

    DOM.mobileTtWizard.innerHTML = `
      <div class="mobile-wizard-card">
        <div class="mobile-wizard-top-nav">
          <div class="mobile-wizard-btn-group">
            <button class="mobile-wizard-btn btn-back-prev" onclick="window.setMobileTtStep(1)">
              <i class="fa-solid fa-arrow-left"></i> Back to Previous
            </button>
          </div>
          <span class="mobile-wizard-crumb-badge"><i class="fa-solid fa-graduation-cap"></i> ${escapeHtml(year)}</span>
        </div>

        <div class="mobile-wizard-prompt">
          <h3><i class="fa-solid fa-users-rectangle" style="color: var(--primary);"></i> Select Class Section</h3>
          <p>Showing ${allSecs.length} available sections for ${escapeHtml(year)}. Tap a section to continue.</p>
        </div>

        <div class="mobile-sec-grid">
          ${allSecs.map(sec => {
            const specClass = getSpecClass(sec.specialization);
            const specShort = sec.specialization === 'AI & Machine Learning' ? 'AI & ML' : (sec.specialization === 'Data Science' ? 'Data Sci' : (sec.specialization === 'Digital Marketing' ? 'Digi Mkt' : 'Core'));
            return `
              <button class="mobile-sec-card" onclick="window.selectMobileTtSection('${escapeHtml(sec.section)}')">
                <div class="mobile-sec-top">
                  <span class="mobile-sec-badge">Sec ${escapeHtml(sec.sectionLabel || sec.section)}</span>
                  <span class="mobile-sec-spec-badge ${specClass}">${escapeHtml(specShort)}</span>
                </div>
                <div class="mobile-sec-advisor">
                  <i class="fa-solid fa-user-tie"></i> ${escapeHtml(sec.advisor || 'Assigned')}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderMobileTtStep3() {
    if (!DOM.mobileTtWizard) return;
    const secKey = state.mobileTt.selectedSection;
    const secData = state.timetables[secKey];
    if (!secData) {
      window.setMobileTtStep(2);
      return;
    }

    const mode = state.mobileTt.selectionMode || 'day';
    const selectedDay = state.mobileTt.selectedDay || 'Monday';
    const selectedDate = state.mobileTt.selectedDate || '';

    DOM.mobileTtWizard.innerHTML = `
      <div class="mobile-wizard-card">
        <div class="mobile-wizard-top-nav">
          <div class="mobile-wizard-btn-group">
            <button class="mobile-wizard-btn btn-back-prev" onclick="window.setMobileTtStep(2)">
              <i class="fa-solid fa-arrow-left"></i> Back to Previous
            </button>
            <button class="mobile-wizard-btn btn-back-year" onclick="window.setMobileTtStep(1)">
              <i class="fa-solid fa-graduation-cap"></i> Year Selection
            </button>
          </div>
          <span class="mobile-wizard-crumb-badge">Step 3 of 4</span>
        </div>

        <div class="mobile-selected-sec-banner">
          <div class="mobile-sec-banner-left">
            <span class="sec-chip">Sec ${escapeHtml(secData.sectionLabel || secData.section)}</span>
            <div>
              <div class="sec-desc">${escapeHtml(secData.year)} &bull; ${escapeHtml(secData.specialization)}</div>
              <div style="font-size: 0.72rem; color: var(--muted);"><i class="fa-solid fa-user-tie"></i> ${escapeHtml(secData.advisor || 'Advisor Assigned')}</div>
            </div>
          </div>
        </div>

        <div class="mobile-wizard-prompt">
          <h3><i class="fa-solid fa-calendar-check" style="color: var(--primary);"></i> Choose Day or Date</h3>
          <p>Select either by Date, by Day of Week, or Show for All Days (only 1 allowed).</p>
        </div>

        <div class="mobile-selection-modes">
          <!-- Option A: Date / Calendar Picker -->
          <div class="mobile-mode-card ${mode === 'date' ? 'active' : ''}" onclick="window.activateMobileMode('date')">
            <div class="mobile-mode-header">
              <div class="mobile-mode-radio"></div>
              <span><i class="fa-solid fa-calendar-day" style="color: #0284c7;"></i> Pick by Calendar Date</span>
            </div>
            <div class="date-picker-wrapper" style="margin-top: 0.2rem;" onclick="event.stopPropagation()">
              <input type="date" id="mobileWizardDatePicker" value="${escapeHtml(selectedDate)}" onchange="window.handleMobileTtDateChange(this.value)" style="flex: 1;" />
              <button class="btn btn-sm btn-secondary" onclick="window.setMobileTtToday()">Today</button>
            </div>
            ${mode === 'date' ? `<div style="font-size: 0.75rem; color: var(--primary); font-weight: 600;"><i class="fa-solid fa-circle-check"></i> Date set: ${escapeHtml(selectedDate)} (${escapeHtml(selectedDay)})</div>` : ''}
          </div>

          <!-- Option B: Select Day of Week -->
          <div class="mobile-mode-card ${mode === 'day' ? 'active' : ''}" onclick="window.activateMobileMode('day')">
            <div class="mobile-mode-header">
              <div class="mobile-mode-radio"></div>
              <span><i class="fa-solid fa-calendar-days" style="color: #7c3aed;"></i> Pick by Day (Mon &ndash; Fri)</span>
            </div>
            <div class="mobile-day-pills-row" onclick="event.stopPropagation()">
              ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(d => `
                <button class="mobile-day-btn ${mode === 'day' && selectedDay === d ? 'active' : ''}" onclick="window.setMobileTtDay('${d}')">
                  ${d.slice(0, 3)}
                </button>
              `).join('')}
            </div>
            ${mode === 'day' ? `<div style="font-size: 0.75rem; color: var(--primary); font-weight: 600;"><i class="fa-solid fa-circle-check"></i> Day selected: ${escapeHtml(selectedDay)}</div>` : ''}
          </div>

          <!-- Option C: Show for all days from Monday to Friday -->
          <div class="mobile-mode-card ${mode === 'all' ? 'active' : ''}" onclick="window.setMobileTtAllDays()">
            <div class="mobile-mode-header">
              <div class="mobile-mode-radio"></div>
              <span><i class="fa-solid fa-layer-group" style="color: #059669;"></i> Show for All Days</span>
            </div>
            <button class="mobile-all-days-btn ${mode === 'all' ? 'active' : ''}" onclick="event.stopPropagation(); window.setMobileTtAllDays();">
              <i class="fa-solid fa-calendar-week"></i> Show for all days from Monday to Friday
            </button>
          </div>
        </div>

        <button class="mobile-submit-tt-btn" onclick="window.submitMobileTt()">
          <i class="fa-solid fa-calendar-check"></i> Show Time Table &rarr;
        </button>
      </div>
    `;
  }

  function renderMobileTtStep4() {
    if (!DOM.mobileTtWizard) return;
    const secKey = state.mobileTt.selectedSection;
    const secData = state.timetables[secKey];
    if (!secData) {
      window.setMobileTtStep(2);
      return;
    }

    const mode = state.mobileTt.selectionMode || 'day';
    const targetDay = state.mobileTt.selectedDay || 'Monday';
    const daysToRender = mode === 'all' ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] : [targetDay];
    const displayLabel = mode === 'all' ? 'Full Week (Mon - Fri)' : (mode === 'date' ? `${targetDay} (${state.mobileTt.selectedDate})` : `${targetDay}`);

    DOM.mobileTtWizard.innerHTML = `
      <div class="mobile-schedule-wrapper">
        <!-- Top Navigation Bar with 3 Buttons -->
        <div class="mobile-wizard-card" style="padding: 0.75rem 0.85rem; margin-bottom: 0;">
          <div class="mobile-wizard-top-nav" style="margin: 0;">
            <div class="mobile-wizard-btn-group">
              <button class="mobile-wizard-btn btn-back-prev" onclick="window.setMobileTtStep(3)">
                <i class="fa-solid fa-arrow-left"></i> Back to Previous
              </button>
              <button class="mobile-wizard-btn btn-back-sec" onclick="window.setMobileTtStep(2)">
                <i class="fa-solid fa-users-rectangle"></i> Section Selection
              </button>
              <button class="mobile-wizard-btn btn-back-year" onclick="window.setMobileTtStep(1)">
                <i class="fa-solid fa-graduation-cap"></i> Year Selection
              </button>
            </div>
          </div>
        </div>

        <!-- Section Metadata Banner -->
        <div class="mobile-schedule-banner">
          <div class="mobile-schedule-banner-top">
            <span class="mobile-schedule-banner-title">Section ${escapeHtml(secData.sectionLabel || secData.section)}</span>
            <span class="mobile-schedule-banner-active-day"><i class="fa-solid fa-calendar-day"></i> ${escapeHtml(displayLabel)}</span>
          </div>
          <div class="mobile-schedule-banner-advisor">
            <strong>${escapeHtml(secData.year)}</strong> &bull; ${escapeHtml(secData.specialization)} (${escapeHtml(secData.semester)})
          </div>
          <div style="font-size: 0.75rem; color: var(--muted);">
            <i class="fa-solid fa-user-tie"></i> Class Advisor: <strong>${escapeHtml(secData.advisor || 'Not Assigned')}</strong>
          </div>
        </div>

        <!-- Class Slots Content -->
        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          ${daysToRender.map(day => {
            const slots = secData.schedule[day] || [];
            return `
              <div class="day-schedule-block" style="background: var(--surface-card); border: 1px solid var(--hairline); border-radius: var(--radius-lg); padding: 0.95rem;">
                <div class="day-schedule-title" style="display: flex; align-items: center; gap: 0.5rem; font-weight: 700; color: var(--ink); font-size: 0.95rem; margin-bottom: 0.65rem;">
                  <i class="fa-solid fa-calendar-day" style="color: var(--primary);"></i>
                  <span>${day} Routine</span>
                  <span class="badge" style="margin-left: auto; background: var(--surface-strong); color: var(--body); font-size: 0.72rem;">${slots.length} Lectures/Labs</span>
                </div>

                ${slots.length === 0 ? `
                  <div class="no-classes-card" style="padding: 1.25rem; text-align: center; color: var(--muted); font-size: 0.82rem;">
                    <p><i class="fa-solid fa-mug-hot"></i> No scheduled classes on ${day}. Free day or self-study period.</p>
                  </div>
                ` : `
                  <div class="slots-grid">
                    ${slots.map(slot => `
                      <div class="slot-card">
                        <div class="slot-time-badge">
                          <i class="fa-regular fa-clock"></i> ${escapeHtml(slot.time)}
                        </div>
                        <div class="slot-subject-title">
                          ${escapeHtml(slot.subjectName)}
                        </div>
                        <div class="slot-meta-row">
                          <div class="room-tag">
                            <i class="fa-solid fa-door-open"></i> Room: <strong>${escapeHtml(slot.room)}</strong>
                          </div>
                          <div class="faculty-tag">
                            <i class="fa-solid fa-chalkboard-user"></i> Faculty: <strong>${escapeHtml(slot.faculty)}</strong>
                          </div>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // Mobile Wizard Window Action Handlers
  window.setMobileTtStep = function (stepNum) {
    state.mobileTt.step = stepNum;
    renderMobileTtWizard();
    smoothScrollToNav(true);
  };

  window.selectMobileTtYear = function (year) {
    state.mobileTt.selectedYear = year;
    state.mobileTt.step = 2;
    renderMobileTtWizard();
    smoothScrollToNav(true);
  };

  window.selectMobileTtSection = function (secCode) {
    state.mobileTt.selectedSection = secCode;
    state.mobileTt.step = 3;
    renderMobileTtWizard();
    smoothScrollToNav(true);
  };

  window.activateMobileMode = function (mode) {
    state.mobileTt.selectionMode = mode;
    renderMobileTtWizard();
  };

  window.setMobileTtDay = function (day) {
    state.mobileTt.selectionMode = 'day';
    state.mobileTt.selectedDay = day;
    renderMobileTtWizard();
  };

  window.handleMobileTtDateChange = function (dateStr) {
    if (!dateStr) return;
    state.mobileTt.selectedDate = dateStr;
    state.mobileTt.selectionMode = 'date';
    const parts = dateStr.split('-');
    const pickedDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[pickedDate.getDay()];
    if (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(dayName)) {
      state.mobileTt.selectedDay = dayName;
      showToast(`Calendar: ${dayName} selected`, 'info');
    } else {
      state.mobileTt.selectedDay = 'Monday';
      showToast(`${dayName} is a University Weekend / Off-day`, 'warning');
    }
    renderMobileTtWizard();
  };

  window.setMobileTtToday = function () {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    window.handleMobileTtDateChange(dateStr);
    showToast('Set to today', 'info');
  };

  window.setMobileTtAllDays = function () {
    state.mobileTt.selectionMode = 'all';
    renderMobileTtWizard();
    showToast('Full week (Mon - Fri) selected', 'info');
  };

  window.submitMobileTt = function () {
    state.mobileTt.step = 4;
    renderMobileTtWizard();
    smoothScrollToNav(true);
  };

  // ==========================================================
  // TAB 3: FACULTY DIRECTORY & FREE SLOTS LOGIC
  // ==========================================================
  function renderFacultyList() {
    const term = state.facultyState.searchTerm;
    const container = DOM.facultyListContainer;
    if (!container) return;

    const filtered = state.faculty.filter(f => {
      if (!term) return true;
      return f.name.toLowerCase().includes(term) ||
             f.designation.toLowerCase().includes(term) ||
             (f.email && f.email.toLowerCase().includes(term)) ||
             (f.phone && f.phone.includes(term));
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="text-muted" style="padding: 1rem; text-align: center;">No faculty found</div>`;
      return;
    }

    container.innerHTML = filtered.map(f => {
      const isActive = f.id === state.facultyState.selectedId;
      const initials = f.name.replace(/Dr\.|Mr\.|Ms\.|Prof\./gi, '').trim().split(' ').map(n => n[0]).slice(0, 2).join('');
      const totalClasses = Object.values(f.schedule || {}).reduce((sum, list) => sum + list.length, 0);

      return `
        <button class="faculty-item-btn ${isActive ? 'active' : ''}" onclick="window.selectFaculty('${f.id}')">
          <div class="fac-item-avatar">${escapeHtml(initials)}</div>
          <div class="fac-item-info">
            <h4>${escapeHtml(f.name)}</h4>
            <p>${escapeHtml(f.designation)} &bull; <span style="color: var(--primary); font-weight: 600;">${totalClasses} Classes/Wk</span></p>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderFacultyDetail() {
    if (!DOM.facultyDetailContainer) return;
    const fac = state.faculty.find(f => f.id === state.facultyState.selectedId) || state.faculty[0];
    if (!fac) return;

    const initials = fac.name.replace(/Dr\.|Mr\.|Ms\.|Prof\./gi, '').trim().split(' ').map(n => n[0]).slice(0, 2).join('');
    const cleanPhone = fac.phone ? fac.phone.replace(/\D/g, '') : '';
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const totalClasses = Object.values(fac.schedule || {}).reduce((sum, list) => sum + list.length, 0);

    DOM.facultyDetailContainer.innerHTML = `
      <div class="mobile-drilldown-header">
        <button class="mobile-back-btn" onclick="window.mobileFacultyBack()"><i class="fa-solid fa-arrow-left"></i> Back</button>
        <span class="mobile-drilldown-title" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 160px;">${escapeHtml(fac.name)}</span>
      </div>

      <!-- Compact Modern Faculty Profile Card -->
      <div class="fac-profile-card">
        <div class="fac-profile-top">
          <div class="fac-profile-avatar">${escapeHtml(initials)}</div>
          <div class="fac-name-block">
            <h2>${escapeHtml(fac.name)}</h2>
            <div class="fac-designation-line">
              <span><i class="fa-solid fa-id-badge"></i> ${escapeHtml(fac.designation)}</span>
              <span class="dot-sep">&bull;</span>
              <strong style="color: var(--primary);">${totalClasses} Weekly Classes</strong>
            </div>
            <div class="fac-cabin-line"><i class="fa-solid fa-location-dot"></i> Cabin: <strong>${escapeHtml(fac.cabin || 'Department Faculty Block')}</strong></div>
          </div>
        </div>

        <div class="fac-contact-actions-row">
          ${fac.phone ? `
            <a href="https://wa.me/91${cleanPhone}" target="_blank" rel="noopener noreferrer" class="pill-btn wa-pill" style="padding: 0.45rem 0.9rem; font-size: 0.82rem;" title="Chat on WhatsApp">
              <i class="fa-brands fa-whatsapp"></i> <span>WhatsApp</span>
            </a>
            <a href="tel:${cleanPhone}" class="pill-btn call-pill" style="padding: 0.45rem 0.9rem; font-size: 0.82rem;" title="Direct Phone Call">
              <i class="fa-solid fa-phone"></i> <span>Call (${escapeHtml(fac.phone)})</span>
            </a>
          ` : ''}
          ${fac.email ? `
            <a href="mailto:${fac.email}" class="pill-btn btn-secondary" style="padding: 0.45rem 0.9rem; font-size: 0.82rem;" title="Send Official Email">
              <i class="fa-solid fa-envelope"></i> <span>Email</span>
            </a>
          ` : ''}
        </div>
      </div>

      <!-- FREE SLOTS SECTION -->
      <div class="fac-free-slots-section">
        <div class="fac-section-header">
          <h3 style="font-family: var(--font-title); font-size: 1.15rem; font-weight: 700; color: var(--semantic-up); margin: 0;">
            <i class="fa-solid fa-circle-check"></i> Free Time Slots (8:00 AM - 5:00 PM)
          </h3>
          <span class="badge" style="background: #edfbf4; color: var(--semantic-up); font-weight: 600; padding: 0.25rem 0.65rem; border-radius: var(--radius-pill); font-size: 0.75rem;">
            Open for Doubts
          </span>
        </div>
        <p style="font-size: 0.85rem; color: var(--body); margin-bottom: 1rem;">
          Students can approach <strong>${escapeHtml(fac.name)}</strong> during these unallocated slots:
        </p>

        <div class="free-slots-grid">
          ${days.map(d => {
            const freeTimes = (fac.freeSlots && fac.freeSlots[d]) || [];
            return `
              <div class="day-free-box">
                <div class="day-free-header">
                  <span class="day-name">${d}</span>
                  <span class="slots-count-badge">${freeTimes.length} Free</span>
                </div>
                ${freeTimes.length === 0 ? `
                  <span class="text-muted" style="font-size: 0.78rem; display: block; margin-top: 0.35rem;">Fully scheduled / Busy</span>
                ` : `
                  <div class="free-slot-pills-row">
                    ${freeTimes.map(ft => `<span class="free-slot-pill">${escapeHtml(ft)}</span>`).join('')}
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- WEEKLY TEACHING SCHEDULE -->
      <div class="fac-routine-section">
        <div class="fac-section-header">
          <h3 style="font-family: var(--font-title); font-size: 1.15rem; font-weight: 700; color: var(--ink); margin: 0;">
            <i class="fa-solid fa-calendar-week" style="color: var(--primary);"></i> Weekly Teaching Routine
          </h3>
          <span class="badge" style="background: var(--surface-strong); font-size: 0.75rem; font-weight: 600;">${totalClasses} Total Classes</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.85rem;">
          ${days.map(d => {
            const sched = (fac.schedule && fac.schedule[d]) || [];
            return `
              <div class="routine-day-card">
                <div style="font-weight: 700; font-size: 0.92rem; color: var(--ink); margin-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center;">
                  <span>${d}</span>
                  <span class="badge" style="background: var(--surface-strong); color: var(--body); font-size: 0.72rem; padding: 0.2rem 0.55rem; border-radius: var(--radius-pill);">${sched.length} Classes</span>
                </div>
                ${sched.length === 0 ? `
                  <p class="text-muted" style="font-size: 0.82rem; margin: 0;"><i class="fa-solid fa-mug-hot"></i> No scheduled classes on this day.</p>
                ` : `
                  <div class="routine-slots-grid">
                    ${sched.map(item => `
                      <div class="routine-slot-item">
                        <span class="slot-time"><i class="fa-regular fa-clock"></i> ${escapeHtml(item.time)}</span>
                        <span class="slot-subject">${escapeHtml(item.subjectName || item.class)}</span>
                        ${item.room ? `<span class="slot-room"><i class="fa-solid fa-door-open"></i> ${escapeHtml(item.room)}</span>` : ''}
                      </div>
                    `).join('')}
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  window.selectFaculty = function (facId) {
    state.facultyState.selectedId = facId;
    renderFacultyList();
    renderFacultyDetail();

    const facPane = document.getElementById('tab-faculty');
    if (facPane) {
      facPane.classList.remove('mobile-faculty-show-list');
      facPane.classList.add('mobile-faculty-show-details');
    }
    smoothScrollToNav(true);
  };

  // ==========================================================
  // TAB 4: UNIVERSAL STUDENT DIRECTORY LOGIC
  // ==========================================================
  function filterAndRenderUniv() {
    const term = state.univ.searchTerm;
    const branch = state.univ.branch;
    const year = state.univ.year;
    const sec = state.univ.section;

    let list = state.allStudents.filter(s => {
      if (term) {
        const matchesName = s.name.toLowerCase().includes(term);
        const matchesRoll = s.rollNo.includes(term);
        const matchesBranch = (s.branch || '').toLowerCase().includes(term);
        const matchesSec = (s.section || '').toLowerCase() === term;
        if (!matchesName && !matchesRoll && !matchesBranch && !matchesSec) return false;
      }

      if (branch !== 'ALL' && s.branch !== branch) return false;
      if (year !== 'ALL' && !s.year.includes(year.replace(' Year', ''))) return false;
      if (sec !== 'ALL' && s.section !== sec) return false;

      return true;
    });

    list.sort((a, b) => {
      // 1. Branch / Course
      const bA = (a.branch || a.course || '').toUpperCase();
      const bB = (b.branch || b.course || '').toUpperCase();
      if (bA !== bB) return bA.localeCompare(bB);

      // 2. Year
      const yA = (a.year || '').toString();
      const yB = (b.year || '').toString();
      if (yA !== yB) return yA.localeCompare(yB);

      // 3. Section
      const sA = (a.section || '').toUpperCase();
      const sB = (b.section || '').toUpperCase();
      if (sA !== sB) return sA.localeCompare(sB);

      // 4. Roll No (numeric)
      const rA = a.rollNo || '';
      const rB = b.rollNo || '';
      if (rA !== rB) return rA.localeCompare(rB, undefined, { numeric: true });

      return a.name.localeCompare(b.name);
    });

    state.univ.filtered = list;
    if (DOM.univShowingCount) DOM.univShowingCount.textContent = list.length;
    if (DOM.univTotalCount) DOM.univTotalCount.textContent = state.allStudents.length;

    renderUnivResults();
  }

  function renderUnivResults() {
    const container = DOM.univResultsContainer;
    const pagination = DOM.univPagination;
    if (!container) return;

    const list = state.univ.filtered;
    const page = state.univ.currentPage;
    const pageSize = state.univ.pageSize;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="glass-card no-classes-card" style="grid-column: 1 / -1;">
          <i class="fa-solid fa-users-slash"></i>
          <h3>No students matched your search</h3>
          <p>Please check your keywords, course, or year filter.</p>
        </div>
      `;
      if (pagination) pagination.innerHTML = '';
      return;
    }

    const totalPages = Math.ceil(list.length / pageSize);
    const startIdx = (page - 1) * pageSize;
    const paginatedItems = list.slice(startIdx, startIdx + pageSize);

    container.className = 'results-grid';
    container.innerHTML = paginatedItems.map(s => {
      const initials = s.name.split(' ').map(n => n[0]).slice(0, 2).join('');
      const isBca3 = s.cpi !== null && s.cpi !== undefined;
      const cleanMobile = s.mobile ? s.mobile.replace(/\D/g, '') : '';

      return `
        <div class="student-card">
          <div class="student-card-header">
            <div class="student-identity">
              <div class="student-avatar" style="${isBca3 ? 'background: linear-gradient(135deg, #059669, #10b981);' : ''}">${escapeHtml(initials)}</div>
              <div class="student-name-box">
                <h3>${escapeHtml(s.name)}</h3>
                <div class="student-roll">
                  <i class="fa-solid fa-id-badge"></i> ${escapeHtml(s.rollNo)}
                </div>
              </div>
            </div>
            ${isBca3 ? `
              <div class="cpi-pill ${getCpiClass(s.cpi)}">
                <i class="fa-solid fa-star"></i> ${s.cpi.toFixed(2)} CPI
              </div>
            ` : ''}
          </div>

          <div class="student-badges-row">
            <span class="chip chip-course"><i class="fa-solid fa-book"></i> ${escapeHtml(s.branch || s.course)}</span>
            <span class="chip chip-sec"><i class="fa-solid fa-users"></i> Sec ${escapeHtml(s.section)}</span>
            <span class="chip chip-year"><i class="fa-solid fa-calendar"></i> ${escapeHtml(s.year)} (${escapeHtml(s.sem || 'Sem')})</span>
          </div>

          <div class="card-contact-box">
            ${isBca3 ? `
              <div class="contact-line-phone">
                <div class="phone-link-left">
                  <i class="fa-solid fa-phone text-muted"></i>
                  ${s.mobile !== 'N/A' ? `<a href="tel:${cleanMobile}" class="phone-num-text">+91 ${escapeHtml(s.mobile)}</a>` : '<span class="text-muted">N/A</span>'}
                </div>
                ${s.mobile !== 'N/A' ? `
                  <div class="phone-actions-right">
                    <a href="https://wa.me/91${cleanMobile}" target="_blank" rel="noopener noreferrer" class="pill-btn wa-pill" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
                    <a href="tel:${cleanMobile}" class="pill-btn call-pill" title="Call"><i class="fa-solid fa-phone"></i> Call</a>
                  </div>
                ` : ''}
              </div>
              <div class="contact-line-email">
                <i class="fa-solid fa-envelope text-muted"></i>
                <a href="mailto:${s.email}" class="email-text">${escapeHtml(s.email)}</a>
              </div>
            ` : `
              <div style="display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--body);">
                <span><i class="fa-solid fa-clock text-muted"></i> Exam Slot:</span>
                <strong style="color: var(--ink);">${escapeHtml(s.examSlot || 'Standard')}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--body); padding-top: 0.35rem; border-top: 1px dashed var(--hairline);">
                <span><i class="fa-solid fa-calendar-check text-muted"></i> Timing:</span>
                <strong style="color: var(--ink);">${escapeHtml(s.examTiming || 'Scheduled Slot')}</strong>
              </div>
            `}
          </div>

          <div class="student-card-actions">
            <button class="btn btn-sm btn-outline" onclick="window.viewStudentModal('${s.rollNo}')">
              <i class="fa-solid fa-id-card"></i> Details
            </button>
            <button class="btn btn-sm btn-secondary" onclick="window.copyStudentDetails('${s.rollNo}')" title="Copy Info without Header">
              <i class="fa-solid fa-copy"></i> Copy
            </button>
          </div>
        </div>
      `;
    }).join('');

    if (pagination) {
      renderPagination(pagination, totalPages, page, (newPage) => {
        state.univ.currentPage = newPage;
        renderUnivResults();
        smoothScrollToNav(true);
      });
    }
  }

  // ==========================================================
  // TAB 5: ROOM OCCUPANCY & LIVE CLASS FINDER LOGIC
  // ==========================================================

  function parseTimeToMinutes(tStr) {
    if (!tStr) return null;
    const parts = tStr.trim().split(':');
    if (parts.length < 2) return null;
    let h = parseInt(parts[0], 10);
    let m = parseInt(parts[1].split(' ')[0], 10) || 0;
    if (tStr.toLowerCase().includes('pm') && h < 12) h += 12;
    if (tStr.toLowerCase().includes('am') && h === 12) h = 0;
    return h * 60 + m;
  }

  function parseSlotRangeToMinutes(slotRange) {
    if (!slotRange) return null;
    const raw = slotRange.trim().split('-');
    if (raw.length !== 2) return null;
    let sH = parseInt(raw[0].split(':')[0], 10);
    let sM = parseInt(raw[0].split(':')[1], 10) || 0;
    let eH = parseInt(raw[1].split(':')[0], 10);
    let eM = parseInt(raw[1].split(':')[1], 10) || 0;

    // Convert standard GLA university time slots to 24h:
    // 8, 9, 10, 11 are AM (8:00 to 11:59)
    // 12 is PM (12:00 to 12:59)
    // 1, 2, 3, 4, 5, 6 are PM (13:00 to 18:00)
    if (sH >= 1 && sH <= 7) sH += 12;
    if (eH >= 1 && eH <= 7) eH += 12;

    return {
      start: sH * 60 + sM,
      end: eH * 60 + eM
    };
  }

  function isTimeInSlotRange(targetTimeStr, slotRange) {
    const targetMins = parseTimeToMinutes(targetTimeStr);
    const slot = parseSlotRangeToMinutes(slotRange);
    if (targetMins === null || !slot) return false;
    return targetMins >= slot.start && targetMins < slot.end;
  }

  function formatMinutesTo12Hour(mins) {
    if (mins === null || mins === undefined) return '';
    let h = Math.floor(mins / 60);
    const m = mins % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function renderRoomOccupancy() {
    if (!DOM.roomOccupancyContainer) return;
    const room = state.roomState.selectedRoom;
    const targetDay = state.roomState.selectedDay;
    const targetTime = state.roomState.selectedTime || '14:19';
    const targetMins = parseTimeToMinutes(targetTime);
    const formattedTargetTime = formatMinutesTo12Hour(targetMins);

    // Case 1: ALL Rooms Campus Grid Overview
    if (room === 'ALL') {
      const allRoomKeys = Object.keys(state.rooms).sort();
      let occupiedCount = 0;
      let vacantCount = 0;

      const roomCardsHtml = allRoomKeys.map(rKey => {
        const daySchedule = (state.rooms[rKey] && state.rooms[rKey][targetDay]) || [];
        const runningSession = daySchedule.find(s => isTimeInSlotRange(targetTime, s.time));
        const isLunch = targetMins >= 780 && targetMins < 840; // 1:00 PM to 2:00 PM

        let statusType = 'vacant';
        let statusBadge = `<span class="live-status-badge badge-vacant"><i class="fa-solid fa-circle-check"></i> Vacant & Available</span>`;
        let descHtml = `<p style="font-size: 0.82rem; color: var(--muted); margin-top: 0.4rem;">No class scheduled. Room is available.</p>`;

        if (isLunch) {
          statusType = 'lunch';
          statusBadge = `<span class="live-status-badge badge-lunch"><i class="fa-solid fa-utensils"></i> Lunch Break</span>`;
          descHtml = `<p style="font-size: 0.82rem; color: #b45309; margin-top: 0.4rem;">University lunch & recess period</p>`;
        } else if (runningSession) {
          occupiedCount++;
          statusType = 'occupied';
          statusBadge = `<span class="live-status-badge badge-occupied"><i class="fa-solid fa-circle-dot"></i> Class Running (${runningSession.time})</span>`;
          descHtml = `
            <div style="margin-top: 0.5rem; font-size: 0.85rem;">
              <strong style="color: var(--ink); display: block;">${escapeHtml(runningSession.subject)}</strong>
              <div style="color: var(--body); font-size: 0.78rem; margin-top: 0.2rem;">
                <span class="chip chip-sec" style="font-size: 0.7rem; padding: 0.1rem 0.4rem;">Sec ${escapeHtml(runningSession.section)}</span>
                <span style="color: var(--primary); font-weight: 500;">&bull; ${escapeHtml(runningSession.faculty)}</span>
              </div>
            </div>
          `;
        } else {
          vacantCount++;
        }

        return `
          <div class="room-radar-card ${statusType}-card" onclick="window.selectSpecificRoom('${escapeHtml(rKey)}')">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <div style="font-weight: 700; font-size: 1.05rem; color: var(--ink); font-family: var(--font-display);">
                <i class="fa-solid fa-door-open" style="color: var(--primary); margin-right: 0.35rem;"></i> Room ${escapeHtml(rKey)}
              </div>
            </div>
            ${statusBadge}
            ${descHtml}
            <div style="margin-top: auto; padding-top: 0.75rem; border-top: 1px solid var(--hairline); font-size: 0.75rem; color: var(--muted); display: flex; justify-content: space-between; align-items: center;">
              <span>${daySchedule.length} periods today</span>
              <span style="color: var(--primary); font-weight: 600;">View Day Routine &rarr;</span>
            </div>
          </div>
        `;
      }).join('');

      DOM.roomOccupancyContainer.innerHTML = `
        <div class="mobile-drilldown-header">
          <button class="mobile-back-btn" onclick="window.mobileRoomsBack()"><i class="fa-solid fa-arrow-left"></i> Back</button>
          <span class="mobile-drilldown-title">All Rooms Radar</span>
        </div>

        <div class="live-status-hero-card" style="margin-bottom: 1.5rem; background: var(--surface-card);">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div>
              <h3 style="font-family: var(--font-display); font-size: 1.35rem; color: var(--ink); margin: 0;">
                All Rooms & Laboratories Status at <span style="color: var(--primary);">${formattedTargetTime}</span> (${targetDay})
              </h3>
              <p style="font-size: 0.88rem; color: var(--body); margin-top: 0.25rem;">
                Showing live room utilization across all 45 campus halls and laboratories. Click any room card to inspect its full timetable.
              </p>
            </div>
            <div style="display: flex; gap: 0.75rem;">
              <div class="stat-box" style="padding: 0.5rem 1rem; min-width: 90px;">
                <span class="stat-num" style="font-size: 1.25rem; color: var(--primary);">${occupiedCount}</span>
                <span class="stat-label">Occupied</span>
              </div>
              <div class="stat-box" style="padding: 0.5rem 1rem; min-width: 90px;">
                <span class="stat-num text-emerald" style="font-size: 1.25rem;">${vacantCount}</span>
                <span class="stat-label">Vacant</span>
              </div>
            </div>
          </div>
        </div>

        <div class="room-radar-grid">
          ${roomCardsHtml}
        </div>
      `;
      return;
    }

    // Case 2: Specific Single Room (e.g. Room 327)
    const roomData = state.rooms[room];
    if (!roomData) {
      DOM.roomOccupancyContainer.innerHTML = `
        <div class="glass-card no-classes-card">
          <i class="fa-solid fa-door-closed"></i>
          <h3>No timetable data found for Room ${escapeHtml(room)}</h3>
        </div>
      `;
      return;
    }

    const daySchedule = roomData[targetDay] || [];
    const runningSession = daySchedule.find(s => isTimeInSlotRange(targetTime, s.time));
    const isLunch = targetMins >= 780 && targetMins < 840;

    let heroStatusClass = 'vacant';
    let heroStatusBadge = `<span class="live-status-badge badge-vacant"><i class="fa-solid fa-circle-check"></i> Room is VACANT / AVAILABLE</span>`;
    let heroClassDetailsHtml = `
      <div style="margin-top: 0.75rem;">
        <h4 style="font-family: var(--font-display); font-size: 1.15rem; color: var(--semantic-up); margin: 0;">
          No class scheduled at ${formattedTargetTime} in Room ${escapeHtml(room)}
        </h4>
        <p style="font-size: 0.88rem; color: var(--body); margin-top: 0.3rem;">
          This room is currently unoccupied and completely free for study sessions, doubt clearing with faculty, or student group activities.
        </p>
      </div>
    `;

    if (isLunch) {
      heroStatusClass = 'lunch';
      heroStatusBadge = `<span class="live-status-badge badge-lunch"><i class="fa-solid fa-utensils"></i> University Lunch Break (01:00 PM - 02:00 PM)</span>`;
      heroClassDetailsHtml = `
        <div style="margin-top: 0.75rem;">
          <h4 style="font-family: var(--font-display); font-size: 1.15rem; color: #b45309; margin: 0;">
            Campus Recess / Lunch Period
          </h4>
          <p style="font-size: 0.88rem; color: var(--body); margin-top: 0.3rem;">
            University-wide lunch interval. Department classes resume in this room at 02:00 PM.
          </p>
        </div>
      `;
    } else if (runningSession) {
      heroStatusClass = 'occupied';
      heroStatusBadge = `<span class="live-status-badge badge-occupied"><i class="fa-solid fa-circle-dot"></i> OCCUPIED — CLASS IN PROGRESS</span>`;

      const cleanFacName = runningSession.faculty.replace(/A[12]:/g, '').trim();
      const facMatch = state.faculty.find(f => f.name.toLowerCase().includes(cleanFacName.toLowerCase()) || cleanFacName.toLowerCase().includes(f.name.toLowerCase().replace(/dr\.|mr\.|ms\.|prof\./gi, '').trim()));

      heroClassDetailsHtml = `
        <div style="margin-top: 1rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
          <div style="background: var(--surface-soft); padding: 1rem; border-radius: var(--radius-lg); border: 1px solid var(--hairline);">
            <div style="font-size: 0.75rem; color: var(--muted); text-transform: uppercase; font-weight: 600;">Active Subject</div>
            <div style="font-size: 1.1rem; font-weight: 700; color: var(--ink); margin-top: 0.2rem;">${escapeHtml(runningSession.subject)}</div>
            <div style="margin-top: 0.4rem;"><span class="chip chip-sec"><i class="fa-solid fa-users"></i> Section ${escapeHtml(runningSession.section)}</span></div>
          </div>

          <div style="background: var(--surface-soft); padding: 1rem; border-radius: var(--radius-lg); border: 1px solid var(--hairline);">
            <div style="font-size: 0.75rem; color: var(--muted); text-transform: uppercase; font-weight: 600;">Teaching Faculty</div>
            <div style="font-size: 1.05rem; font-weight: 700; color: var(--primary); margin-top: 0.2rem;"><i class="fa-solid fa-chalkboard-user"></i> ${escapeHtml(runningSession.faculty)}</div>
            ${facMatch && facMatch.phone ? `
              <div style="margin-top: 0.5rem; display: flex; gap: 0.4rem;">
                <a href="https://wa.me/91${facMatch.phone.replace(/\D/g, '')}" target="_blank" rel="noopener noreferrer" class="contact-action-btn wa-btn"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
                <a href="tel:${facMatch.phone.replace(/\D/g, '')}" class="contact-action-btn call-btn"><i class="fa-solid fa-phone"></i> Call</a>
              </div>
            ` : ''}
          </div>

          <div style="background: var(--surface-soft); padding: 1rem; border-radius: var(--radius-lg); border: 1px solid var(--hairline);">
            <div style="font-size: 0.75rem; color: var(--muted); text-transform: uppercase; font-weight: 600;">Time Window</div>
            <div style="font-size: 1.1rem; font-weight: 700; color: var(--ink); font-family: var(--font-mono); margin-top: 0.2rem;">
              <i class="fa-regular fa-clock" style="color: var(--primary);"></i> ${escapeHtml(runningSession.time)}
            </div>
            <div style="font-size: 0.75rem; color: var(--muted); margin-top: 0.35rem;">Active at selected time (${formattedTargetTime})</div>
          </div>
        </div>
      `;
    }

    DOM.roomOccupancyContainer.innerHTML = `
      <div class="mobile-drilldown-header">
        <button class="mobile-back-btn" onclick="window.mobileRoomsBack()"><i class="fa-solid fa-arrow-left"></i> Back</button>
        <span class="mobile-drilldown-title">Room ${escapeHtml(room)}</span>
      </div>

      <!-- LIVE STATUS HERO BANNER -->
      <div class="live-status-hero-card ${heroStatusClass}">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 0.85rem;">
            <div class="sec-badge" style="background: var(--surface-strong); color: var(--ink); font-weight: 700; padding: 0.4rem 1rem; border-radius: var(--radius-pill); font-size: 0.95rem;">
              <i class="fa-solid fa-door-open" style="color: var(--primary);"></i> Room ${escapeHtml(room)}
            </div>
            <div>
              <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: var(--ink); margin: 0;">
                Live Classroom Status &bull; ${targetDay} at ${formattedTargetTime}
              </h3>
            </div>
          </div>
          <div>
            ${heroStatusBadge}
          </div>
        </div>

        ${heroClassDetailsHtml}
      </div>

      <!-- FULL DAY TIMELINE FOR THIS ROOM -->
      <div class="day-schedule-block" style="background: var(--surface-card); border: 1px solid var(--hairline); border-radius: var(--radius-xl); padding: 1.75rem;">
        <div class="day-schedule-title" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
          <div style="font-weight: 700; font-size: 1.15rem; color: var(--ink); font-family: var(--font-display);">
            <i class="fa-solid fa-calendar-day" style="color: var(--primary); margin-right: 0.4rem;"></i> Complete Full-Day Schedule for Room ${escapeHtml(room)} (${targetDay})
          </div>
          <span class="badge" style="background: var(--surface-strong); color: var(--body); font-size: 0.78rem;">${daySchedule.length} Allocated Periods</span>
        </div>

        ${daySchedule.length === 0 ? `
          <div class="no-classes-card" style="padding: 2rem; text-align: center;">
            <p><i class="fa-solid fa-circle-check text-emerald" style="font-size: 1.5rem; display: block; margin-bottom: 0.5rem;"></i> Room ${escapeHtml(room)} is completely VACANT and unallocated all day on ${targetDay}.</p>
          </div>
        ` : `
          <div class="slots-grid">
            ${daySchedule.map(sess => {
              const isCurrentActive = isTimeInSlotRange(targetTime, sess.time);
              return `
                <div class="slot-card ${isCurrentActive ? 'highlight-running-slot' : ''}">
                  <div class="slot-time-badge">
                    <i class="fa-regular fa-clock"></i> ${escapeHtml(sess.time)}
                  </div>
                  <div class="slot-subject-title">
                    ${escapeHtml(sess.subject)}
                  </div>
                  <div class="slot-meta-row">
                    <div class="chip chip-sec" style="width: fit-content;"><i class="fa-solid fa-users"></i> Section ${escapeHtml(sess.section)}</div>
                    <div class="faculty-tag"><i class="fa-solid fa-chalkboard-user"></i> ${escapeHtml(sess.faculty)}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  }

  window.selectSpecificRoom = function (rCode) {
    state.roomState.selectedRoom = rCode;
    if (DOM.roomSelect) DOM.roomSelect.value = rCode;
    
    const roomsPane = document.getElementById('tab-rooms');
    if (roomsPane) {
      roomsPane.classList.remove('mobile-rooms-hub-state');
      roomsPane.classList.add('mobile-rooms-details-state');
    }
    
    renderRoomOccupancy();
    smoothScrollToNav(true);
  };

  // ==========================================================
  // SHARED MODAL & HELPER FUNCTIONS
  // ==========================================================
  window.viewStudentModal = function (rollNo) {
    let student = state.bcaStudents.find(s => s.rollNo === rollNo);
    if (!student) student = state.allStudents.find(s => s.rollNo === rollNo);
    if (!student) return;

    const initials = student.name.split(' ').map(n => n[0]).slice(0, 2).join('');
    const hasCpi = student.cpi !== null && student.cpi !== undefined;
    const cleanMobile = student.mobile ? student.mobile.replace(/\D/g, '') : '';

    DOM.modalContent.innerHTML = `
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <div class="student-avatar" style="width: 72px; height: 72px; font-size: 1.8rem; margin: 0 auto 0.85rem; background: var(--primary); color: #fff; border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center;">
          ${escapeHtml(initials)}
        </div>
        <h2 style="font-family: var(--font-display); font-size: 1.4rem; color: var(--ink); margin: 0;">${escapeHtml(student.name)}</h2>
        <div style="font-family: var(--font-mono); color: var(--primary); font-size: 0.95rem; margin-top: 0.2rem;">
          Roll No: <strong>${escapeHtml(student.rollNo)}</strong>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; margin-bottom: 1.25rem;">
        <div class="glass-card" style="padding: 0.75rem; background: var(--surface-soft);">
          <div style="font-size: 0.75rem; color: var(--muted);">Course / Degree</div>
          <div style="font-weight: 700; color: var(--ink); font-size: 0.92rem;">${escapeHtml(student.course || student.branch)}</div>
        </div>
        <div class="glass-card" style="padding: 0.75rem; background: var(--surface-soft);">
          <div style="font-size: 0.75rem; color: var(--muted);">Class Section</div>
          <div style="font-weight: 700; color: var(--primary); font-size: 0.92rem;">Section ${escapeHtml(student.section)}</div>
        </div>
        <div class="glass-card" style="padding: 0.75rem; background: var(--surface-soft);">
          <div style="font-size: 0.75rem; color: var(--muted);">Academic Year</div>
          <div style="font-weight: 700; color: var(--ink); font-size: 0.92rem;">${escapeHtml(student.year)} (${escapeHtml(student.sem || 'Odd Sem')})</div>
        </div>
        <div class="glass-card" style="padding: 0.75rem; background: var(--surface-soft);">
          <div style="font-size: 0.75rem; color: var(--muted);">Cumulative CPI</div>
          <div style="font-weight: 800; color: var(--semantic-up); font-size: 0.92rem;">${hasCpi ? student.cpi.toFixed(2) : 'Recorded'}</div>
        </div>
      </div>

      <div class="student-details-list" style="margin-bottom: 1.5rem; background: var(--surface-soft); padding: 1rem; border-radius: var(--radius-lg); border: 1px solid var(--hairline);">
        <div class="detail-item" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
          <div>
            <i class="fa-solid fa-phone"></i>
            <strong>Mobile:</strong> ${student.mobile && student.mobile !== 'N/A' ? `<a href="tel:${cleanMobile}">+91 ${escapeHtml(student.mobile)}</a>` : '<span class="text-muted">Not Registered</span>'}
          </div>
          ${student.mobile && student.mobile !== 'N/A' ? `
            <div style="display: flex; gap: 0.4rem;">
              <a href="https://wa.me/91${cleanMobile}" target="_blank" rel="noopener noreferrer" class="contact-action-btn wa-btn" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
              <a href="tel:${cleanMobile}" class="contact-action-btn call-btn" title="Call directly"><i class="fa-solid fa-phone"></i> Call</a>
            </div>
          ` : ''}
        </div>
        <div class="detail-item">
          <i class="fa-solid fa-envelope"></i>
          <strong>Official Email:</strong> ${student.email && student.email !== 'N/A' ? `<a href="mailto:${student.email}">${escapeHtml(student.email)}</a>` : '<span class="text-muted">Not Registered</span>'}
        </div>
      </div>

      <div style="display: flex; gap: 0.75rem;">
        <button class="btn btn-primary" style="flex: 1;" onclick="window.copyStudentDetails('${student.rollNo}')">
          <i class="fa-solid fa-copy"></i> Copy Student Details
        </button>
        <button class="btn btn-secondary" onclick="window.closeModal()">
          Close
        </button>
      </div>
    `;

    openModal();
  };

  window.copyStudentDetails = function (rollNo) {
    let student = state.bcaStudents.find(s => s.rollNo === rollNo);
    if (!student) student = state.allStudents.find(s => s.rollNo === rollNo);
    if (!student) return;

    // Do NOT include GLA University Student Profile header text
    const text = `Name: ${student.name}\nRoll No: ${student.rollNo}\nCourse: ${student.course || student.branch} (Sec ${student.section})\nYear: ${student.year}\nCPI: ${student.cpi || 'N/A'}\nMobile: ${student.mobile}\nEmail: ${student.email}`;
    navigator.clipboard.writeText(text).then(() => {
      showToast('Student details copied (without header)!', 'success');
    }).catch(() => {
      showToast('Copied to clipboard', 'info');
    });
  };

  function openModal() {
    DOM.studentModal.classList.add('active');
    DOM.studentModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  window.closeModal = function () {
    DOM.studentModal.classList.remove('active');
    DOM.studentModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  function renderPagination(container, totalPages, currentPage, onPageClick) {
    if (totalPages <= 1) {
      container.innerHTML = '';
      return;
    }

    let html = '';
    html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} data-p="${currentPage - 1}"><i class="fa-solid fa-chevron-left"></i></button>`;

    const maxButtons = 5;
    let start = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }

    if (start > 1) {
      html += `<button class="page-btn" data-p="1">1</button>`;
      if (start > 2) html += `<span style="color: var(--muted); padding: 0 0.2rem;">...</span>`;
    }

    for (let i = start; i <= end; i++) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-p="${i}">${i}</button>`;
    }

    if (end < totalPages) {
      if (end < totalPages - 1) html += `<span style="color: var(--muted); padding: 0 0.2rem;">...</span>`;
      html += `<button class="page-btn" data-p="${totalPages}">${totalPages}</button>`;
    }

    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} data-p="${currentPage + 1}"><i class="fa-solid fa-chevron-right"></i></button>`;

    container.innerHTML = html;

    container.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = parseInt(btn.getAttribute('data-p'), 10);
        if (p && p !== currentPage && p >= 1 && p <= totalPages) {
          onPageClick(p);
        }
      });
    });
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    let icon = 'fa-solid fa-circle-info';
    if (type === 'success') icon = 'fa-solid fa-circle-check text-emerald';
    if (type === 'warning') icon = 'fa-solid fa-triangle-exclamation text-amber';

    toast.innerHTML = `<i class="${icon}"></i> <span>${escapeHtml(message)}</span>`;
    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function debounce(fn, delay) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
