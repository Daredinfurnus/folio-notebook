(() => {
  'use strict';

  const STORAGE_KEY = 'notebook_todo_v1';
  const ACCOUNTS_KEY = 'folio_accounts_v1';
  const CLOUD_STORAGE_KEY = 'folio_cloud_v1';
  const AI_KEY_STORAGE = 'folio_ai_key_v1';
  const DB_NAME = 'folio_media_v1';
  const DB_STORE = 'photos';
  const MOODS = ['☀️', '🌤️', '🌧️', '🌙', '☕', '✨'];
  const PROMPTS = [
    {
      title: 'Daily Focus',
      text: 'Focus on one meaningful step at a time—clarity grows as you write it down.'
    },
    {
      title: 'Momentum Check',
      text: 'What is the smallest next action that would make this task feel lighter?'
    },
    {
      title: 'Quiet Reflection',
      text: 'Notice what went smoothly today before turning to the next page.'
    },
    {
      title: 'Unblocking',
      text: 'If you hit friction here, what question or resource would help you move forward?'
    },
    {
      title: 'Future Note',
      text: 'Write down one insight you will be glad to read when you flip back to this page.'
    },
    {
      title: 'Fresh Start',
      text: 'A blank page asks for honest effort, not perfection.'
    },
    {
      title: 'Steady Pace',
      text: 'Small, unhurried progress today builds quiet confidence for tomorrow.'
    },
    {
      title: 'Clear Priorities',
      text: 'When everything feels urgent, choose the single task that brings the most calm.'
    },
    {
      title: 'Evening Pause',
      text: 'Name one thing you finished today that felt harder before you began.'
    },
    {
      title: 'Creative Spark',
      text: 'Capture rough ideas while they are warm; polish can wait for a later draft.'
    },
    {
      title: 'Deep Attention',
      text: 'Give this page twenty uninterrupted minutes and see how much shifts.'
    },
    {
      title: 'Gentle Reset',
      text: 'Crossing one line off your list clears space in your mind for what matters next.'
    },
    {
      title: 'Curiosity',
      text: 'Treat obstacles on this page as clues rather than stop signs.'
    },
    {
      title: 'Intentional Living',
      text: 'Notice where your energy feels strongest today and lean into that rhythm.'
    },
    {
      title: 'Mindful Detail',
      text: 'Slow down enough to enjoy doing one ordinary task thoughtfully.'
    },
    {
      title: 'Simplicity',
      text: 'If a step feels overwhelming, split it in half until it looks effortless.'
    },
    {
      title: 'Gratitude Note',
      text: 'Jot down one small moment or person that made today easier.'
    },
    {
      title: 'Perspective',
      text: 'A week from now, what will you be proud you started today?'
    },
    {
      title: 'Craftsmanship',
      text: 'Care shows up in the quiet details no one else asked you to polish.'
    },
    {
      title: 'Breathe & Begin',
      text: 'You do not need the whole map—just the next honest line on the page.'
    },
    {
      title: 'Boundary Check',
      text: 'Saying no to one distraction protects your focus for what belongs here.'
    },
    {
      title: 'Learning Curve',
      text: 'Every unfamiliar step is simply skill-building in disguise.'
    },
    {
      title: 'Anchor Thought',
      text: 'Leave your future self a clear stopping point so picking this back up feels easy.'
    },
    {
      title: 'Lightness',
      text: 'Progress rarely looks dramatic; most breakthroughs feel like one calm checkmark.'
    },
    {
      title: 'Field Note',
      text: 'Write what actually happened today, not just what you hoped to finish.'
    },
    {
      title: 'Open Margin',
      text: 'Leave a little breathing room in your schedule for unexpected good news.'
    },
    {
      title: 'Follow-Through',
      text: 'Finishing the final ten percent turns good intentions into real relief.'
    },
    {
      title: 'Quiet Pride',
      text: 'Acknowledge the effort behind this page, even if the outcome is still unfolding.'
    },
    {
      title: 'Clarity on Paper',
      text: 'Thoughts feel heavy in your head and manageable once they sit on ruled lines.'
    },
    {
      title: 'Midday Check-In',
      text: 'How are you feeling right now, and what kind of pace does the rest of the day need?'
    },
    {
      title: 'Patience',
      text: 'Meaningful work ripens across several pages, not in a single sitting.'
    },
    {
      title: 'Direction Over Speed',
      text: 'Moving thoughtfully in the right direction beats rushing in circles.'
    },
    {
      title: 'Tiny Win',
      text: 'Celebrate the small step you crossed off—consistency is built out of ordinary days.'
    },
    {
      title: 'Letting Go',
      text: 'If something on this list no longer fits your goals, give yourself permission to drop it.'
    },
    {
      title: 'Evening Unwind',
      text: 'Set this notebook down knowing tomorrow has its own fresh pages waiting.'
    },
    {
      title: 'Stillness',
      text: 'A calm workspace and a single open page are often enough to begin.'
    }
  ];

  function pickUnusedPromptIndex(tasksList, excludeIndex = -1) {
    const counts = new Array(PROMPTS.length).fill(0);
    (tasksList || []).forEach((t) => {
      if (Number.isInteger(t.promptIndex)) {
        const idx = ((t.promptIndex % PROMPTS.length) + PROMPTS.length) % PROMPTS.length;
        counts[idx] += 1;
      }
    });

    let minCount = Infinity;
    for (let i = 0; i < PROMPTS.length; i += 1) {
      if (i !== excludeIndex && counts[i] < minCount) {
        minCount = counts[i];
      }
    }

    const candidates = [];
    for (let i = 0; i < PROMPTS.length; i += 1) {
      if (i !== excludeIndex && counts[i] === minCount) {
        candidates.push(i);
      }
    }
    if (candidates.length === 0) return 0;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function toLocalISODate(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(days, baseDate = new Date()) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + days);
    return toLocalISODate(d);
  }

  function createId(prefix = 'id') {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function normalizeStep(step) {
    return {
      id: step.id || createId('step'),
      text: typeof step.text === 'string' ? step.text : '',
      done: Boolean(step.done)
    };
  }

  function normalizeTask(task) {
    return {
      id: task.id || createId('task'),
      listId: task.listId,
      title: typeof task.title === 'string' ? task.title : 'Untitled task',
      note: typeof task.note === 'string' ? task.note : '',
      steps: Array.isArray(task.steps) ? task.steps.map(normalizeStep) : [],
      priority: ['high', 'medium', 'low'].includes(task.priority) ? task.priority : 'medium',
      dueDate: typeof task.dueDate === 'string' ? task.dueDate : '',
      completed: Boolean(task.completed),
      createdAt: typeof task.createdAt === 'number' ? task.createdAt : Date.now(),
      completedAt: task.completedAt || null,
      journal: typeof task.journal === 'string' ? task.journal : '',
      journalUpdatedAt: task.journalUpdatedAt || null,
      location: typeof task.location === 'string' ? task.location : '',
      moodIndex: Number.isInteger(task.moodIndex) ? task.moodIndex : 0,
      promptIndex: Number.isInteger(task.promptIndex) ? task.promptIndex : 0,
      customPrompt: task.customPrompt && typeof task.customPrompt.text === 'string' ? task.customPrompt : null,
      promptLiked: Boolean(task.promptLiked),
      sticker: typeof task.sticker === 'string' ? task.sticker : '',
      photoId: typeof task.photoId === 'string' ? task.photoId : '',
      photoCaption: typeof task.photoCaption === 'string' ? task.photoCaption : '',
      pinned: Boolean(task.pinned),
      sketchData: typeof task.sketchData === 'string' ? task.sketchData : '',
      isAutoDraft: Boolean(task.isAutoDraft)
    };
  }

  function isTaskPageBlank(task) {
    if (!task) return true;
    return (
      !(task.title || '').trim() &&
      !(task.note || '').trim() &&
      !(task.journal || '').trim() &&
      !(task.location || '').trim() &&
      (!Array.isArray(task.steps) || task.steps.length === 0) &&
      !task.completed &&
      !task.photoId &&
      !task.sticker &&
      !task.sketchData
    );
  }

  function cleanupDraftBlankPage(exceptTaskId = null) {
    let removed = false;
    state.tasks = state.tasks.filter((t) => {
      if (t.id !== exceptTaskId && t.isAutoDraft && isTaskPageBlank(t)) {
        removed = true;
        return false;
      }
      return true;
    });
    if (removed) saveState();
    return removed;
  }

  const COVER_PALETTES = {
    crimson: { outer: '#f8f6f2', inner: '#eae6de', border: 'rgba(24, 22, 22, 0.16)', accent: '#c41828', dark: false },
    sky: { outer: '#b8ddfb', inner: '#9bc8f0', border: 'rgba(114, 166, 214, 0.5)', accent: '#1b62a8', dark: false },
    sage: { outer: '#c5dec9', inner: '#9ec4a6', border: 'rgba(96, 146, 108, 0.45)', accent: '#3b6e52', dark: false },
    leather: { outer: '#d7b28a', inner: '#b88b5e', border: 'rgba(130, 88, 49, 0.45)', accent: '#a85432', dark: false },
    rose: { outer: '#f2ccd4', inner: '#dfa6b2', border: 'rgba(182, 108, 124, 0.45)', accent: '#b03854', dark: false },
    charcoal: { outer: '#4b525d', inner: '#333942', border: 'rgba(30, 35, 42, 0.7)', accent: '#c41b2c', dark: true },
    linen: { outer: '#f7f3ee', inner: '#dfd6cb', border: 'rgba(107, 98, 91, 0.35)', accent: '#6b625b', dark: false },
    archivist: { outer: '#5c6356', inner: '#454b41', border: 'rgba(196, 164, 124, 0.45)', accent: '#755630', dark: true },
    sandstone: { outer: '#d3b89e', inner: '#b89a7e', border: 'rgba(138, 110, 87, 0.45)', accent: '#7d614b', dark: false },
    driedrose: { outer: '#cfaaa2', inner: '#b08980', border: 'rgba(235, 215, 210, 0.4)', accent: '#964e47', dark: false },
    botanical: { outer: '#d8dcd6', inner: '#bcc3b8', border: 'rgba(96, 108, 56, 0.45)', accent: '#586431', dark: false },
    poet: { outer: '#a3b8d1', inner: '#849cb9', border: 'rgba(74, 59, 50, 0.35)', accent: '#466487', dark: false },
    cobalt: { outer: '#2c4c77', inner: '#1a3150', border: 'rgba(255, 255, 255, 0.22)', accent: '#c52230', dark: true },
    matcha: { outer: '#cfe1b9', inner: '#afc994', border: 'rgba(113, 131, 85, 0.42)', accent: '#566b3c', dark: false },
    terracotta: { outer: '#e07a5f', inner: '#c45f45', border: 'rgba(244, 241, 222, 0.35)', accent: '#b54428', dark: false },
    lavender: { outer: '#d8ccf0', inner: '#bfaee0', border: 'rgba(94, 75, 139, 0.35)', accent: '#5e4b8b', dark: false },
    espresso: { outer: '#463026', inner: '#2e1e17', border: 'rgba(212, 175, 55, 0.42)', accent: '#85630f', dark: true },
    nordic: { outer: '#eef3f7', inner: '#cfdbe4', border: 'rgba(43, 76, 101, 0.25)', accent: '#2b4c65', dark: false }
  };

  function createStarterState() {
    const personalId = 'list_personal';
    const workId = 'list_work';
    const groceriesId = 'list_groceries';
    const now = Date.now();
    const today = toLocalISODate();
    const firstTaskId = createId('task');

    return {
      notebookName: 'All Lists',
      notebookTopic: '',
      onboarded: false,
      activeListFilter: 'all',
      currentTaskId: firstTaskId,
      activityDates: [today],
      soundEnabled: true,
      quotePoolVersion: 2,
      themeVersion: 2,
      theme: { cover: 'crimson', paper: 'ruled' },
      lists: [
        { id: personalId, name: 'Personal', color: '#b84a39', createdAt: now - 3000 },
        { id: workId, name: 'Work', color: '#355c7d', createdAt: now - 2000 },
        { id: groceriesId, name: 'Groceries', color: '#3b6e52', createdAt: now - 1000 }
      ],
      tasks: [
        normalizeTask({
          id: firstTaskId,
          listId: workId,
          title: 'Review quarterly project roadmap',
          note: 'Keep milestone owners aligned before Friday.',
          steps: [
            { id: createId('step'), text: 'Check milestone dates', done: true },
            { id: createId('step'), text: 'Confirm design handoff', done: false },
            { id: createId('step'), text: 'Share summary notes with team', done: false }
          ],
          priority: 'high',
          dueDate: today,
          completed: false,
          createdAt: now - 40000,
          journal: 'Started mapping out Q1 priorities this morning. Breaking the roadmap into smaller checkable steps already makes the week feel lighter.',
          journalUpdatedAt: now - 15000,
          location: 'Home Desk',
          moodIndex: 0,
          promptIndex: 0,
          sticker: '🎯 Priority'
        }),
        normalizeTask({
          id: createId('task'),
          listId: personalId,
          title: 'Schedule dentist checkup',
          note: 'Ask for a morning slot next week.',
          steps: [
            { id: createId('step'), text: 'Find clinic phone number', done: true },
            { id: createId('step'), text: 'Confirm Tuesday availability', done: false }
          ],
          priority: 'medium',
          dueDate: addDaysISO(3),
          completed: false,
          createdAt: now - 30000,
          journal: 'Reminder to keep Tuesday mornings open for errands and appointments.',
          journalUpdatedAt: now - 12000,
          location: 'Study',
          moodIndex: 1,
          promptIndex: 1
        }),
        normalizeTask({
          id: createId('task'),
          listId: groceriesId,
          title: 'Pick up fresh coffee beans and sourdough',
          note: 'Medium roast whole beans + olive oil.',
          steps: [
            { id: createId('step'), text: 'Whole coffee beans', done: true },
            { id: createId('step'), text: 'Sourdough loaf', done: true }
          ],
          priority: 'low',
          dueDate: today,
          completed: true,
          createdAt: now - 10000,
          completedAt: now - 5000,
          journal: 'Stopped by the bakery on the walk back—fresh air helped reset my focus.',
          journalUpdatedAt: now - 4000,
          location: 'Corner Bakery',
          moodIndex: 4,
          promptIndex: 2,
          sticker: '☕ Coffee Break'
        })
      ]
    };
  }

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (!raw) return { currentUserId: null, users: [] };
      const parsed = JSON.parse(raw);
      return {
        currentUserId: parsed.currentUserId || null,
        users: Array.isArray(parsed.users) ? parsed.users : []
      };
    } catch {
      return { currentUserId: null, users: [] };
    }
  }

  function saveAccounts() {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }

  const accounts = loadAccounts();

  function getActiveUser() {
    if (!accounts.currentUserId) return null;
    return accounts.users.find((u) => u.id === accounts.currentUserId) || null;
  }

  function getActiveStorageKey() {
    const user = getActiveUser();
    return user ? `notebook_todo_user_${user.id}` : STORAGE_KEY;
  }

  async function hashPassword(password, salt) {
    const input = `${salt}:${password}`;
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const bytes = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function loadState(storageKey = getActiveStorageKey()) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return createStarterState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.lists) || !Array.isArray(parsed.tasks)) {
        return createStarterState();
      }
      const tasks = parsed.tasks.map(normalizeTask);
      if ((parsed.quotePoolVersion || 0) < 2) {
        const seenPrompts = new Set();
        tasks.forEach((t) => {
          const normalizedIdx = ((t.promptIndex % PROMPTS.length) + PROMPTS.length) % PROMPTS.length;
          if (seenPrompts.has(normalizedIdx)) {
            t.promptIndex = pickUnusedPromptIndex(tasks, normalizedIdx);
          } else {
            t.promptIndex = normalizedIdx;
          }
          seenPrompts.add(t.promptIndex);
        });
      }
      const isUpgradedTheme = parsed.themeVersion >= 2;
      return {
        notebookName: typeof parsed.notebookName === 'string' ? parsed.notebookName : 'All Lists',
        notebookTopic: typeof parsed.notebookTopic === 'string' ? parsed.notebookTopic : '',
        onboarded: Boolean(parsed.onboarded),
        activeListFilter: typeof parsed.activeListFilter === 'string' ? parsed.activeListFilter : 'all',
        currentTaskId: parsed.currentTaskId || (tasks[0]?.id ?? null),
        activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [toLocalISODate()],
        soundEnabled: parsed.soundEnabled !== false,
        quotePoolVersion: 2,
        themeVersion: 2,
        theme: {
          cover: isUpgradedTheme ? (parsed.theme?.cover || 'crimson') : 'crimson',
          paper: parsed.theme?.paper || 'ruled',
          font: parsed.theme?.font || 'serif',
          spine: parsed.theme?.spine || 'classic'
        },
        primaryBookTheme: parsed.primaryBookTheme || null,
        sealedDates: Array.isArray(parsed.sealedDates) ? parsed.sealedDates : [],
        timetables: parsed.timetables && typeof parsed.timetables === 'object' ? parsed.timetables : {},
        lists: parsed.lists,
        tasks
      };
    } catch {
      return createStarterState();
    }
  }

  function loadCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_STORAGE_KEY);
      return raw ? JSON.parse(raw) : { url: '', key: '', session: null };
    } catch {
      return { url: '', key: '', session: null };
    }
  }

  let state = loadState();
  const cloud = loadCloudConfig();
  const todayObj = new Date();
  const uiState = {
    mode: 'shelf', // 'shelf' | 'notebook' | 'calendar'
    authTab: 'signin', // 'signin' | 'signup'
    search: '',
    status: 'all',
    priority: 'all',
    selectedSwatch: '#b84a39',
    confirmDeleteList: false,
    isFlipping: false,
    isAnimatingBook: false,
    shelfIndex: 0,
    justAddedShelfBookId: null,
    calYear: todayObj.getFullYear(),
    calMonth: todayObj.getMonth(),
    selectedCalDate: toLocalISODate(todayObj)
  };

  let deleteListTimer = null;
  let flipMidTimer = null;
  let flipEndTimer = null;
  let toastTimer = null;
  let audioCtx = null;
  let masterGainNode = null;
  let hasUserAudioGesture = false;
  let photoRenderToken = 0;

  function markAudioGesture() {
    hasUserAudioGesture = true;
  }
  document.addEventListener('pointerdown', markAudioGesture, { once: true, capture: true });
  document.addEventListener('keydown', markAudioGesture, { once: true, capture: true });

  const el = {
    authLanding: document.getElementById('authLanding'),
    authHeroBook: document.getElementById('authHeroBook'),
    heroBookTitle: document.getElementById('heroBookTitle'),
    heroBookSub: document.getElementById('heroBookSub'),
    heroPagePaperLabel: document.getElementById('heroPagePaperLabel'),
    heroPageTitle: document.getElementById('heroPageTitle'),
    heroPageNote: document.getElementById('heroPageNote'),
    landingAuthCard: document.getElementById('landingAuthCard'),
    landingAuthError: document.getElementById('landingAuthError'),
    landingTabSignIn: document.getElementById('landingTabSignIn'),
    landingTabSignUp: document.getElementById('landingTabSignUp'),
    landingAuthForm: document.getElementById('landingAuthForm'),
    landingNameField: document.getElementById('landingNameField'),
    landingNameInput: document.getElementById('landingNameInput'),
    landingEmailInput: document.getElementById('landingEmailInput'),
    landingPasswordInput: document.getElementById('landingPasswordInput'),
    landingAuthSubmitBtn: document.getElementById('landingAuthSubmitBtn'),
    continueGuestBtn: document.getElementById('continueGuestBtn'),

    onboardNameCard: document.getElementById('onboardNameCard'),
    onboardNameForm: document.getElementById('onboardNameForm'),
    onboardNameInput: document.getElementById('onboardNameInput'),
    onboardTopicInput: document.getElementById('onboardTopicInput'),
    topicChips: document.getElementById('topicChips'),
    skipOnboardBtn: document.getElementById('skipOnboardBtn'),

    onboardCustomCard: document.getElementById('onboardCustomCard'),
    onboardCoverGroup: document.getElementById('onboardCoverGroup'),
    onboardCoverChoices: document.getElementById('onboardCoverChoices'),
    onboardPaperGroup: document.getElementById('onboardPaperGroup'),
    onboardPaperSelect: document.getElementById('onboardPaperSelect'),
    onboardFontSelect: document.getElementById('onboardFontSelect'),
    onboardBackBtn: document.getElementById('onboardBackBtn'),
    tailorFinishBtn: document.getElementById('tailorFinishBtn'),

    modeShelfBtn: document.getElementById('modeShelfBtn'),
    modeNotebookBtn: document.getElementById('modeNotebookBtn'),
    modeCalendarBtn: document.getElementById('modeCalendarBtn'),
    modeTimetableBtn: document.getElementById('modeTimetableBtn'),
    openRailBtn: document.getElementById('openRailBtn'),
    railBackdrop: document.getElementById('railBackdrop'),
    pageRail: document.getElementById('pageRail'),
    railCount: document.getElementById('railCount'),
    pageRailList: document.getElementById('pageRailList'),
    renameListBtn: document.getElementById('renameListBtn'),
    deleteListBtn: document.getElementById('deleteListBtn'),

    shelfStage: document.getElementById('shelfStage'),
    shelfActiveTitle: document.getElementById('shelfActiveTitle'),
    shelfActiveCount: document.getElementById('shelfActiveCount'),
    shelfPrevBtn: document.getElementById('shelfPrevBtn'),
    shelfNextBtn: document.getElementById('shelfNextBtn'),
    shelfTrack: document.getElementById('shelfTrack'),
    shelfThemeBtn: document.getElementById('shelfThemeBtn'),
    shelfOpenBookBtn: document.getElementById('shelfOpenBookBtn'),
    shelfNewListBtn: document.getElementById('shelfNewListBtn'),
    bookFlipStage: document.getElementById('bookFlipStage'),
    bookFlipCover: document.getElementById('bookFlipCover'),
    binderCover: document.getElementById('binderCover'),
    crumpleBall: document.getElementById('crumpleBall'),

    listMenuBtn: document.getElementById('listMenuBtn'),
    activeListDot: document.getElementById('activeListDot'),
    activeListLabel: document.getElementById('activeListLabel'),
    listPopover: document.getElementById('listPopover'),
    listTabsNav: document.getElementById('listTabsNav'),
    newListBtn: document.getElementById('newListBtn'),
    newListForm: document.getElementById('newListForm'),
    newListNameInput: document.getElementById('newListNameInput'),
    newListSwatches: document.getElementById('newListSwatches'),
    cancelNewListBtn: document.getElementById('cancelNewListBtn'),

    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    filterMenuBtn: document.getElementById('filterMenuBtn'),
    filterActiveDot: document.getElementById('filterActiveDot'),
    filterPopover: document.getElementById('filterPopover'),
    statusFilterSelect: document.getElementById('statusFilterSelect'),
    priorityFilterSelect: document.getElementById('priorityFilterSelect'),
    newTaskPageBtn: document.getElementById('newTaskPageBtn'),
    accountBtn: document.getElementById('accountBtn'),
    accountAvatar: document.getElementById('accountAvatar'),
    accountLabel: document.getElementById('accountLabel'),
    themeBtn: document.getElementById('themeBtn'),
    fontChoices: document.getElementById('fontChoices'),
    spineChoices: document.getElementById('spineChoices'),
    reopenSetupBtn: document.getElementById('reopenSetupBtn'),
    aiAssistBtn: document.getElementById('aiAssistBtn'),
    aiAssistPopover: document.getElementById('aiAssistPopover'),
    aiBreakStepsBtn: document.getElementById('aiBreakStepsBtn'),
    aiTailorQuoteBtn: document.getElementById('aiTailorQuoteBtn'),
    aiCoachJournalBtn: document.getElementById('aiCoachJournalBtn'),
    aiSetupWizardBtn: document.getElementById('aiSetupWizardBtn'),
    moreMenuBtn: document.getElementById('moreMenuBtn'),
    morePopover: document.getElementById('morePopover'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundStatusLabel: document.getElementById('soundStatusLabel'),
    printSpreadBtn: document.getElementById('printSpreadBtn'),
    syncBtn: document.getElementById('syncBtn'),
    cmdPaletteBtn: document.getElementById('cmdPaletteBtn'),
    syncDot: document.getElementById('syncDot'),
    syncPillLabel: document.getElementById('syncPillLabel'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    importFileInput: document.getElementById('importFileInput'),

    binderSpread: document.getElementById('binderSpread'),
    calendarSpread: document.getElementById('calendarSpread'),
    flipOverlay: document.getElementById('flipOverlay'),
    moodToggleBtn: document.getElementById('moodToggleBtn'),
    moodIcon: document.getElementById('moodIcon'),
    pageDayLabel: document.getElementById('pageDayLabel'),
    pageDateLabel: document.getElementById('pageDateLabel'),
    pageCounter: document.getElementById('pageCounter'),
    deleteTaskPageBtn: document.getElementById('deleteTaskPageBtn'),

    leftTaskContent: document.getElementById('leftTaskContent'),
    leftEmptyState: document.getElementById('leftEmptyState'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    emptyNewPageBtn: document.getElementById('emptyNewPageBtn'),

    taskCheckBtn: document.getElementById('taskCheckBtn'),
    taskTitleInput: document.getElementById('taskTitleInput'),
    taskStatusHint: document.getElementById('taskStatusHint'),
    taskListSelect: document.getElementById('taskListSelect'),
    taskPrioritySelect: document.getElementById('taskPrioritySelect'),
    taskDueInput: document.getElementById('taskDueInput'),
    subprogressLabel: document.getElementById('subprogressLabel'),
    subprogressFill: document.getElementById('subprogressFill'),
    subchecklistList: document.getElementById('subchecklistList'),
    addStepForm: document.getElementById('addStepForm'),
    newStepInput: document.getElementById('newStepInput'),
    taskNoteInput: document.getElementById('taskNoteInput'),

    weekStrip: document.getElementById('weekStrip'),
    streakLabel: document.getElementById('streakLabel'),
    streakSub: document.getElementById('streakSub'),

    promptTitle: document.getElementById('promptTitle'),
    promptText: document.getElementById('promptText'),
    journalTimeStamp: document.getElementById('journalTimeStamp'),
    nextPromptBtn: document.getElementById('nextPromptBtn'),
    likePromptBtn: document.getElementById('likePromptBtn'),
    copyPromptBtn: document.getElementById('copyPromptBtn'),

    uploadPhotoBtn: document.getElementById('uploadPhotoBtn'),
    photoFileInput: document.getElementById('photoFileInput'),
    toggleStickerPickerBtn: document.getElementById('toggleStickerPickerBtn'),
    stickerPicker: document.getElementById('stickerPicker'),
    pageStickerBadge: document.getElementById('pageStickerBadge'),
    pageStickerIcon: document.getElementById('pageStickerIcon'),
    clearStickerBtn: document.getElementById('clearStickerBtn'),
    polaroidCard: document.getElementById('polaroidCard'),
    polaroidImg: document.getElementById('polaroidImg'),
    polaroidCaptionInput: document.getElementById('polaroidCaptionInput'),
    removePhotoBtn: document.getElementById('removePhotoBtn'),

    journalTextarea: document.getElementById('journalTextarea'),
    locationInput: document.getElementById('locationInput'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageCornerPrev: document.getElementById('pageCornerPrev'),
    pageCornerNext: document.getElementById('pageCornerNext'),
    dragFlipSheet: document.getElementById('dragFlipSheet'),
    pinRibbonBtn: document.getElementById('pinRibbonBtn'),
    focusTimerBtn: document.getElementById('focusTimerBtn'),
    focusModeBtn: document.getElementById('focusModeBtn'),
    focusTimerLabel: document.getElementById('focusTimerLabel'),
    toggleSketchBtn: document.getElementById('toggleSketchBtn'),
    marginSketchWrap: document.getElementById('marginSketchWrap'),
    marginSketchCanvas: document.getElementById('marginSketchCanvas'),
    clearSketchBtn: document.getElementById('clearSketchBtn'),

    // Calendar elements
    wallCalSheet: document.getElementById('wallCalSheet'),
    prevMonthBtn: document.getElementById('prevMonthBtn'),
    nextMonthBtn: document.getElementById('nextMonthBtn'),
    calendarMonthTitle: document.getElementById('calendarMonthTitle'),
    calendarYearLabel: document.getElementById('calendarYearLabel'),
    calendarGrid: document.getElementById('calendarGrid'),
    selectedDayCaption: document.getElementById('selectedDayCaption'),
    selectedDayList: document.getElementById('selectedDayList'),
    statTotalTasks: document.getElementById('statTotalTasks'),
    statCompletedTasks: document.getElementById('statCompletedTasks'),
    statJournalCount: document.getElementById('statJournalCount'),
    statStreak: document.getElementById('statStreak'),
    weeklyDigestContent: document.getElementById('weeklyDigestContent'),
    copyWeeklyDigestBtn: document.getElementById('copyWeeklyDigestBtn'),
    wrapUpTodayBtn: document.getElementById('wrapUpTodayBtn'),
    wrapUpBanner: document.getElementById('wrapUpBanner'),
    wrapUpSummaryText: document.getElementById('wrapUpSummaryText'),
    carryTomorrowBtn: document.getElementById('carryTomorrowBtn'),
    backToNotebookBtn: document.getElementById('backToNotebookBtn'),

    // Lightbox & Command Palette
    polaroidLightbox: document.getElementById('polaroidLightbox'),
    closeLightboxBtn: document.getElementById('closeLightboxBtn'),
    lightboxImg: document.getElementById('lightboxImg'),
    lightboxCaption: document.getElementById('lightboxCaption'),
    lightboxDate: document.getElementById('lightboxDate'),
    commandPaletteDialog: document.getElementById('commandPaletteDialog'),
    paletteSearchInput: document.getElementById('paletteSearchInput'),
    closePaletteBtn: document.getElementById('closePaletteBtn'),
    paletteResults: document.getElementById('paletteResults'),

    // Timetable elements
    timetableStage: document.getElementById('timetableStage'),
    timetableSheet: document.getElementById('timetableSheet'),
    ttWeekendToggle: document.getElementById('ttWeekendToggle'),
    ttAiFillBtn: document.getElementById('ttAiFillBtn'),
    ttAddBlockBtn: document.getElementById('ttAddBlockBtn'),
    ttTitleInput: document.getElementById('ttTitleInput'),
    ttSubtitleInput: document.getElementById('ttSubtitleInput'),
    ttBoard: document.getElementById('ttBoard'),
    ttHeaderRow: document.getElementById('ttHeaderRow'),
    ttTimeAxis: document.getElementById('ttTimeAxis'),
    ttGrid: document.getElementById('ttGrid'),
    ttNowLine: document.getElementById('ttNowLine'),
    ttNowBadge: document.getElementById('ttNowBadge'),
    ttLegendRow: document.getElementById('ttLegendRow'),
    ttBlockDialog: document.getElementById('ttBlockDialog'),
    ttBlockDialogTitle: document.getElementById('ttBlockDialogTitle'),
    ttBlockForm: document.getElementById('ttBlockForm'),
    ttBlockTitleInput: document.getElementById('ttBlockTitleInput'),
    ttBlockSubInput: document.getElementById('ttBlockSubInput'),
    ttStartSelect: document.getElementById('ttStartSelect'),
    ttEndSelect: document.getElementById('ttEndSelect'),
    ttWeekdaysPresetBtn: document.getElementById('ttWeekdaysPresetBtn'),
    ttDayChips: document.getElementById('ttDayChips'),
    ttToneChips: document.getElementById('ttToneChips'),
    ttDeleteBlockBtn: document.getElementById('ttDeleteBlockBtn'),
    ttCancelBlockBtn: document.getElementById('ttCancelBlockBtn'),

    // Dialogs
    renameListDialog: document.getElementById('renameListDialog'),
    renameListForm: document.getElementById('renameListForm'),
    renameListInput: document.getElementById('renameListInput'),
    cancelRenameBtn: document.getElementById('cancelRenameBtn'),

    themeDialog: document.getElementById('themeDialog'),
    coverChoices: document.getElementById('coverChoices'),
    paperChoices: document.getElementById('paperChoices'),
    closeThemeDialogBtn: document.getElementById('closeThemeDialogBtn'),

    syncDialog: document.getElementById('syncDialog'),
    authErrorBanner: document.getElementById('authErrorBanner'),
    localAuthView: document.getElementById('localAuthView'),
    localProfileView: document.getElementById('localProfileView'),
    authTabSignIn: document.getElementById('authTabSignIn'),
    authTabSignUp: document.getElementById('authTabSignUp'),
    localAuthForm: document.getElementById('localAuthForm'),
    authNameField: document.getElementById('authNameField'),
    authNameInput: document.getElementById('authNameInput'),
    authEmailInput: document.getElementById('authEmailInput'),
    authPasswordInput: document.getElementById('authPasswordInput'),
    authSubmitBtn: document.getElementById('authSubmitBtn'),
    profileAvatarLg: document.getElementById('profileAvatarLg'),
    profileNameText: document.getElementById('profileNameText'),
    profileEmailText: document.getElementById('profileEmailText'),
    localSignOutBtn: document.getElementById('localSignOutBtn'),
    profileDoneBtn: document.getElementById('profileDoneBtn'),
    syncStatusBanner: document.getElementById('syncStatusBanner'),
    sbUrlInput: document.getElementById('sbUrlInput'),
    sbKeyInput: document.getElementById('sbKeyInput'),
    sbEmailInput: document.getElementById('sbEmailInput'),
    sbPasswordInput: document.getElementById('sbPasswordInput'),
    syncAuthSignedOut: document.getElementById('syncAuthSignedOut'),
    syncAuthSignedIn: document.getElementById('syncAuthSignedIn'),
    sbUserEmail: document.getElementById('sbUserEmail'),
    sbSignUpBtn: document.getElementById('sbSignUpBtn'),
    sbSignInBtn: document.getElementById('sbSignInBtn'),
    sbSignOutBtn: document.getElementById('sbSignOutBtn'),
    sbPullBtn: document.getElementById('sbPullBtn'),
    sbPushBtn: document.getElementById('sbPushBtn'),
    closeSyncDialogBtn: document.getElementById('closeSyncDialogBtn'),

    toast: document.getElementById('toast')
  };

  // IndexedDB Photo Store
  function openMediaDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function savePhotoDataUrl(photoId, dataUrl) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(dataUrl, photoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getPhotoDataUrl(photoId) {
    if (!photoId) return null;
    try {
      const db = await openMediaDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get(photoId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  async function deletePhotoDataUrl(photoId) {
    if (!photoId) return;
    try {
      const db = await openMediaDB();
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(photoId);
    } catch {
      // ignore cleanup failures
    }
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 640;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => reject(new Error('Could not decode image'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  }

  // Synthesized Realistic Paper Page-Turn Sound (Pink-Noise Brush + Sweep + Settle)
  function createPinkNoiseBuffer(ctx, durationSec) {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
    return buffer;
  }

  function syncMasterAudioGain() {
    if (masterGainNode && audioCtx) {
      masterGainNode.gain.setValueAtTime(state.soundEnabled ? 1 : 0, audioCtx.currentTime);
    }
  }

  function getAudioOutput() {
    if (!state.soundEnabled || !hasUserAudioGesture) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGainNode = audioCtx.createGain();
      masterGainNode.gain.value = state.soundEnabled ? 1 : 0;
      masterGainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    syncMasterAudioGain();
    return { ctx: audioCtx, out: masterGainNode };
  }

  function playPageFlipSound(direction = 'next') {
    const audio = getAudioOutput();
    if (!audio) return;

    try {
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const noiseBuffer = createPinkNoiseBuffer(ctx, 0.28);

      // 1. Subtle paper-corner lift / finger brush
      const liftSrc = ctx.createBufferSource();
      liftSrc.buffer = noiseBuffer;
      const liftFilter = ctx.createBiquadFilter();
      liftFilter.type = 'bandpass';
      liftFilter.frequency.setValueAtTime(2600, now);
      liftFilter.frequency.exponentialRampToValueAtTime(3400, now + 0.045);
      liftFilter.Q.setValueAtTime(1.8, now);
      const liftGain = ctx.createGain();
      liftGain.gain.setValueAtTime(0.001, now);
      liftGain.gain.linearRampToValueAtTime(0.09, now + 0.012);
      liftGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      liftSrc.connect(liftFilter);
      liftFilter.connect(liftGain);
      liftGain.connect(out);
      liftSrc.start(now, 0, 0.06);

      // 2. Smooth page arc & paper sweep
      const sweepSrc = ctx.createBufferSource();
      sweepSrc.buffer = noiseBuffer;
      const sweepFilter = ctx.createBiquadFilter();
      sweepFilter.type = 'bandpass';
      const startFreq = direction === 'next' ? 2100 : 1850;
      const endFreq = direction === 'next' ? 680 : 780;
      sweepFilter.frequency.setValueAtTime(startFreq, now + 0.035);
      sweepFilter.frequency.exponentialRampToValueAtTime(endFreq, now + 0.22);
      sweepFilter.Q.setValueAtTime(0.85, now + 0.035);
      const sweepGain = ctx.createGain();
      sweepGain.gain.setValueAtTime(0.001, now + 0.035);
      sweepGain.gain.linearRampToValueAtTime(0.22, now + 0.095);
      sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.235);
      sweepSrc.connect(sweepFilter);
      sweepFilter.connect(sweepGain);
      sweepGain.connect(out);
      sweepSrc.start(now + 0.035, 0.04, 0.21);

      // 3. Soft paper settle on the opposite page
      const settleSrc = ctx.createBufferSource();
      settleSrc.buffer = noiseBuffer;
      const settleFilter = ctx.createBiquadFilter();
      settleFilter.type = 'lowpass';
      settleFilter.frequency.setValueAtTime(340, now + 0.185);
      const settleGain = ctx.createGain();
      settleGain.gain.setValueAtTime(0.001, now + 0.185);
      settleGain.gain.linearRampToValueAtTime(0.11, now + 0.2);
      settleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.255);
      settleSrc.connect(settleFilter);
      settleFilter.connect(settleGain);
      settleGain.connect(out);
      settleSrc.start(now + 0.185, 0.12, 0.08);
    } catch {
      // Ignore autoplay restrictions
    }
  }

  function playSfx(type = 'ui-click') {
    const audio = getAudioOutput();
    if (!audio) return;

    try {
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const pitchJitter = 0.94 + Math.random() * 0.12;

      if (type === 'ui-click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(980 * pitchJitter, now);
        osc.frequency.exponentialRampToValueAtTime(420 * pitchJitter, now + 0.028);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.036);
        return;
      }

      if (type === 'corner-rustle') {
        const noiseBuffer = createPinkNoiseBuffer(ctx, 0.08);
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2200 * pitchJitter, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        src.start(now, 0, 0.075);
        return;
      }

      if (type === 'clip-snap' || type === 'tape-stick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(type === 'clip-snap' ? 320 : 1480 * pitchJitter, now);
        osc.frequency.exponentialRampToValueAtTime(type === 'clip-snap' ? 140 : 620, now + 0.032);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.035, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.042);
        return;
      }

      if (type === 'bell') {
        [659.25, 1318.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.04, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          osc.connect(gain);
          gain.connect(out);
          osc.start(now);
          osc.stop(now + 0.9);
        });
        return;
      }

      if (type === 'check-on') {
        [587.33, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + i * 0.042;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.065, start + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
          osc.connect(gain);
          gain.connect(out);
          osc.start(start);
          osc.stop(start + 0.14);
        });
        return;
      }

      if (type === 'check-off') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.065);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.08);
        return;
      }

      if (type === 'step-add') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1240, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.045);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.06);
        return;
      }

      if (type === 'crumple') {
        const noiseBuffer = createPinkNoiseBuffer(ctx, 0.36);
        [0, 0.065, 0.14].forEach((offset, i) => {
          const src = ctx.createBufferSource();
          src.buffer = noiseBuffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(2500 - i * 480, now + offset);
          filter.Q.setValueAtTime(1.3, now + offset);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.001, now + offset);
          gain.gain.linearRampToValueAtTime(0.16 - i * 0.02, now + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.13);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          src.start(now + offset, offset * 0.5, 0.15);
        });
        return;
      }

      if (type === 'book-open' || type === 'book-close') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(type === 'book-open' ? 128 : 112, now);
        osc.frequency.exponentialRampToValueAtTime(type === 'book-open' ? 56 : 42, now + 0.13);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.16);
        return;
      }

      if (type === 'sparkle') {
        [523.25, 659.25, 783.99, 987.77].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + i * 0.055;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.045, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
          osc.connect(gain);
          gain.connect(out);
          osc.start(start);
          osc.stop(start + 0.26);
        });
      }
    } catch {
      // Ignore autoplay restrictions
    }
  }

  function saveState() {
    try {
      localStorage.setItem(getActiveStorageKey(), JSON.stringify(state));
    } catch {
      showToast('Unable to save to local storage.');
    }
  }

  function saveCloudConfig() {
    try {
      localStorage.setItem(CLOUD_STORAGE_KEY, JSON.stringify(cloud));
    } catch {
      // ignore
    }
  }

  function recordActivityToday() {
    const today = toLocalISODate();
    if (!state.activityDates.includes(today)) {
      state.activityDates.push(today);
    }
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2300);
  }

  function getListById(id) {
    return state.lists.find((l) => l.id === id) || null;
  }

  function getExtraShelfBookIds() {
    return new Set(state.lists.filter((l) => l.showOnShelf === true).map((l) => l.id));
  }

  function getFilteredTasks() {
    const q = uiState.search.trim().toLowerCase();
    const extraBookIds = getExtraShelfBookIds();
    return state.tasks.filter((task) => {
      if (state.activeListFilter === 'all') {
        if (extraBookIds.has(task.listId)) return false;
      } else if (task.listId !== state.activeListFilter) {
        return false;
      }
      if (uiState.status === 'active' && task.completed) return false;
      if (uiState.status === 'completed' && !task.completed) return false;
      if (uiState.priority !== 'all' && task.priority !== uiState.priority) return false;

      if (q) {
        const listName = (getListById(task.listId)?.name || '').toLowerCase();
        const stepsText = (task.steps || []).map((s) => s.text).join(' ');
        const hay = `${task.title} ${task.note} ${stepsText} ${task.journal} ${task.location} ${listName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getCurrentTaskAndIndex() {
    const visible = getFilteredTasks();
    if (visible.length === 0) return { visible, task: null, index: -1 };
    let idx = visible.findIndex((t) => t.id === state.currentTaskId);
    if (idx === -1) {
      idx = 0;
      state.currentTaskId = visible[0].id;
    }
    return { visible, task: visible[idx], index: idx };
  }

  function computeStreak() {
    const activeSet = new Set(state.activityDates);
    let streak = 0;
    let offset = 0;
    if (!activeSet.has(toLocalISODate())) offset = -1;
    while (activeSet.has(addDaysISO(offset))) {
      streak += 1;
      offset -= 1;
    }
    return streak;
  }

  function formatTimestamp(ms) {
    if (!ms) return 'Not saved yet';
    return `Saved ${new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  }

  function applyThemeAndAudio() {
    document.body.dataset.cover = state.theme.cover || 'crimson';
    document.body.dataset.paper = state.theme.paper || 'ruled';
    document.body.dataset.font = state.theme.font || 'serif';
    document.body.dataset.spine = state.theme.spine || 'classic';

    el.coverChoices.querySelectorAll('.cover-chip').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.cover === state.theme.cover);
    });
    el.onboardCoverChoices.querySelectorAll('.cover-chip').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.cover === state.theme.cover);
    });
    el.paperChoices.querySelectorAll('.paper-chip').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.paper === state.theme.paper);
    });
    el.fontChoices.querySelectorAll('.paper-chip').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.font === (state.theme.font || 'serif'));
    });
    el.spineChoices.querySelectorAll('.paper-chip').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.spine === (state.theme.spine || 'classic'));
    });

    el.soundStatusLabel.textContent = state.soundEnabled ? 'On' : 'Muted';
    el.soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
  }

  function renderAccountUI() {
    const user = getActiveUser();
    const initial = user ? (user.name || user.email || 'U').trim().charAt(0).toUpperCase() : '?';
    el.accountBtn.classList.toggle('signed-in', Boolean(user));
    el.accountAvatar.textContent = initial;
    el.accountLabel.textContent = user ? user.name || user.email.split('@')[0] : 'Sign In';

    el.localAuthView.classList.toggle('hidden', Boolean(user));
    el.localProfileView.classList.toggle('hidden', !user);
    if (user) {
      el.profileAvatarLg.textContent = initial;
      el.profileNameText.textContent = user.name || 'Notebook User';
      el.profileEmailText.textContent = user.email;
    }

    const isSignUp = uiState.authTab === 'signup';
    el.authTabSignIn.classList.toggle('active', !isSignUp);
    el.authTabSignUp.classList.toggle('active', isSignUp);
    el.authTabSignIn.setAttribute('aria-selected', String(!isSignUp));
    el.authTabSignUp.setAttribute('aria-selected', String(isSignUp));
    el.authNameField.classList.toggle('hidden', !isSignUp);
    el.authSubmitBtn.textContent = isSignUp ? 'Create Account' : 'Sign In';
  }

  function renderSyncStatus() {
    renderAccountUI();
    const signedIn = Boolean(cloud.session?.access_token && cloud.session?.user);
    el.syncDot.classList.toggle('connected', signedIn);
    el.syncPillLabel.textContent = signedIn ? 'Cloud' : 'Local';
    el.syncAuthSignedOut.classList.toggle('hidden', signedIn);
    el.syncAuthSignedIn.classList.toggle('hidden', !signedIn);
    if (signedIn) {
      el.sbUserEmail.textContent = cloud.session.user.email || 'Connected';
      el.syncStatusBanner.textContent = 'Synced';
    } else {
      el.syncStatusBanner.textContent = 'Local';
    }
  }

  function closeAllTopPopovers() {
    el.listPopover.classList.add('hidden');
    el.filterPopover.classList.add('hidden');
    el.morePopover.classList.add('hidden');
    el.listMenuBtn.setAttribute('aria-expanded', 'false');
    el.filterMenuBtn.setAttribute('aria-expanded', 'false');
    el.moreMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function renderListTabs() {
    if (state.activeListFilter !== 'all' && !getListById(state.activeListFilter)) {
      state.activeListFilter = 'all';
    }
    const activeList = state.activeListFilter === 'all' ? null : getListById(state.activeListFilter);
    el.activeListLabel.textContent = activeList ? activeList.name : 'All Lists';
    el.activeListDot.classList.toggle('hidden', !activeList);
    if (activeList) {
      el.activeListDot.style.backgroundColor = activeList.color;
    }

    el.listTabsNav.textContent = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `list-tab${state.activeListFilter === 'all' ? ' active' : ''}`;
    allBtn.textContent = 'All Lists';
    allBtn.addEventListener('click', () => {
      cleanupDraftBlankPage(null);
      state.activeListFilter = 'all';
      playSfx('ui-click');
      resetDeleteListConfirm();
      closeAllTopPopovers();
      saveState();
      renderAll();
    });
    el.listTabsNav.appendChild(allBtn);

    state.lists.forEach((list) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `list-tab${state.activeListFilter === list.id ? ' active' : ''}`;

      const dot = document.createElement('span');
      dot.className = 'list-tab-dot';
      dot.style.backgroundColor = list.color;

      const label = document.createElement('span');
      label.textContent = list.name;

      btn.append(dot, label);
      btn.addEventListener('click', () => {
        cleanupDraftBlankPage(null);
        state.activeListFilter = list.id;
        playSfx('ui-click');
        resetDeleteListConfirm();
        closeAllTopPopovers();
        saveState();
        renderAll();
      });
      el.listTabsNav.appendChild(btn);
    });

    const isCustom = state.activeListFilter !== 'all';
    el.renameListBtn.classList.toggle('hidden', !isCustom);
    el.deleteListBtn.classList.toggle('hidden', !isCustom);
  }

  function renderPageRail(visible, currentIndex) {
    el.railCount.textContent = String(visible.length);
    el.pageRailList.textContent = '';

    visible.forEach((task, idx) => {
      const list = getListById(task.listId);
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `rail-page-tab${idx === currentIndex ? ' active' : ''}${task.completed ? ' completed' : ''}`;

      const numRow = document.createElement('div');
      numRow.className = 'rail-page-num-row';

      const numSpan = document.createElement('span');
      numSpan.textContent = `P.${String(idx + 1).padStart(2, '0')}`;

      const marker = document.createElement('span');
      if (task.pinned) {
        marker.textContent = '📌';
        marker.title = 'Pinned page';
      } else if (task.completed) {
        marker.textContent = '✓';
        marker.style.color = '#3b6e52';
      } else if (list) {
        marker.className = 'list-tab-dot';
        marker.style.backgroundColor = list.color;
      }

      numRow.append(numSpan, marker);

      const titleSpan = document.createElement('span');
      titleSpan.className = 'rail-page-title';
      titleSpan.textContent = task.title || 'Untitled page';

      tab.append(numRow, titleSpan);
      tab.addEventListener('click', () => {
        closeMobileRail();
        if (uiState.mode !== 'notebook') {
          setMode('notebook');
        }
        if (idx === currentIndex) return;
        flipToIndex(idx, idx > currentIndex ? 'next' : 'prev');
      });

      el.pageRailList.appendChild(tab);
    });
  }

  function renderSubChecklist(task) {
    const steps = task.steps || [];
    const doneCount = steps.filter((s) => s.done).length;
    const total = steps.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    el.subprogressLabel.textContent = `${doneCount}/${total}`;
    el.subprogressFill.style.width = `${pct}%`;
    el.subprogressFill.style.opacity = pct === 0 ? '0' : '1';

    el.subchecklistList.textContent = '';
    steps.forEach((step) => {
      const li = document.createElement('li');
      li.className = `substep-row${step.done ? ' done' : ''}`;

      const check = document.createElement('button');
      check.type = 'button';
      check.className = `substep-check${step.done ? ' done' : ''}`;
      check.setAttribute('aria-label', step.done ? `Uncheck ${step.text}` : `Complete ${step.text}`);
      if (step.done) check.textContent = '✓';
      check.style.fontSize = '0.68rem';
      check.addEventListener('click', () => {
        step.done = !step.done;
        playSfx(step.done ? 'check-on' : 'check-off');
        if (step.done) recordActivityToday();
        saveState();
        renderSubChecklist(task);
        renderWeekStrip();
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'substep-text';
      textSpan.textContent = step.text;

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'substep-remove';
      rmBtn.setAttribute('aria-label', `Remove step ${step.text}`);
      rmBtn.textContent = '×';
      rmBtn.addEventListener('click', () => {
        playSfx('check-off');
        task.steps = task.steps.filter((s) => s.id !== step.id);
        saveState();
        renderSubChecklist(task);
      });

      li.append(check, textSpan, rmBtn);
      el.subchecklistList.appendChild(li);
    });
  }

  function renderWeekStrip() {
    if (!el.weekStrip) return;
    const today = new Date();
    const todayISO = toLocalISODate(today);
    const dayOfWeek = (today.getDay() + 6) % 7;
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek);

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const activeSet = new Set(state.activityDates);

    el.weekStrip.textContent = '';
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = toLocalISODate(d);

      const cell = document.createElement('div');
      cell.className = `week-day${activeSet.has(iso) ? ' active' : ''}${iso === todayISO ? ' today' : ''}`;

      const nameEl = document.createElement('span');
      nameEl.className = 'week-day-name';
      nameEl.textContent = dayNames[i];

      const numEl = document.createElement('span');
      numEl.className = 'week-day-num';
      numEl.textContent = String(d.getDate());

      cell.append(nameEl, numEl);
      el.weekStrip.appendChild(cell);
    }

    const streak = computeStreak();
    el.streakLabel.textContent = `${streak} Day Streak`;
    el.streakSub.textContent =
      streak > 0
        ? 'Keep crossing off tasks and journaling each day.'
        : 'Cross off a task or write a journal entry today to start your streak.';
  }

  async function renderAttachment(task) {
    el.stickerPicker.classList.add('hidden');
    if (task.sticker) {
      el.pageStickerIcon.textContent = task.sticker;
      el.pageStickerBadge.classList.remove('hidden');
    } else {
      el.pageStickerBadge.classList.add('hidden');
    }

    const currentToken = ++photoRenderToken;
    if (!task.photoId) {
      el.polaroidCard.classList.add('hidden');
      el.polaroidImg.removeAttribute('src');
      el.polaroidCaptionInput.value = '';
      return;
    }

    const dataUrl = await getPhotoDataUrl(task.photoId);
    if (currentToken !== photoRenderToken) return;
    if (!dataUrl) {
      el.polaroidCard.classList.add('hidden');
      return;
    }
    el.polaroidImg.src = dataUrl;
    el.polaroidCaptionInput.value = task.photoCaption || '';
    el.polaroidCard.classList.remove('hidden');
  }

  function renderSpread(visible, task, index) {
    const hasTask = Boolean(task);

    el.leftTaskContent.classList.toggle('hidden', !hasTask);
    el.leftEmptyState.classList.toggle('hidden', hasTask);
    el.deleteTaskPageBtn.classList.toggle('hidden', !hasTask);

    el.prevPageBtn.disabled = !hasTask || index <= 0;
    if (el.pageCornerPrev) {
      el.pageCornerPrev.classList.toggle('is-disabled', !hasTask || index <= 0);
    }
    el.nextPageBtn.disabled = false;
    el.nextPageBtn.title = !hasTask || index >= visible.length - 1
      ? 'Flip to a fresh blank page'
      : 'Flip to next task page';
    el.pageCounter.textContent = hasTask ? `Page ${index + 1} of ${visible.length}` : 'Page 0 of 0';

    if (el.binderSpread) {
      const leftLayers = Math.min(4, Math.max(1, index));
      const rightLayers = Math.min(4, Math.max(1, visible.length - 1 - index));
      el.binderSpread.style.setProperty('--stack-left', `${-2 - leftLayers}px 0 0 #efeae0, ${-4 - leftLayers * 1.5}px 1px 0 #dfd6c8`);
      el.binderSpread.style.setProperty('--stack-right', `${2 + rightLayers}px 0 0 #efeae0, ${4 + rightLayers * 1.5}px 1px 0 #dfd6c8`);
    }

    if (el.pinRibbonBtn) {
      el.pinRibbonBtn.classList.toggle('pinned', Boolean(task?.pinned));
      el.pinRibbonBtn.setAttribute('aria-pressed', String(Boolean(task?.pinned)));
    }

    const displayDate = task ? new Date(task.createdAt) : new Date();
    el.pageDayLabel.textContent = displayDate.toLocaleDateString(undefined, { weekday: 'long' });
    el.pageDateLabel.textContent = displayDate.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    if (!task) {
      el.moodIcon.textContent = MOODS[0];
      el.journalTextarea.value = '';
      el.journalTextarea.disabled = true;
      el.locationInput.value = '';
      el.locationInput.disabled = true;
      el.journalTimeStamp.textContent = 'No active page';
      el.polaroidCard.classList.add('hidden');
      el.pageStickerBadge.classList.add('hidden');
      return;
    }

    el.journalTextarea.disabled = false;
    el.locationInput.disabled = false;
    el.moodIcon.textContent = MOODS[task.moodIndex % MOODS.length];

    el.taskCheckBtn.classList.toggle('checked', task.completed);
    el.taskCheckBtn.setAttribute('aria-pressed', String(task.completed));
    el.taskTitleInput.value = task.title;
    el.taskTitleInput.classList.toggle('crossed', task.completed);
    el.taskStatusHint.textContent = task.completed
      ? 'Crossed off — click the checkmark anytime to reopen'
      : 'Click the box to cross off this task';

    el.taskListSelect.textContent = '';
    state.lists.forEach((list) => {
      const opt = document.createElement('option');
      opt.value = list.id;
      opt.textContent = list.name;
      el.taskListSelect.appendChild(opt);
    });
    if (getListById(task.listId)) {
      el.taskListSelect.value = task.listId;
    }

    el.taskPrioritySelect.value = task.priority;
    el.taskDueInput.value = task.dueDate || '';
    el.taskNoteInput.value = task.note;
    renderSubChecklist(task);

    const prompt = task.customPrompt || PROMPTS[task.promptIndex % PROMPTS.length];
    el.promptTitle.textContent = prompt.title;
    el.promptText.textContent = prompt.text;
    el.likePromptBtn.classList.toggle('liked', Boolean(task.promptLiked));
    el.journalTimeStamp.textContent = formatTimestamp(task.journalUpdatedAt);

    el.journalTextarea.value = task.journal;
    el.locationInput.value = task.location;
    renderAttachment(task);
    if (typeof loadSketchForTask === 'function') loadSketchForTask(task);
  }

  // Calendar & Weekly Digest Rendering
  function getTasksForDate(isoDate) {
    return state.tasks.filter((t) => {
      const createdISO = toLocalISODate(new Date(t.createdAt));
      const completedISO = t.completedAt ? toLocalISODate(new Date(t.completedAt)) : '';
      const journalISO = t.journalUpdatedAt ? toLocalISODate(new Date(t.journalUpdatedAt)) : '';
      return t.dueDate === isoDate || createdISO === isoDate || completedISO === isoDate || journalISO === isoDate;
    });
  }

  function getIsoWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  function renderCalendarSpread() {
    const year = uiState.calYear;
    const month = uiState.calMonth;
    const firstOfMonth = new Date(year, month, 1);
    el.calendarMonthTitle.textContent = firstOfMonth.toLocaleDateString('en-US', { month: 'short' });
    if (el.calendarYearLabel) {
      el.calendarYearLabel.textContent = String(year);
    }

    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6
    const gridStart = new Date(year, month, 1 - startOffset);
    const todayISO = toLocalISODate();

    el.calendarGrid.textContent = '';
    for (let week = 0; week < 6; week += 1) {
      const weekRow = document.createElement('div');
      weekRow.className = 'wall-cal-week';

      const weekStart = new Date(gridStart);
      weekStart.setDate(gridStart.getDate() + week * 7);
      const wkSpan = document.createElement('span');
      wkSpan.className = 'wall-wk-num';
      wkSpan.textContent = String(getIsoWeekNumber(weekStart));
      weekRow.appendChild(wkSpan);

      for (let col = 0; col < 7; col += 1) {
        const d = new Date(gridStart);
        d.setDate(gridStart.getDate() + week * 7 + col);
        const iso = toLocalISODate(d);
        const dayTasks = getTasksForDate(iso);
        const hasDone = dayTasks.some((t) => t.completed);
        const hasJournal = dayTasks.some((t) => t.journal.trim().length > 0);

        const isSealed = Array.isArray(state.sealedDates) && state.sealedDates.includes(iso);
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `wall-day-btn${d.getMonth() !== month ? ' outside' : ''}${iso === todayISO ? ' today' : ''}${iso === uiState.selectedCalDate ? ' selected' : ''}${isSealed ? ' sealed' : ''}`;

        const numSpan = document.createElement('span');
        numSpan.textContent = String(d.getDate());
        cell.appendChild(numSpan);

        if (hasDone || hasJournal) {
          const dots = document.createElement('div');
          dots.className = 'wall-day-dots';
          if (hasDone) {
            const dot = document.createElement('span');
            dot.className = 'cal-dot-done';
            dots.appendChild(dot);
          }
          if (hasJournal) {
            const dot = document.createElement('span');
            dot.className = 'cal-dot-journal';
            dots.appendChild(dot);
          }
          cell.appendChild(dots);
        }

        cell.addEventListener('click', () => {
          uiState.selectedCalDate = iso;
          playSfx('ui-click');
          renderCalendarSpread();
        });
        weekRow.appendChild(cell);
      }

      el.calendarGrid.appendChild(weekRow);
    }

    // Selected Day Activity List
    const [sy, sm, sd] = uiState.selectedCalDate.split('-').map(Number);
    const selLabel = new Date(sy, sm - 1, sd).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    el.selectedDayCaption.textContent = `Pages for ${selLabel}`;

    const dayItems = getTasksForDate(uiState.selectedCalDate);
    el.selectedDayList.textContent = '';
    if (dayItems.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'hint-text';
      empty.textContent = 'No task or journal activity on this date.';
      el.selectedDayList.appendChild(empty);
    } else {
      dayItems.forEach((t) => {
        const li = document.createElement('li');
        li.className = 'cal-day-item';
        const title = document.createElement('span');
        title.textContent = `${t.completed ? '✓ ' : '• '}${t.title || 'Untitled page'}`;
        const list = getListById(t.listId);
        const tag = document.createElement('span');
        tag.className = 'hint-text';
        tag.textContent = list ? list.name : '';
        li.append(title, tag);
        li.addEventListener('click', () => jumpToTaskPage(t.id));
        el.selectedDayList.appendChild(li);
      });
    }

    // Weekly & Monthly Stats + Digest
    el.statTotalTasks.textContent = String(state.tasks.length);
    el.statCompletedTasks.textContent = String(state.tasks.filter((t) => t.completed).length);
    el.statJournalCount.textContent = String(state.tasks.filter((t) => t.journal.trim().length > 0).length);
    el.statStreak.textContent = String(computeStreak());

    const weekAgoMs = Date.now() - 7 * 86400000;
    const recentTasks = state.tasks.filter(
      (t) =>
        t.createdAt >= weekAgoMs ||
        (t.completedAt && t.completedAt >= weekAgoMs) ||
        (t.journalUpdatedAt && t.journalUpdatedAt >= weekAgoMs)
    );

    el.weeklyDigestContent.textContent = '';
    if (recentTasks.length === 0) {
      const p = document.createElement('p');
      p.className = 'hint-text';
      p.textContent = 'No entries recorded in the last 7 days yet.';
      el.weeklyDigestContent.appendChild(p);
    } else {
      recentTasks.forEach((t) => {
        const entry = document.createElement('div');
        entry.className = 'digest-entry';

        const title = document.createElement('div');
        title.className = 'digest-entry-title';
        title.textContent = `${t.completed ? '✓ ' : '○ '}${t.title || 'Untitled page'}`;

        const excerpt = document.createElement('p');
        excerpt.className = 'digest-entry-excerpt';
        excerpt.textContent = t.journal.trim() || t.note.trim() || 'No journal entry written yet.';

        entry.append(title, excerpt);
        entry.addEventListener('click', () => jumpToTaskPage(t.id));
        el.weeklyDigestContent.appendChild(entry);
      });
    }
  }

  function jumpToTaskPage(taskId) {
    cleanupDraftBlankPage(taskId);
    state.activeListFilter = 'all';
    uiState.search = '';
    uiState.status = 'all';
    uiState.priority = 'all';
    el.searchInput.value = '';
    state.currentTaskId = taskId;
    saveState();
    setMode('notebook');
  }

  function syncActiveThemeToBook(bookId) {
    if (bookId === 'all') {
      if (state.primaryBookTheme) {
        state.theme = { ...state.primaryBookTheme };
        applyThemeAndAudio();
      }
      return;
    }
    const list = getListById(bookId);
    if (list && list.bookTheme) {
      state.theme = { ...list.bookTheme };
      applyThemeAndAudio();
    }
  }

  function persistThemeToActiveBook() {
    const books = getShelfBooks();
    const targetBookId = uiState.mode === 'shelf'
      ? (books[uiState.shelfIndex]?.id || 'all')
      : state.activeListFilter;
    if (targetBookId === 'all') {
      state.primaryBookTheme = { ...state.theme };
    } else {
      const list = getListById(targetBookId);
      if (list && list.showOnShelf) {
        list.bookTheme = { ...state.theme };
      }
    }
  }

  function getShelfBooks() {
    const primaryTheme = state.primaryBookTheme || state.theme;
    const extraBookIds = getExtraShelfBookIds();
    const extraBooks = state.lists
      .filter((l) => l.showOnShelf === true)
      .map((l) => ({
        id: l.id,
        name: l.name,
        color: l.color,
        spine: '#24211c',
        isThemeBook: Boolean(l.bookTheme),
        bookTheme: l.bookTheme || null,
        hasPinned: state.tasks.some((t) => t.listId === l.id && t.pinned),
        count: state.tasks.filter((t) => t.listId === l.id).length
      }));
    return [
      {
        id: 'all',
        name: state.notebookName && state.notebookName !== 'All Lists' ? state.notebookName : 'My Notebook',
        isThemeBook: true,
        bookTheme: primaryTheme,
        hasPinned: state.tasks.some((t) => !extraBookIds.has(t.listId) && t.pinned),
        count: state.tasks.filter((t) => !extraBookIds.has(t.listId)).length
      },
      ...extraBooks
    ];
  }

  function renderShelf() {
    const books = getShelfBooks();
    if (uiState.shelfIndex >= books.length) uiState.shelfIndex = books.length - 1;
    if (uiState.shelfIndex < 0) uiState.shelfIndex = 0;

    const activeBook = books[uiState.shelfIndex];
    el.shelfActiveTitle.textContent = activeBook.name;
    el.shelfActiveCount.textContent = `${activeBook.count} ${activeBook.count === 1 ? 'Page' : 'Pages'}`;
    el.shelfPrevBtn.classList.toggle('hidden', books.length <= 1);
    el.shelfNextBtn.classList.toggle('hidden', books.length <= 1);
    el.shelfPrevBtn.disabled = uiState.shelfIndex <= 0;
    el.shelfNextBtn.disabled = uiState.shelfIndex >= books.length - 1;

    el.shelfTrack.textContent = '';
    books.forEach((book, idx) => {
      const offset = idx - uiState.shelfIndex;
      const absOffset = Math.abs(offset);
      const bookCover = book.bookTheme?.cover || state.theme.cover || 'crimson';
      const pal = COVER_PALETTES[bookCover] || COVER_PALETTES.crimson;

      const card = document.createElement('div');
      card.className = `shelf-book${book.isThemeBook ? ' is-user-book' : ''}${book.isThemeBook && pal.dark ? ' is-dark-cover' : ''}${offset === 0 ? ' is-center' : ''}${uiState.justAddedShelfBookId === book.id ? ' dropping-in' : ''}`;
      card.setAttribute('role', 'option');
      card.setAttribute('aria-selected', String(offset === 0));

      const tx = offset * 265;
      const sc = offset === 0 ? 1.03 : Math.max(0.8, 0.9 - absOffset * 0.05);
      const ry = offset * -10;
      card.style.transform = `translateX(${tx}px) scale(${sc}) rotateY(${ry}deg)`;
      card.style.opacity = absOffset > 2 ? '0' : offset === 0 ? '1' : '0.78';
      card.style.pointerEvents = absOffset > 2 ? 'none' : 'auto';
      card.style.zIndex = String(10 - absOffset);
      if (book.isThemeBook) {
        card.style.setProperty('--binder-outer', pal.outer);
        card.style.setProperty('--binder-inner', pal.inner);
        card.style.setProperty('--binder-border', pal.border);
        card.style.setProperty('--accent', pal.accent);
      } else if (book.color) {
        card.style.background = book.color;
      }

      const spine = document.createElement('div');
      spine.className = 'shelf-book-spine';
      if (!book.isThemeBook && book.spine) {
        spine.style.background = book.spine;
      }

      const face = document.createElement('div');
      face.className = 'shelf-book-face';

      const motif = document.createElement('div');
      motif.className = 'shelf-book-motif';

      const titleWrap = document.createElement('div');
      if (book.isThemeBook) {
        const kickerEl = document.createElement('div');
        kickerEl.className = 'hero-book-kicker';
        kickerEl.textContent = 'Personal Notebook';
        titleWrap.appendChild(kickerEl);
      }
      const nameEl = document.createElement('div');
      nameEl.className = 'shelf-book-name';
      nameEl.textContent = book.name;
      const metaEl = document.createElement('div');
      metaEl.className = 'shelf-book-meta';
      metaEl.textContent = `${book.count} ${book.count === 1 ? 'Page' : 'Pages'}`;
      titleWrap.append(nameEl, metaEl);

      face.append(motif, titleWrap);
      card.append(spine, face);
      if (book.hasPinned) {
        const pinTab = document.createElement('span');
        pinTab.className = 'shelf-book-pin';
        pinTab.setAttribute('aria-hidden', 'true');
        card.appendChild(pinTab);
      }

      card.addEventListener('click', () => {
        if (offset !== 0) {
          uiState.shelfIndex = idx;
          playPageFlipSound(offset > 0 ? 'next' : 'prev');
          syncActiveThemeToBook(book.id);
          saveState();
          renderShelf();
        } else {
          openBookFromShelf(book.id);
        }
      });

      el.shelfTrack.appendChild(card);
    });

    if (uiState.justAddedShelfBookId) {
      setTimeout(() => {
        uiState.justAddedShelfBookId = null;
      }, 650);
    }
  }

  function openBookFromShelf(listId) {
    if (uiState.isAnimatingBook) return;
    uiState.isAnimatingBook = true;
    cleanupDraftBlankPage(null);
    state.activeListFilter = listId;
    syncActiveThemeToBook(listId);
    saveState();
    playSfx('book-open');
    playPageFlipSound('next');

    el.shelfStage.classList.add('hidden');
    el.bookFlipStage.classList.remove('hidden');
    el.bookFlipCover.className = 'book-flip-cover is-opening';

    setTimeout(() => {
      el.bookFlipStage.classList.add('hidden');
      el.bookFlipCover.className = 'book-flip-cover';
      uiState.mode = 'notebook';
      updateModeUI();
      el.binderCover.classList.add('opening-spread');
      renderAll();
      setTimeout(() => {
        el.binderCover.classList.remove('opening-spread');
        uiState.isAnimatingBook = false;
      }, 450);
    }, 340);
  }

  function closeBookToShelf() {
    if (uiState.isAnimatingBook) return;
    uiState.isAnimatingBook = true;
    cleanupDraftBlankPage(null);
    playSfx('book-close');
    playPageFlipSound('prev');

    const books = getShelfBooks();
    const matchIdx = books.findIndex((b) => b.id === state.activeListFilter);
    uiState.shelfIndex = matchIdx >= 0 ? matchIdx : 0;

    el.binderCover.classList.add('hidden');
    el.pageRail.classList.add('hidden');
    el.bookFlipStage.classList.remove('hidden');
    el.bookFlipCover.className = 'book-flip-cover is-closing';

    setTimeout(() => {
      el.bookFlipStage.classList.add('hidden');
      el.bookFlipCover.className = 'book-flip-cover';
      uiState.mode = 'shelf';
      updateModeUI();
      renderAll();
      uiState.isAnimatingBook = false;
    }, 420);
  }

  function updateModeUI() {
    const m = uiState.mode;
    el.modeShelfBtn.classList.toggle('active', m === 'shelf');
    el.modeNotebookBtn.classList.toggle('active', m === 'notebook');
    el.modeCalendarBtn.classList.toggle('active', m === 'calendar');
    if (el.modeTimetableBtn) el.modeTimetableBtn.classList.toggle('active', m === 'timetable');

    el.shelfStage.classList.toggle('hidden', m !== 'shelf');
    el.binderCover.classList.toggle('hidden', m !== 'notebook');
    el.pageRail.classList.toggle('hidden', m !== 'notebook');
    el.binderSpread.classList.toggle('hidden', m !== 'notebook');
    el.calendarSpread.classList.toggle('hidden', m !== 'calendar');
    if (el.timetableStage) el.timetableStage.classList.toggle('hidden', m !== 'timetable');
  }

  function setMode(mode) {
    if (mode === uiState.mode) return;
    if (mode === 'shelf') {
      closeBookToShelf();
      return;
    }
    if (uiState.mode === 'shelf' && mode === 'notebook') {
      const books = getShelfBooks();
      const targetId = books[uiState.shelfIndex]?.id || state.activeListFilter || 'all';
      openBookFromShelf(targetId);
      return;
    }
    cleanupDraftBlankPage(null);
    uiState.mode = mode;
    updateModeUI();
    if (mode === 'calendar') {
      playPageFlipSound('next');
      el.calendarSpread.classList.remove('entering-rtl');
      void el.calendarSpread.offsetWidth;
      el.calendarSpread.classList.add('entering-rtl');
      renderCalendarSpread();
    } else if (mode === 'timetable') {
      playPageFlipSound('next');
      el.calendarSpread.classList.remove('entering-rtl');
      renderTimetable();
    } else {
      playSfx('ui-click');
      el.calendarSpread.classList.remove('entering-rtl');
      renderAll();
    }
  }

  function renderTopFilterControls() {
    el.clearSearchBtn.classList.toggle('hidden', uiState.search.length === 0);
    el.statusFilterSelect.value = uiState.status;
    el.priorityFilterSelect.value = uiState.priority;
    const hasFilter = uiState.status !== 'all' || uiState.priority !== 'all';
    el.filterActiveDot.classList.toggle('hidden', !hasFilter);
  }

  function renderAll() {
    applyThemeAndAudio();
    renderSyncStatus();
    renderListTabs();
    renderTopFilterControls();
    updateModeUI();
    const { visible, task, index } = getCurrentTaskAndIndex();
    renderPageRail(visible, index);
    if (uiState.mode === 'shelf') {
      renderShelf();
    } else if (uiState.mode === 'calendar') {
      renderCalendarSpread();
    } else if (uiState.mode === 'timetable') {
      renderTimetable();
    } else {
      renderSpread(visible, task, index);
      renderWeekStrip();
    }
  }

  function flipToIndex(targetIndex, direction) {
    if (uiState.isFlipping) return;
    const visible = getFilteredTasks();
    if (targetIndex < 0 || targetIndex >= visible.length) return;

    clearTimeout(flipMidTimer);
    clearTimeout(flipEndTimer);

    playPageFlipSound(direction);
    const nextId = visible[targetIndex].id;
    el.flipOverlay.className = `flip-overlay ${direction === 'next' ? 'flip-next' : 'flip-prev'}`;
    uiState.isFlipping = true;

    flipMidTimer = setTimeout(() => {
      state.currentTaskId = nextId;
      const removed = cleanupDraftBlankPage(nextId);
      if (removed) {
        playSfx('crumple');
        showToast('Empty blank page removed.');
      }
      saveState();
      renderAll();
    }, 190);

    flipEndTimer = setTimeout(() => {
      el.flipOverlay.className = 'flip-overlay hidden';
      uiState.isFlipping = false;
    }, 430);
  }

  function createTrailingDraftPage() {
    let targetListId = state.activeListFilter;
    if (targetListId === 'all' || !getListById(targetListId)) {
      if (state.lists.length === 0) {
        state.lists.push({ id: createId('list'), name: 'General', color: '#b84a39', createdAt: Date.now() });
      }
      const primaryList = state.lists.find((l) => !l.showOnShelf) || state.lists[0];
      targetListId = primaryList.id;
    }

    const draftTask = normalizeTask({
      id: createId('task'),
      listId: targetListId,
      title: '',
      note: '',
      steps: [],
      priority: uiState.priority !== 'all' ? uiState.priority : 'medium',
      dueDate: '',
      completed: false,
      createdAt: Date.now(),
      promptIndex: pickUnusedPromptIndex(state.tasks),
      isAutoDraft: true
    });

    if (uiState.status === 'completed') uiState.status = 'all';
    state.tasks.push(draftTask);
    state.currentTaskId = draftTask.id;
    saveState();
    renderAll();
    el.taskTitleInput.focus();
  }

  function flipNextOrCreateBlankPage() {
    if (uiState.isFlipping) return;
    const { visible, task, index } = getCurrentTaskAndIndex();
    if (index !== -1 && index < visible.length - 1) {
      flipToIndex(index + 1, 'next');
      return;
    }

    if (task && task.isAutoDraft && isTaskPageBlank(task)) {
      playSfx('ui-click');
      el.taskTitleInput.focus();
      showToast('Write something on this page first.');
      return;
    }

    clearTimeout(flipMidTimer);
    clearTimeout(flipEndTimer);
    playPageFlipSound('next');
    el.flipOverlay.className = 'flip-overlay flip-next';
    uiState.isFlipping = true;

    flipMidTimer = setTimeout(() => {
      createTrailingDraftPage();
    }, 190);

    flipEndTimer = setTimeout(() => {
      el.flipOverlay.className = 'flip-overlay hidden';
      uiState.isFlipping = false;
    }, 430);
  }

  function createNewTaskPage() {
    let targetListId = state.activeListFilter;
    if (targetListId === 'all' || !getListById(targetListId)) {
      if (state.lists.length === 0) {
        const fallback = { id: createId('list'), name: 'General', color: '#b84a39', createdAt: Date.now() };
        state.lists.push(fallback);
      }
      targetListId = state.lists[0].id;
    }

    const newTask = normalizeTask({
      id: createId('task'),
      listId: targetListId,
      title: '',
      note: '',
      steps: [],
      priority: uiState.priority !== 'all' ? uiState.priority : 'medium',
      dueDate: '',
      completed: false,
      createdAt: Date.now(),
      promptIndex: pickUnusedPromptIndex(state.tasks)
    });

    if (uiState.status === 'completed') uiState.status = 'all';
    state.tasks.unshift(newTask);
    state.currentTaskId = newTask.id;
    saveState();
    playPageFlipSound('next');
    uiState.mode = 'notebook';
    updateModeUI();
    el.binderCover.classList.remove('page-dropping');
    void el.binderCover.offsetWidth;
    el.binderCover.classList.add('page-dropping');
    setTimeout(() => el.binderCover.classList.remove('page-dropping'), 480);
    renderAll();
    el.taskTitleInput.focus();
    showToast('Opened a fresh task page.');
  }

  function resetDeleteListConfirm() {
    uiState.confirmDeleteList = false;
    clearTimeout(deleteListTimer);
    el.deleteListBtn.textContent = 'Delete list';
  }

  function openMobileRail() {
    el.pageRail.classList.add('open');
    el.railBackdrop.classList.add('open');
  }

  function closeMobileRail() {
    el.pageRail.classList.remove('open');
    el.railBackdrop.classList.remove('open');
  }

  async function attachPhotoFileToCurrentTask(file) {
    const { task } = getCurrentTaskAndIndex();
    if (!task || !file || !file.type.startsWith('image/')) return;
    try {
      const dataUrl = await compressImageFile(file);
      if (task.photoId) await deletePhotoDataUrl(task.photoId);
      const photoId = createId('photo');
      await savePhotoDataUrl(photoId, dataUrl);
      task.photoId = photoId;
      saveState();
      renderAttachment(task);
      showToast('Photo attached to page.');
    } catch {
      showToast('Could not attach image.');
    }
  }

  // Supabase Auth & Sync Helpers
  function getSbBase() {
    const url = (el.sbUrlInput.value || cloud.url || '').trim().replace(/\/+$/, '');
    const key = (el.sbKeyInput.value || cloud.key || '').trim();
    cloud.url = url;
    cloud.key = key;
    saveCloudConfig();
    return { url, key };
  }

  async function supabaseAuthRequest(endpoint, body) {
    const { url, key } = getSbBase();
    if (!url || !key) throw new Error('Enter Supabase URL and Anon Key first.');
    const res = await fetch(`${url}/auth/v1/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key
      },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || data.message || 'Auth failed');
    return data;
  }

  async function pushNotebookToCloud() {
    const { url, key } = getSbBase();
    const session = cloud.session;
    if (!url || !key || !session?.access_token) {
      throw new Error('Sign in first.');
    }
    const res = await fetch(`${url}/rest/v1/folio_notebooks?on_conflict=user_id`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${session.access_token}`,
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify({
        user_id: session.user.id,
        payload: state,
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || 'Push failed');
    }
  }

  async function pullNotebookFromCloud() {
    const { url, key } = getSbBase();
    const session = cloud.session;
    if (!url || !key || !session?.access_token) {
      throw new Error('Sign in first.');
    }
    const res = await fetch(
      `${url}/rest/v1/folio_notebooks?user_id=eq.${encodeURIComponent(session.user.id)}&select=payload`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${session.access_token}`
        }
      }
    );
    if (!res.ok) throw new Error('Pull failed');
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0 || !rows[0].payload) {
      return false;
    }
    const remote = rows[0].payload;
    if (Array.isArray(remote.lists) && Array.isArray(remote.tasks)) {
      state.lists = remote.lists;
      state.tasks = remote.tasks.map(normalizeTask);
      state.activeListFilter = remote.activeListFilter || 'all';
      state.currentTaskId = remote.currentTaskId || (state.tasks[0]?.id ?? null);
      state.activityDates = Array.isArray(remote.activityDates) ? remote.activityDates : state.activityDates;
      if (remote.theme) state.theme = remote.theme;
      saveState();
      renderAll();
      return true;
    }
    return false;
  }

  // Event Listeners
  el.modeShelfBtn.addEventListener('click', () => setMode('shelf'));
  el.modeNotebookBtn.addEventListener('click', () => setMode('notebook'));
  el.modeCalendarBtn.addEventListener('click', () => setMode('calendar'));
  if (el.modeTimetableBtn) el.modeTimetableBtn.addEventListener('click', () => setMode('timetable'));
  el.backToNotebookBtn.addEventListener('click', () => setMode('notebook'));

  el.shelfPrevBtn.addEventListener('click', () => {
    if (uiState.shelfIndex > 0) {
      uiState.shelfIndex -= 1;
      const books = getShelfBooks();
      if (books[uiState.shelfIndex]) syncActiveThemeToBook(books[uiState.shelfIndex].id);
      playPageFlipSound('prev');
      saveState();
      renderShelf();
    }
  });

  el.shelfNextBtn.addEventListener('click', () => {
    const books = getShelfBooks();
    if (uiState.shelfIndex < books.length - 1) {
      uiState.shelfIndex += 1;
      if (books[uiState.shelfIndex]) syncActiveThemeToBook(books[uiState.shelfIndex].id);
      playPageFlipSound('next');
      saveState();
      renderShelf();
    }
  });

  el.shelfOpenBookBtn.addEventListener('click', () => {
    const books = getShelfBooks();
    const book = books[uiState.shelfIndex];
    openBookFromShelf(book ? book.id : 'all');
  });

  el.shelfThemeBtn.addEventListener('click', () => el.themeDialog.showModal());

  el.shelfNewListBtn.addEventListener('click', () => {
    openGuidedSetup('new-book');
  });

  el.openRailBtn.addEventListener('click', openMobileRail);
  el.railBackdrop.addEventListener('click', closeMobileRail);

  // Top Bar Popovers
  function togglePopover(popoverEl, triggerEl) {
    const isHidden = popoverEl.classList.contains('hidden');
    closeAllTopPopovers();
    if (isHidden) {
      popoverEl.classList.remove('hidden');
      triggerEl.setAttribute('aria-expanded', 'true');
    }
  }

  el.listMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(el.listPopover, el.listMenuBtn);
  });

  el.filterMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(el.filterPopover, el.filterMenuBtn);
  });

  el.moreMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(el.morePopover, el.moreMenuBtn);
  });

  [el.listPopover, el.filterPopover, el.morePopover].forEach((pop) => {
    pop.addEventListener('click', (e) => e.stopPropagation());
  });

  document.addEventListener('click', closeAllTopPopovers);

  el.newListBtn.addEventListener('click', () => {
    uiState.creatingShelfBook = false;
    closeAllTopPopovers();
    const hidden = el.newListForm.classList.toggle('hidden');
    if (!hidden) el.newListNameInput.focus();
  });

  el.cancelNewListBtn.addEventListener('click', () => {
    uiState.creatingShelfBook = false;
    el.newListForm.classList.add('hidden');
    el.newListNameInput.value = '';
  });

  el.newListSwatches.addEventListener('click', (e) => {
    const swatch = e.target.closest('.swatch');
    if (!swatch) return;
    uiState.selectedSwatch = swatch.dataset.color;
    el.newListSwatches.querySelectorAll('.swatch').forEach((s) => {
      s.classList.toggle('selected', s === swatch);
    });
  });

  el.newListForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = el.newListNameInput.value.trim();
    if (!name) return;
    const isShelfAddition = Boolean(uiState.creatingShelfBook);
    uiState.creatingShelfBook = false;
    const list = {
      id: createId('list'),
      name,
      color: uiState.selectedSwatch,
      showOnShelf: isShelfAddition,
      createdAt: Date.now()
    };
    state.lists.push(list);
    state.activeListFilter = list.id;
    if (isShelfAddition) {
      uiState.justAddedShelfBookId = list.id;
      const books = getShelfBooks();
      uiState.shelfIndex = Math.max(0, books.findIndex((b) => b.id === list.id));
    }
    el.newListNameInput.value = '';
    el.newListForm.classList.add('hidden');
    saveState();
    renderAll();
    showToast(`Created "${name}"${isShelfAddition ? ' notebook' : ' list'}.`);
  });

  el.renameListBtn.addEventListener('click', () => {
    const list = getListById(state.activeListFilter);
    if (!list) return;
    el.renameListInput.value = list.name;
    el.renameListDialog.showModal();
    el.renameListInput.select();
  });

  el.cancelRenameBtn.addEventListener('click', () => el.renameListDialog.close());

  el.renameListForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const list = getListById(state.activeListFilter);
    const nextName = el.renameListInput.value.trim();
    if (list && nextName) {
      list.name = nextName;
      saveState();
      renderAll();
      showToast('List renamed.');
    }
    el.renameListDialog.close();
  });

  el.deleteListBtn.addEventListener('click', () => {
    const list = getListById(state.activeListFilter);
    if (!list) return;
    const count = state.tasks.filter((t) => t.listId === list.id).length;
    if (count > 0 && !uiState.confirmDeleteList) {
      uiState.confirmDeleteList = true;
      el.deleteListBtn.textContent = `Confirm delete (${count})`;
      deleteListTimer = setTimeout(resetDeleteListConfirm, 3200);
      return;
    }
    state.lists = state.lists.filter((l) => l.id !== list.id);
    state.tasks = state.tasks.filter((t) => t.listId !== list.id);
    state.activeListFilter = 'all';
    resetDeleteListConfirm();
    saveState();
    renderAll();
    showToast(`Deleted "${list.name}".`);
  });

  el.searchInput.addEventListener('input', (e) => {
    uiState.search = e.target.value;
    renderAll();
  });

  el.clearSearchBtn.addEventListener('click', () => {
    uiState.search = '';
    el.searchInput.value = '';
    renderAll();
    el.searchInput.focus();
  });

  el.statusFilterSelect.addEventListener('change', (e) => {
    uiState.status = e.target.value;
    renderAll();
  });

  el.priorityFilterSelect.addEventListener('change', (e) => {
    uiState.priority = e.target.value;
    renderAll();
  });

  el.resetFiltersBtn.addEventListener('click', () => {
    uiState.search = '';
    uiState.status = 'all';
    uiState.priority = 'all';
    state.activeListFilter = 'all';
    el.searchInput.value = '';
    renderAll();
  });

  el.newTaskPageBtn.addEventListener('click', createNewTaskPage);
  el.emptyNewPageBtn.addEventListener('click', createNewTaskPage);

  // Theme & Sound Controls
  el.themeBtn.addEventListener('click', () => el.themeDialog.showModal());
  el.closeThemeDialogBtn.addEventListener('click', () => el.themeDialog.close());

  el.coverChoices.addEventListener('click', (e) => {
    const btn = e.target.closest('.cover-chip');
    if (!btn) return;
    state.theme.cover = btn.dataset.cover;
    playSfx('ui-click');
    persistThemeToActiveBook();
    saveState();
    applyThemeAndAudio();
    if (uiState.mode === 'shelf') renderShelf();
  });

  el.paperChoices.addEventListener('click', (e) => {
    const btn = e.target.closest('.paper-chip');
    if (!btn) return;
    state.theme.paper = btn.dataset.paper;
    playSfx('ui-click');
    persistThemeToActiveBook();
    saveState();
    applyThemeAndAudio();
  });

  el.fontChoices.addEventListener('click', (e) => {
    const btn = e.target.closest('.paper-chip');
    if (!btn) return;
    state.theme.font = btn.dataset.font;
    playSfx('ui-click');
    persistThemeToActiveBook();
    saveState();
    applyThemeAndAudio();
  });

  el.spineChoices.addEventListener('click', (e) => {
    const btn = e.target.closest('.paper-chip');
    if (!btn) return;
    state.theme.spine = btn.dataset.spine;
    playSfx('ui-click');
    persistThemeToActiveBook();
    saveState();
    applyThemeAndAudio();
  });

  el.reopenSetupBtn.addEventListener('click', () => {
    el.themeDialog.close();
    openGuidedSetup();
  });

  el.soundToggleBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    syncMasterAudioGain();
    saveState();
    applyThemeAndAudio();
    if (state.soundEnabled) playSfx('check-on');
    showToast(state.soundEnabled ? 'Sound effects on.' : 'Sound effects muted.');
  });

  // Task Editing & Sub-Checklist
  el.taskCheckBtn.addEventListener('click', () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.completed = !task.completed;
    task.completedAt = task.completed ? Date.now() : null;
    playSfx(task.completed ? 'check-on' : 'check-off');
    if (task.completed) recordActivityToday();
    saveState();
    renderAll();
  });

  el.taskTitleInput.addEventListener('input', (e) => {
    const { visible, task, index } = getCurrentTaskAndIndex();
    if (!task) return;
    task.title = e.target.value;
    saveState();
    renderPageRail(visible, index);
  });

  el.taskListSelect.addEventListener('change', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.listId = e.target.value;
    saveState();
    renderAll();
  });

  el.taskPrioritySelect.addEventListener('change', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.priority = e.target.value;
    saveState();
    renderAll();
  });

  el.taskDueInput.addEventListener('change', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.dueDate = e.target.value || '';
    saveState();
    renderAll();
  });

  el.addStepForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const { task } = getCurrentTaskAndIndex();
    const text = el.newStepInput.value.trim();
    if (!task || !text) return;
    task.steps.push({ id: createId('step'), text, done: false });
    el.newStepInput.value = '';
    playSfx('step-add');
    saveState();
    renderSubChecklist(task);
  });

  el.taskNoteInput.addEventListener('input', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.note = e.target.value;
    saveState();
  });

  el.moodToggleBtn.addEventListener('click', () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.moodIndex = (task.moodIndex + 1) % MOODS.length;
    el.moodIcon.textContent = MOODS[task.moodIndex];
    playSfx('ui-click');
    saveState();
  });

  el.deleteTaskPageBtn.addEventListener('click', () => {
    if (uiState.isFlipping || uiState.isAnimatingBook) return;
    const { visible, task, index } = getCurrentTaskAndIndex();
    if (!task) return;
    uiState.isFlipping = true;
    playSfx('crumple');
    el.binderSpread.classList.add('crumpling');
    el.crumpleBall.classList.remove('hidden');

    setTimeout(async () => {
      if (task.photoId) await deletePhotoDataUrl(task.photoId);
      const nextCandidate = visible[index + 1] || visible[index - 1] || null;
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      state.currentTaskId = nextCandidate ? nextCandidate.id : null;
      el.binderSpread.classList.remove('crumpling');
      el.crumpleBall.classList.add('hidden');
      uiState.isFlipping = false;
      saveState();
      renderAll();
      showToast('Page crumpled & removed.');
    }, 520);
  });

  // Right Page Journaling, Stickers & Photos
  el.journalTextarea.addEventListener('input', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.journal = e.target.value;
    task.journalUpdatedAt = Date.now();
    if (task.journal.trim()) recordActivityToday();
    el.journalTimeStamp.textContent = formatTimestamp(task.journalUpdatedAt);
    saveState();
    renderWeekStrip();
  });

  el.locationInput.addEventListener('input', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.location = e.target.value;
    saveState();
  });

  el.nextPromptBtn.addEventListener('click', () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.customPrompt = null;
    task.promptIndex = pickUnusedPromptIndex(state.tasks, task.promptIndex);
    playSfx('ui-click');
    saveState();
    const prompt = PROMPTS[task.promptIndex];
    el.promptTitle.textContent = prompt.title;
    el.promptText.textContent = prompt.text;
  });

  el.likePromptBtn.addEventListener('click', () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.promptLiked = !task.promptLiked;
    playSfx(task.promptLiked ? 'check-on' : 'check-off');
    el.likePromptBtn.classList.toggle('liked', task.promptLiked);
    saveState();
  });

  el.copyPromptBtn.addEventListener('click', () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    const prompt = task.customPrompt || PROMPTS[task.promptIndex % PROMPTS.length];
    const prefix = task.journal.trim() ? `${task.journal.trimEnd()}\n\n` : '';
    task.journal = `${prefix}${prompt.text}\n`;
    task.journalUpdatedAt = Date.now();
    recordActivityToday();
    el.journalTextarea.value = task.journal;
    el.journalTimeStamp.textContent = formatTimestamp(task.journalUpdatedAt);
    playSfx('step-add');
    saveState();
    renderWeekStrip();
    el.journalTextarea.focus();
    showToast('Prompt added to journal.');
  });

  el.uploadPhotoBtn.addEventListener('click', () => el.photoFileInput.click());

  el.photoFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) attachPhotoFileToCurrentTask(file);
    el.photoFileInput.value = '';
  });

  el.removePhotoBtn.addEventListener('click', async () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    if (task.photoId) await deletePhotoDataUrl(task.photoId);
    task.photoId = '';
    task.photoCaption = '';
    saveState();
    renderAttachment(task);
    showToast('Photo removed.');
  });

  el.polaroidCaptionInput.addEventListener('input', (e) => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.photoCaption = e.target.value;
    saveState();
  });

  el.toggleStickerPickerBtn.addEventListener('click', () => {
    el.stickerPicker.classList.toggle('hidden');
  });

  el.stickerPicker.addEventListener('click', (e) => {
    const opt = e.target.closest('.sticker-option');
    const { task } = getCurrentTaskAndIndex();
    if (!opt || !task) return;
    task.sticker = opt.dataset.sticker;
    playSfx('step-add');
    saveState();
    renderAttachment(task);
  });

  el.clearStickerBtn.addEventListener('click', () => {
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    task.sticker = '';
    playSfx('check-off');
    saveState();
    renderAttachment(task);
  });

  // Paste image directly onto a spread
  document.addEventListener('paste', (e) => {
    if (uiState.mode !== 'notebook') return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          attachPhotoFileToCurrentTask(file);
        }
        break;
      }
    }
  });

  function animateCalendarSheet(direction) {
    if (!el.wallCalSheet) return;
    el.wallCalSheet.classList.remove('flipping-next', 'flipping-prev');
    void el.wallCalSheet.offsetWidth;
    el.wallCalSheet.classList.add(direction === 'next' ? 'flipping-next' : 'flipping-prev');
  }

  // Calendar Navigation & Weekly Digest Copy
  el.prevMonthBtn.addEventListener('click', () => {
    uiState.calMonth -= 1;
    if (uiState.calMonth < 0) {
      uiState.calMonth = 11;
      uiState.calYear -= 1;
    }
    playPageFlipSound('prev');
    renderCalendarSpread();
    animateCalendarSheet('prev');
  });

  el.nextMonthBtn.addEventListener('click', () => {
    uiState.calMonth += 1;
    if (uiState.calMonth > 11) {
      uiState.calMonth = 0;
      uiState.calYear += 1;
    }
    playPageFlipSound('next');
    renderCalendarSpread();
    animateCalendarSheet('next');
  });

  el.copyWeeklyDigestBtn.addEventListener('click', async () => {
    const weekAgoMs = Date.now() - 7 * 86400000;
    const lines = state.tasks
      .filter(
        (t) =>
          t.createdAt >= weekAgoMs ||
          (t.completedAt && t.completedAt >= weekAgoMs) ||
          (t.journalUpdatedAt && t.journalUpdatedAt >= weekAgoMs)
      )
      .map((t) => `${t.completed ? '[x]' : '[ ]'} ${t.title || 'Untitled'}${t.journal.trim() ? `\n    Journal: ${t.journal.trim()}` : ''}`);
    const digestText = lines.length > 0 ? lines.join('\n\n') : 'No entries in the last 7 days.';
    try {
      await navigator.clipboard.writeText(digestText);
      playSfx('ui-click');
      showToast('Weekly digest copied!');
    } catch {
      showToast('Could not access clipboard.');
    }
  });

  // -------------------------------------------------------------------------
  // Bookmark Ribbon Pinning, Quiet Focus Timer, Margin Sketch Pad, Lightbox,
  // Corner-Drag Turning, Wrap Up Today, Print, and Ctrl/Cmd + K Palette
  // -------------------------------------------------------------------------
  if (el.printSpreadBtn) {
    el.printSpreadBtn.addEventListener('click', () => {
      closeAllTopPopovers();
      window.print();
    });
  }

  if (el.pinRibbonBtn) {
    el.pinRibbonBtn.addEventListener('click', () => {
      const { visible, task, index } = getCurrentTaskAndIndex();
      if (!task) return;
      task.pinned = !task.pinned;
      playSfx(task.pinned ? 'step-add' : 'check-off');
      saveState();
      el.pinRibbonBtn.classList.toggle('pinned', task.pinned);
      el.pinRibbonBtn.setAttribute('aria-pressed', String(task.pinned));
      renderPageRail(visible, index);
      showToast(task.pinned ? 'Pinned page with bookmark ribbon.' : 'Unpinned bookmark ribbon.');
    });
  }

  // Quiet Paper Focus Timer (25m / 20m)
  let focusDurationMins = 25;
  let focusRemainingSec = focusDurationMins * 60;
  let focusInterval = null;

  function renderFocusTimer() {
    if (!el.focusTimerLabel) return;
    const mins = String(Math.floor(focusRemainingSec / 60)).padStart(2, '0');
    const secs = String(focusRemainingSec % 60).padStart(2, '0');
    el.focusTimerLabel.textContent = `${mins}:${secs}`;
    const dot = el.focusTimerBtn?.querySelector('.focus-dot');
    if (dot) dot.classList.toggle('running', Boolean(focusInterval));
  }

  function stopFocusTimer() {
    if (focusInterval) {
      clearInterval(focusInterval);
      focusInterval = null;
    }
    renderFocusTimer();
  }

  if (el.focusModeBtn) {
    el.focusModeBtn.addEventListener('click', () => {
      stopFocusTimer();
      focusDurationMins = focusDurationMins === 25 ? 20 : 25;
      focusRemainingSec = focusDurationMins * 60;
      el.focusModeBtn.textContent = `${focusDurationMins}m`;
      playSfx('ui-click');
      renderFocusTimer();
    });
  }

  if (el.focusTimerBtn) {
    el.focusTimerBtn.addEventListener('click', () => {
      playSfx('ui-click');
      if (focusInterval) {
        stopFocusTimer();
        return;
      }
      if (focusRemainingSec <= 0) focusRemainingSec = focusDurationMins * 60;
      focusInterval = setInterval(() => {
        focusRemainingSec -= 1;
        if (focusRemainingSec <= 0) {
          focusRemainingSec = 0;
          stopFocusTimer();
          playSfx('bell');
          const { task } = getCurrentTaskAndIndex();
          if (task) {
            const stamp = `Focused ${focusDurationMins}m on this page.`;
            task.journal = task.journal.trim() ? `${task.journal.trimEnd()}\n${stamp}` : stamp;
            task.journalUpdatedAt = Date.now();
            recordActivityToday();
            saveState();
            el.journalTextarea.value = task.journal;
            el.journalTimeStamp.textContent = formatTimestamp(task.journalUpdatedAt);
          }
          showToast(`${focusDurationMins}-minute focus block complete!`);
        } else {
          renderFocusTimer();
        }
      }, 1000);
      renderFocusTimer();
    });
  }

  // Optional Margin Sketch Pad (HiDPI & Evening Ink Contrast Aware)
  let isSketchOpen = false;
  let isDrawingSketch = false;

  function resizeAndRedrawSketch(task) {
    const canvas = el.marginSketchCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(112 * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, 112);
    if (task?.sketchData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, 112);
      };
      img.src = task.sketchData;
    }
  }

  function loadSketchForTask(task) {
    if (!el.marginSketchWrap) return;
    const hasSketch = Boolean(task?.sketchData);
    isSketchOpen = hasSketch || isSketchOpen;
    el.marginSketchWrap.classList.toggle('hidden', !isSketchOpen || !task);
    if (el.toggleSketchBtn) {
      el.toggleSketchBtn.setAttribute('aria-pressed', String(isSketchOpen));
    }
    if (isSketchOpen && task) {
      requestAnimationFrame(() => resizeAndRedrawSketch(task));
    }
  }

  if (el.toggleSketchBtn) {
    el.toggleSketchBtn.addEventListener('click', () => {
      const { task } = getCurrentTaskAndIndex();
      if (!task) return;
      isSketchOpen = !isSketchOpen;
      playSfx('ui-click');
      el.marginSketchWrap.classList.toggle('hidden', !isSketchOpen);
      el.toggleSketchBtn.setAttribute('aria-pressed', String(isSketchOpen));
      if (isSketchOpen) requestAnimationFrame(() => resizeAndRedrawSketch(task));
    });
  }

  if (el.marginSketchCanvas) {
    const getPos = (evt) => {
      const rect = el.marginSketchCanvas.getBoundingClientRect();
      return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
    };
    el.marginSketchCanvas.addEventListener('pointerdown', (e) => {
      const { task } = getCurrentTaskAndIndex();
      if (!task) return;
      isDrawingSketch = true;
      el.marginSketchCanvas.setPointerCapture(e.pointerId);
      const ctx = el.marginSketchCanvas.getContext('2d');
      const pt = getPos(e);
      ctx.strokeStyle = state.theme.paper === 'evening' ? '#eee7d8' : '#1a1818';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
    });
    el.marginSketchCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawingSketch) return;
      const ctx = el.marginSketchCanvas.getContext('2d');
      const pt = getPos(e);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    });
    const finishSketchStroke = () => {
      if (!isDrawingSketch) return;
      isDrawingSketch = false;
      const { task } = getCurrentTaskAndIndex();
      if (task) {
        task.sketchData = el.marginSketchCanvas.toDataURL('image/png');
        saveState();
      }
    };
    el.marginSketchCanvas.addEventListener('pointerup', finishSketchStroke);
    el.marginSketchCanvas.addEventListener('pointercancel', finishSketchStroke);
  }

  if (el.clearSketchBtn) {
    el.clearSketchBtn.addEventListener('click', () => {
      const { task } = getCurrentTaskAndIndex();
      if (!task || !el.marginSketchCanvas) return;
      const ctx = el.marginSketchCanvas.getContext('2d');
      ctx.clearRect(0, 0, el.marginSketchCanvas.width, el.marginSketchCanvas.height);
      task.sketchData = '';
      playSfx('crumple');
      saveState();
    });
  }

  // Polaroid Lightbox
  if (el.polaroidImg && el.polaroidLightbox) {
    el.polaroidImg.addEventListener('click', () => {
      const { task } = getCurrentTaskAndIndex();
      if (!task || !el.polaroidImg.src) return;
      el.lightboxImg.src = el.polaroidImg.src;
      el.lightboxCaption.textContent = task.photoCaption || task.title || 'Page Snapshot';
      el.lightboxDate.textContent = new Date(task.createdAt).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric'
      });
      playSfx('ui-click');
      el.polaroidLightbox.showModal();
    });
    el.closeLightboxBtn.addEventListener('click', () => el.polaroidLightbox.close());
    el.polaroidLightbox.addEventListener('click', (e) => {
      if (e.target === el.polaroidLightbox) el.polaroidLightbox.close();
    });
  }

  // Interactive Corner Drag Page Turning (>= 35% Snaps, < 35% Springs Back)
  let dragTurnState = null;
  let lastRustleAt = 0;

  function setupCornerDrag(cornerEl, direction) {
    if (!cornerEl || !el.dragFlipSheet) return;
    cornerEl.addEventListener('mouseenter', () => {
      const now = Date.now();
      if (now - lastRustleAt > 400) {
        lastRustleAt = now;
        playSfx('corner-rustle');
      }
    });
    cornerEl.addEventListener('pointerdown', (e) => {
      if (uiState.isFlipping || uiState.mode !== 'notebook') return;
      const { index } = getCurrentTaskAndIndex();
      if (direction === 'prev' && index <= 0) return;
      e.preventDefault();
      cornerEl.setPointerCapture(e.pointerId);
      const spreadRect = el.binderSpread.getBoundingClientRect();
      dragTurnState = {
        direction,
        startX: e.clientX,
        halfWidth: Math.max(160, spreadRect.width * 0.48),
        progress: 0
      };
      document.body.classList.add('is-dragging-page');
      el.dragFlipSheet.className = `drag-flip-sheet ${direction === 'next' ? 'from-right' : 'from-left'}`;
      el.dragFlipSheet.style.transition = 'none';
      el.dragFlipSheet.style.transform = 'rotateY(0deg)';
      playSfx('corner-rustle');
    });

    cornerEl.addEventListener('pointermove', (e) => {
      if (!dragTurnState || dragTurnState.direction !== direction) return;
      const dx = direction === 'next'
        ? Math.max(0, dragTurnState.startX - e.clientX)
        : Math.max(0, e.clientX - dragTurnState.startX);
      const progress = Math.min(1, dx / dragTurnState.halfWidth);
      dragTurnState.progress = progress;
      const deg = direction === 'next' ? -progress * 155 : progress * 155;
      el.dragFlipSheet.style.transform = `perspective(1800px) rotateY(${deg}deg)`;
    });

    const endCornerDrag = () => {
      if (!dragTurnState || dragTurnState.direction !== direction) return;
      const progress = dragTurnState.progress;
      dragTurnState = null;
      document.body.classList.remove('is-dragging-page');
      el.dragFlipSheet.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
      if (progress >= 0.35) {
        const endDeg = direction === 'next' ? -175 : 175;
        el.dragFlipSheet.style.transform = `perspective(1800px) rotateY(${endDeg}deg)`;
        setTimeout(() => {
          el.dragFlipSheet.className = 'drag-flip-sheet hidden';
          el.dragFlipSheet.style.transform = '';
          if (direction === 'next') {
            flipNextOrCreateBlankPage();
          } else {
            const { index } = getCurrentTaskAndIndex();
            if (index > 0) flipToIndex(index - 1, 'prev');
          }
        }, 120);
      } else {
        el.dragFlipSheet.style.transform = 'perspective(1800px) rotateY(0deg)';
        setTimeout(() => {
          el.dragFlipSheet.className = 'drag-flip-sheet hidden';
          el.dragFlipSheet.style.transform = '';
        }, 240);
      }
    };
    cornerEl.addEventListener('pointerup', endCornerDrag);
    cornerEl.addEventListener('pointercancel', endCornerDrag);
  }
  setupCornerDrag(el.pageCornerNext, 'next');
  setupCornerDrag(el.pageCornerPrev, 'prev');

  // Wrap Up Today Ritual in Wall Calendar
  if (el.wrapUpTodayBtn) {
    el.wrapUpTodayBtn.addEventListener('click', () => {
      const todayISO = toLocalISODate();
      if (!Array.isArray(state.sealedDates)) state.sealedDates = [];
      if (!state.sealedDates.includes(todayISO)) {
        state.sealedDates.push(todayISO);
      }
      const todayTasks = getTasksForDate(todayISO);
      const doneCount = todayTasks.filter((t) => t.completed).length;
      const journalCount = todayTasks.filter((t) => t.journal.trim().length > 0).length;
      const openDueToday = state.tasks.filter((t) => !t.completed && t.dueDate === todayISO);

      playSfx('bell');
      saveState();
      renderCalendarSpread();

      if (el.wrapUpBanner && el.wrapUpSummaryText) {
        el.wrapUpSummaryText.textContent = `Day sealed ✓ — ${doneCount} completed, ${journalCount} journaled today.`;
        el.wrapUpBanner.classList.remove('hidden');
        if (el.carryTomorrowBtn) {
          el.carryTomorrowBtn.classList.toggle('hidden', openDueToday.length === 0);
        }
      }
      showToast('Today stamped & wrapped up.');
    });
  }

  if (el.carryTomorrowBtn) {
    el.carryTomorrowBtn.addEventListener('click', () => {
      const todayISO = toLocalISODate();
      const tomorrowISO = addDaysISO(1);
      let moved = 0;
      state.tasks.forEach((t) => {
        if (!t.completed && t.dueDate === todayISO) {
          t.dueDate = tomorrowISO;
          moved += 1;
        }
      });
      if (moved > 0) {
        playSfx('step-add');
        saveState();
        renderAll();
        el.carryTomorrowBtn.classList.add('hidden');
        showToast(`Carried ${moved} unfinished page${moved > 1 ? 's' : ''} to tomorrow.`);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Pinterest-Style Editorial Weekly Timetable (Per-Book & Theme-Matched)
  // -------------------------------------------------------------------------
  const TT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const TT_TONE_LABELS = {
    sand: 'Focus & Core',
    sage: 'Habit & Wellness',
    accent: 'Deep Priority',
    slate: 'Practical / Lab',
    cream: 'Admin & Meeting'
  };

  let editingTtBlockId = null;
  let draftTtDays = new Set([0]);
  let draftTtTone = 'sand';

  function formatHourRange(h) {
    const fmt = (hr) => {
      const h12 = hr % 12 === 0 ? 12 : hr % 12;
      return `${h12}:00`;
    };
    return `${fmt(h)} - ${fmt(h + 1)}`;
  }

  function getActiveTimetableBookId() {
    const list = state.activeListFilter === 'all' ? null : getListById(state.activeListFilter);
    return list && list.showOnShelf ? list.id : 'all';
  }

  function createDefaultTimetableForBook(bookId) {
    const book = bookId === 'all'
      ? { name: state.notebookName && state.notebookName !== 'All Lists' ? state.notebookName : 'Weekly Routine' }
      : getListById(bookId);
    const titleLabel = book?.name || 'Weekly Routine';
    const extraIds = getExtraShelfBookIds();
    const bookTasks = state.tasks
      .filter((t) => (bookId === 'all' ? !extraIds.has(t.listId) : t.listId === bookId))
      .slice(0, 3);
    const task1 = bookTasks[0]?.title?.slice(0, 22) || 'Morning Focus';
    const task2 = bookTasks[1]?.title?.slice(0, 22) || 'Core Practice';
    const task3 = bookTasks[2]?.title?.slice(0, 22) || 'Evening Review';

    return {
      title: 'Weekly Schedule',
      subtitle: `${titleLabel.toUpperCase()} · TIME BLOCKS`,
      showWeekend: false,
      blocks: [
        { id: createId('tt'), title: task1, sub: 'Deep Focus Block', startHour: 8, endHour: 10, days: [0, 1], tone: 'sand' },
        { id: createId('tt'), title: task2, sub: 'Notebook Session', startHour: 10, endHour: 12, days: [0, 1], tone: 'sage' },
        { id: createId('tt'), title: 'Check-In & Notes', sub: 'Mid-week review', startHour: 10, endHour: 12, days: [3], tone: 'sage' },
        { id: createId('tt'), title: 'Org / Weekly Prep', sub: 'Quiet Desk', startHour: 8, endHour: 12, days: [4], tone: 'cream' },
        { id: createId('tt'), title: 'Midday Break & Walk', sub: 'Unplugged reset', startHour: 12, endHour: 14, days: [0, 1, 2, 3, 4], tone: 'sand' },
        { id: createId('tt'), title: 'Active Sprint', sub: '25m Focus Pill', startHour: 14, endHour: 17, days: [1], tone: 'slate' },
        { id: createId('tt'), title: task3, sub: 'Journal & Wrap', startHour: 14, endHour: 17, days: [3], tone: 'slate' },
        { id: createId('tt'), title: 'Skill / Practice', sub: 'Desk Session', startHour: 15, endHour: 18, days: [0], tone: 'accent' },
        { id: createId('tt'), title: 'Weekly Digest', sub: 'Calendar Seal', startHour: 14, endHour: 16, days: [4], tone: 'sage' }
      ]
    };
  }

  function getActiveTimetable() {
    if (!state.timetables || typeof state.timetables !== 'object') state.timetables = {};
    const bookId = getActiveTimetableBookId();
    if (!state.timetables[bookId]) {
      state.timetables[bookId] = createDefaultTimetableForBook(bookId);
      saveState();
    }
    return state.timetables[bookId];
  }

  function splitContiguousDays(daysArray, maxDayIdx) {
    const sorted = [...new Set(daysArray.filter((d) => d >= 0 && d <= maxDayIdx))].sort((a, b) => a - b);
    const runs = [];
    sorted.forEach((d) => {
      const prev = runs[runs.length - 1];
      if (prev && prev[prev.length - 1] === d - 1) {
        prev.push(d);
      } else {
        runs.push([d]);
      }
    });
    return runs;
  }

  function renderTimetable() {
    if (!el.timetableStage || !el.ttGrid) return;
    const tt = getActiveTimetable();
    const dayCount = tt.showWeekend ? 7 : 5;
    const blocks = Array.isArray(tt.blocks) ? tt.blocks : [];

    el.ttTitleInput.value = tt.title || 'Weekly Schedule';
    el.ttSubtitleInput.value = tt.subtitle || '';
    el.ttWeekendToggle.textContent = tt.showWeekend ? 'Mon–Sun (7d)' : 'Mon–Fri (5d)';
    el.ttWeekendToggle.setAttribute('aria-pressed', String(Boolean(tt.showWeekend)));

    const startHour = blocks.reduce((m, b) => Math.min(m, b.startHour ?? 8), 8);
    const endHour = blocks.reduce((m, b) => Math.max(m, b.endHour ?? 18), 18);
    const hourCount = Math.max(8, endHour - startHour);

    el.ttBoard.style.setProperty('--tt-days', String(dayCount));
    el.ttBoard.style.setProperty('--tt-hours', String(hourCount));

    // Header Day Pills
    el.ttHeaderRow.textContent = '';
    const timePill = document.createElement('span');
    timePill.className = 'tt-pill tt-pill-time';
    timePill.textContent = 'Time';
    el.ttHeaderRow.appendChild(timePill);

    const todayIdx = (new Date().getDay() + 6) % 7;
    for (let d = 0; d < dayCount; d += 1) {
      const pill = document.createElement('span');
      pill.className = `tt-pill${d === todayIdx ? ' is-today' : ''}`;
      pill.textContent = TT_DAYS[d];
      el.ttHeaderRow.appendChild(pill);
    }

    // Time Axis Labels
    el.ttTimeAxis.textContent = '';
    for (let h = startHour; h < endHour; h += 1) {
      const lbl = document.createElement('div');
      lbl.className = 'tt-hour-label';
      lbl.textContent = formatHourRange(h);
      el.ttTimeAxis.appendChild(lbl);
    }

    // Background Clickable Hour Slots + Foreground Spanning Blocks
    el.ttGrid.textContent = '';
    for (let r = 0; r < hourCount; r += 1) {
      for (let c = 0; c < dayCount; c += 1) {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'tt-slot';
        slot.style.gridColumn = String(c + 1);
        slot.style.gridRow = String(r + 1);
        slot.setAttribute('aria-label', `Add block on ${TT_DAYS[c]} at ${formatHourRange(startHour + r)}`);
        slot.addEventListener('click', () => openTtBlockDialog(null, c, startHour + r));
        el.ttGrid.appendChild(slot);
      }
    }

    const usedTones = new Set();
    blocks.forEach((b) => {
      const runs = splitContiguousDays(b.days || [0], dayCount - 1);
      runs.forEach((run) => {
        const colStart = run[0] + 1;
        const colEnd = run[run.length - 1] + 2;
        const rowStart = Math.max(1, (b.startHour - startHour) + 1);
        const rowEnd = Math.min(hourCount + 1, Math.max(rowStart + 1, (b.endHour - startHour) + 1));
        const tone = TT_TONE_LABELS[b.tone] ? b.tone : 'sand';
        usedTones.add(tone);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'tt-block';
        card.dataset.tone = tone;
        card.style.gridColumn = `${colStart} / ${colEnd}`;
        card.style.gridRow = `${rowStart} / ${rowEnd}`;

        const tEl = document.createElement('div');
        tEl.className = 'tt-block-title';
        tEl.textContent = b.title || 'Untitled';
        card.appendChild(tEl);

        if (b.sub) {
          const sEl = document.createElement('div');
          sEl.className = 'tt-block-sub';
          sEl.textContent = b.sub;
          card.appendChild(sEl);
        }

        card.addEventListener('click', () => openTtBlockDialog(b));
        el.ttGrid.appendChild(card);
      });
    });

    // Live "Now" Horizontal Needle
    const now = new Date();
    const curHrs = now.getHours() + now.getMinutes() / 60;
    if (curHrs >= startHour && curHrs <= endHour) {
      const pct = ((curHrs - startHour) / hourCount) * 100;
      el.ttNowLine.style.top = `${pct}%`;
      el.ttNowBadge.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      el.ttNowLine.classList.remove('hidden');
    } else {
      el.ttNowLine.classList.add('hidden');
    }

    // Bottom Color Key Legend
    el.ttLegendRow.textContent = '';
    const tonesToShow = usedTones.size > 0 ? [...usedTones] : ['sand', 'sage', 'accent'];
    tonesToShow.forEach((tone) => {
      const item = document.createElement('div');
      item.className = 'tt-legend-item';
      const dot = document.createElement('span');
      dot.className = 'tt-tone-dot';
      dot.dataset.tone = tone;
      const txt = document.createElement('span');
      txt.textContent = TT_TONE_LABELS[tone] || tone;
      item.append(dot, txt);
      el.ttLegendRow.appendChild(item);
    });
  }

  function populateTtTimeSelects() {
    if (!el.ttStartSelect || !el.ttEndSelect) return;
    el.ttStartSelect.textContent = '';
    el.ttEndSelect.textContent = '';
    for (let h = 6; h <= 21; h += 1) {
      const label = `${String(h).padStart(2, '0')}:00`;
      if (h < 21) {
        const o1 = document.createElement('option');
        o1.value = String(h);
        o1.textContent = label;
        el.ttStartSelect.appendChild(o1);
      }
      if (h > 6) {
        const o2 = document.createElement('option');
        o2.value = String(h);
        o2.textContent = label;
        el.ttEndSelect.appendChild(o2);
      }
    }
  }
  populateTtTimeSelects();

  function syncTtDialogChips() {
    el.ttDayChips.querySelectorAll('.tt-day-chip').forEach((chip) => {
      const d = Number(chip.dataset.day);
      chip.classList.toggle('selected', draftTtDays.has(d));
    });
    el.ttToneChips.querySelectorAll('.tt-tone-chip').forEach((chip) => {
      chip.classList.toggle('selected', chip.dataset.tone === draftTtTone);
    });
  }

  function openTtBlockDialog(existingBlock = null, defaultDay = 0, defaultHour = 9) {
    if (!el.ttBlockDialog) return;
    editingTtBlockId = existingBlock ? existingBlock.id : null;
    el.ttBlockDialogTitle.textContent = existingBlock ? 'Edit Schedule Block' : 'Add Schedule Block';
    el.ttBlockTitleInput.value = existingBlock ? existingBlock.title : '';
    el.ttBlockSubInput.value = existingBlock ? (existingBlock.sub || '') : '';
    const startH = existingBlock ? existingBlock.startHour : Math.min(20, Math.max(6, defaultHour));
    const endH = existingBlock ? existingBlock.endHour : Math.min(21, startH + 1);
    el.ttStartSelect.value = String(startH);
    el.ttEndSelect.value = String(endH);
    draftTtDays = new Set(existingBlock?.days?.length ? existingBlock.days : [defaultDay]);
    draftTtTone = existingBlock?.tone || 'sand';
    el.ttDeleteBlockBtn.classList.toggle('hidden', !existingBlock);
    syncTtDialogChips();
    playSfx('ui-click');
    el.ttBlockDialog.showModal();
    el.ttBlockTitleInput.focus();
  }

  if (el.ttTitleInput) {
    el.ttTitleInput.addEventListener('input', (e) => {
      getActiveTimetable().title = e.target.value;
      saveState();
    });
  }
  if (el.ttSubtitleInput) {
    el.ttSubtitleInput.addEventListener('input', (e) => {
      getActiveTimetable().subtitle = e.target.value;
      saveState();
    });
  }
  if (el.ttWeekendToggle) {
    el.ttWeekendToggle.addEventListener('click', () => {
      const tt = getActiveTimetable();
      tt.showWeekend = !tt.showWeekend;
      playSfx('ui-click');
      saveState();
      renderTimetable();
    });
  }
  if (el.ttAddBlockBtn) {
    el.ttAddBlockBtn.addEventListener('click', () => openTtBlockDialog(null, 0, 9));
  }
  if (el.ttAiFillBtn) {
    el.ttAiFillBtn.addEventListener('click', () => {
      const tt = getActiveTimetable();
      const bookId = getActiveTimetableBookId();
      const fresh = createDefaultTimetableForBook(bookId);
      tt.blocks = fresh.blocks;
      playSfx('sparkle');
      saveState();
      renderTimetable();
      showToast('AI refreshed weekly timetable from your notebook!');
    });
  }
  if (el.ttDayChips) {
    el.ttDayChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.tt-day-chip');
      if (!chip) return;
      const d = Number(chip.dataset.day);
      if (draftTtDays.has(d) && draftTtDays.size > 1) {
        draftTtDays.delete(d);
      } else {
        draftTtDays.add(d);
      }
      playSfx('ui-click');
      syncTtDialogChips();
    });
  }
  if (el.ttWeekdaysPresetBtn) {
    el.ttWeekdaysPresetBtn.addEventListener('click', () => {
      draftTtDays = new Set([0, 1, 2, 3, 4]);
      playSfx('ui-click');
      syncTtDialogChips();
    });
  }
  if (el.ttToneChips) {
    el.ttToneChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.tt-tone-chip');
      if (!chip) return;
      draftTtTone = chip.dataset.tone;
      playSfx('ui-click');
      syncTtDialogChips();
    });
  }
  if (el.ttCancelBlockBtn) {
    el.ttCancelBlockBtn.addEventListener('click', () => el.ttBlockDialog.close());
  }
  if (el.ttDeleteBlockBtn) {
    el.ttDeleteBlockBtn.addEventListener('click', () => {
      if (!editingTtBlockId) return;
      const tt = getActiveTimetable();
      tt.blocks = tt.blocks.filter((b) => b.id !== editingTtBlockId);
      playSfx('crumple');
      saveState();
      el.ttBlockDialog.close();
      renderTimetable();
      showToast('Removed schedule block.');
    });
  }
  if (el.ttBlockForm) {
    el.ttBlockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = el.ttBlockTitleInput.value.trim();
      if (!title) return;
      const sub = el.ttBlockSubInput.value.trim();
      const startHour = Number(el.ttStartSelect.value);
      let endHour = Number(el.ttEndSelect.value);
      if (endHour <= startHour) endHour = Math.min(21, startHour + 1);
      const days = [...draftTtDays].sort((a, b) => a - b);
      const tt = getActiveTimetable();
      if (days.some((d) => d >= 5)) tt.showWeekend = true;

      if (editingTtBlockId) {
        const idx = tt.blocks.findIndex((b) => b.id === editingTtBlockId);
        if (idx >= 0) {
          tt.blocks[idx] = { ...tt.blocks[idx], title, sub, startHour, endHour, days, tone: draftTtTone };
        }
      } else {
        tt.blocks.push({
          id: createId('tt'),
          title,
          sub,
          startHour,
          endHour,
          days,
          tone: draftTtTone
        });
      }
      playSfx('step-add');
      saveState();
      el.ttBlockDialog.close();
      renderTimetable();
      showToast('Timetable updated.');
    });
  }

  // Ctrl/Cmd + K Command Palette
  let paletteItems = [];
  let paletteActiveIdx = 0;

  function buildPaletteItems(query) {
    const q = query.trim().toLowerCase();
    const groups = [];
    const actions = [
      { group: 'Actions', label: 'New Blank Page', hint: 'Page', run: () => createNewTaskPage() },
      { group: 'Actions', label: 'Open Weekly Timetable', hint: 'Schedule', run: () => setMode('timetable') },
      { group: 'Actions', label: 'Open Wall Calendar', hint: 'View', run: () => setMode('calendar') },
      { group: 'Actions', label: 'Go to Notebook Shelf', hint: 'View', run: () => setMode('shelf') },
      { group: 'Actions', label: 'Pin / Unpin Current Page', hint: 'Ribbon', run: () => el.pinRibbonBtn?.click() },
      { group: 'Actions', label: 'Print Page or Calendar', hint: 'Print', run: () => window.print() },
      {
        group: 'Actions',
        label: `Switch Paper: ${state.theme.paper === 'evening' ? 'Classic Ruled' : 'Evening Ink (Dark)'}`,
        hint: 'Paper',
        run: () => {
          state.theme.paper = state.theme.paper === 'evening' ? 'ruled' : 'evening';
          persistThemeToActiveBook();
          saveState();
          renderAll();
        }
      }
    ];
    const books = getShelfBooks().map((b) => ({
      group: 'Notebooks',
      label: b.name,
      hint: `${b.count} pages`,
      run: () => openBookFromShelf(b.id)
    }));
    const pages = state.tasks.slice(0, 24).map((t) => ({
      group: 'Pages',
      label: `${t.pinned ? '📌 ' : ''}${t.title || 'Untitled page'}`,
      hint: t.completed ? 'Done' : 'Active',
      run: () => jumpToTaskPage(t.id)
    }));

    const all = [...actions, ...books, ...pages].filter(
      (item) => !q || `${item.group} ${item.label}`.toLowerCase().includes(q)
    );
    paletteItems = all;
    paletteActiveIdx = 0;
    el.paletteResults.textContent = '';
    if (all.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'palette-group-label';
      empty.textContent = 'No matching commands or pages';
      el.paletteResults.appendChild(empty);
      return;
    }
    let lastGroup = '';
    all.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const grp = document.createElement('div');
        grp.className = 'palette-group-label';
        grp.textContent = lastGroup;
        el.paletteResults.appendChild(grp);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `palette-item${idx === 0 ? ' active' : ''}`;
      btn.setAttribute('role', 'option');
      const left = document.createElement('span');
      left.textContent = item.label;
      const right = document.createElement('span');
      right.className = 'palette-item-hint';
      right.textContent = item.hint;
      btn.append(left, right);
      btn.addEventListener('click', () => {
        el.commandPaletteDialog.close();
        playSfx('ui-click');
        item.run();
      });
      el.paletteResults.appendChild(btn);
    });
  }

  function openCommandPalette() {
    if (!el.commandPaletteDialog) return;
    el.paletteSearchInput.value = '';
    buildPaletteItems('');
    playSfx('ui-click');
    el.commandPaletteDialog.showModal();
    setTimeout(() => el.paletteSearchInput.focus(), 30);
  }

  if (el.cmdPaletteBtn) el.cmdPaletteBtn.addEventListener('click', openCommandPalette);
  if (el.closePaletteBtn) el.closePaletteBtn.addEventListener('click', () => el.commandPaletteDialog.close());
  if (el.commandPaletteDialog) {
    el.commandPaletteDialog.addEventListener('click', (e) => {
      if (e.target === el.commandPaletteDialog) el.commandPaletteDialog.close();
    });
    el.paletteSearchInput.addEventListener('input', (e) => buildPaletteItems(e.target.value));
    el.paletteSearchInput.addEventListener('keydown', (e) => {
      const rendered = el.paletteResults.querySelectorAll('.palette-item');
      if (!rendered.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        paletteActiveIdx = (paletteActiveIdx + 1) % rendered.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        paletteActiveIdx = (paletteActiveIdx - 1 + rendered.length) % rendered.length;
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = paletteItems[paletteActiveIdx];
        el.commandPaletteDialog.close();
        if (chosen) {
          playSfx('ui-click');
          chosen.run();
        }
        return;
      }
      rendered.forEach((node, i) => node.classList.toggle('active', i === paletteActiveIdx));
      rendered[paletteActiveIdx]?.scrollIntoView({ block: 'nearest' });
    });
  }

  // Page Flipping & Touch Swipe Gestures
  el.prevPageBtn.addEventListener('click', () => {
    const { index } = getCurrentTaskAndIndex();
    if (index > 0) flipToIndex(index - 1, 'prev');
  });

  el.nextPageBtn.addEventListener('click', () => {
    flipNextOrCreateBlankPage();
  });

  let touchStartX = 0;
  let touchStartY = 0;
  el.binderSpread.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  el.binderSpread.addEventListener(
    'touchend',
    (e) => {
      if (uiState.mode !== 'notebook' || e.changedTouches.length !== 1) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        const { index } = getCurrentTaskAndIndex();
        if (dx < 0) {
          flipNextOrCreateBlankPage();
        } else if (dx > 0 && index > 0) {
          flipToIndex(index - 1, 'prev');
        }
      }
    },
    { passive: true }
  );

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
      return;
    }
    if (e.key === 'Escape') {
      closeAllTopPopovers();
      el.stickerPicker.classList.add('hidden');
      return;
    }
    const tag = document.activeElement?.tagName;
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      e.preventDefault();
      el.searchInput.focus();
      return;
    }
    if (uiState.mode === 'shelf' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      const books = getShelfBooks();
      if (e.key === 'ArrowLeft' && uiState.shelfIndex > 0) {
        uiState.shelfIndex -= 1;
        playPageFlipSound('prev');
        renderShelf();
      } else if (e.key === 'ArrowRight' && uiState.shelfIndex < books.length - 1) {
        uiState.shelfIndex += 1;
        playPageFlipSound('next');
        renderShelf();
      } else if (e.key === 'Enter') {
        const book = books[uiState.shelfIndex];
        if (book) openBookFromShelf(book.id);
      }
      return;
    }
    if (uiState.mode === 'notebook' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      if (e.key === 'ArrowLeft') {
        const { index } = getCurrentTaskAndIndex();
        if (index > 0) flipToIndex(index - 1, 'prev');
      } else if (e.key === 'ArrowRight') {
        flipNextOrCreateBlankPage();
      }
    }
  });

  // Account, Login & Cloud Sync Dialog Handlers
  function openAccountDialog() {
    closeAllTopPopovers();
    el.authErrorBanner.classList.add('hidden');
    el.sbUrlInput.value = cloud.url || '';
    el.sbKeyInput.value = cloud.key || '';
    renderSyncStatus();
    el.syncDialog.showModal();
  }

  el.accountBtn.addEventListener('click', openAccountDialog);
  el.syncBtn.addEventListener('click', openAccountDialog);
  el.closeSyncDialogBtn.addEventListener('click', () => el.syncDialog.close());
  el.profileDoneBtn.addEventListener('click', () => el.syncDialog.close());

  el.authTabSignIn.addEventListener('click', () => {
    uiState.authTab = 'signin';
    el.authErrorBanner.classList.add('hidden');
    renderAccountUI();
  });

  el.authTabSignUp.addEventListener('click', () => {
    uiState.authTab = 'signup';
    el.authErrorBanner.classList.add('hidden');
    renderAccountUI();
    el.authNameInput.focus();
  });

  el.localAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    el.authErrorBanner.classList.add('hidden');
    const email = el.authEmailInput.value.trim().toLowerCase();
    const password = el.authPasswordInput.value;
    const name = el.authNameInput.value.trim();

    if (!email || password.length < 4) {
      el.authErrorBanner.textContent = 'Enter a valid email and a password of at least 4 characters.';
      el.authErrorBanner.classList.remove('hidden');
      return;
    }

    if (uiState.authTab === 'signup') {
      if (accounts.users.some((u) => u.email === email)) {
        el.authErrorBanner.textContent = 'An account with this email already exists. Try signing in.';
        el.authErrorBanner.classList.remove('hidden');
        return;
      }
      const salt = createId('salt');
      const passwordHash = await hashPassword(password, salt);
      const newUser = {
        id: createId('usr'),
        name: name || email.split('@')[0],
        email,
        salt,
        passwordHash,
        createdAt: Date.now()
      };
      accounts.users.push(newUser);
      accounts.currentUserId = newUser.id;
      saveAccounts();
      state = createStarterState();
      saveState();
      el.authPasswordInput.value = '';
      el.syncDialog.close();
      uiState.mode = 'shelf';
      uiState.shelfIndex = 0;
      renderAll();
      showAuthLanding('signin', 'onboarding');
      transitionAfterSignIn(true, 'onboarding');
      showToast(`Welcome, ${newUser.name}!`);
      return;
    }

    const existing = accounts.users.find((u) => u.email === email);
    if (!existing) {
      el.authErrorBanner.textContent = 'No account found for this email. Switch to Create Account.';
      el.authErrorBanner.classList.remove('hidden');
      return;
    }
    const candidateHash = await hashPassword(password, existing.salt);
    if (candidateHash !== existing.passwordHash) {
      el.authErrorBanner.textContent = 'Incorrect password. Please try again.';
      el.authErrorBanner.classList.remove('hidden');
      return;
    }

    accounts.currentUserId = existing.id;
    saveAccounts();
    state = loadState(getActiveStorageKey());
    uiState.mode = 'shelf';
    uiState.shelfIndex = 0;
    el.authPasswordInput.value = '';
    el.syncDialog.close();
    renderAll();
    const wizardMode = state.onboarded ? 'new-book' : 'onboarding';
    showAuthLanding('signin', wizardMode);
    transitionAfterSignIn(true, wizardMode);
    showToast(`Signed in as ${existing.name}.`);
  });

  el.localSignOutBtn.addEventListener('click', () => {
    accounts.currentUserId = null;
    sessionStorage.removeItem('folio_guest_session');
    saveAccounts();
    state = loadState(STORAGE_KEY);
    uiState.mode = 'shelf';
    uiState.shelfIndex = 0;
    el.syncDialog.close();
    renderAll();
    showAuthLanding('signin');
    showToast('Signed out.');
  });

  el.sbSignUpBtn.addEventListener('click', async () => {
    try {
      const email = el.sbEmailInput.value.trim();
      const password = el.sbPasswordInput.value;
      if (!email || !password) throw new Error('Enter email and password.');
      const data = await supabaseAuthRequest('signup', { email, password });
      if (data.access_token) {
        cloud.session = data;
        saveCloudConfig();
        renderSyncStatus();
        await pushNotebookToCloud();
        showToast('Signed up & synced!');
      } else {
        showToast('Check your email to confirm signup.');
      }
    } catch (err) {
      el.authErrorBanner.textContent = `Cloud Error: ${err.message}`;
      el.authErrorBanner.classList.remove('hidden');
    }
  });

  el.sbSignInBtn.addEventListener('click', async () => {
    try {
      const email = el.sbEmailInput.value.trim();
      const password = el.sbPasswordInput.value;
      if (!email || !password) throw new Error('Enter email and password.');
      const data = await supabaseAuthRequest('token?grant_type=password', { email, password });
      cloud.session = data;
      saveCloudConfig();
      renderSyncStatus();
      const pulled = await pullNotebookFromCloud();
      if (!pulled) await pushNotebookToCloud();
      showToast('Signed in & synced!');
    } catch (err) {
      el.authErrorBanner.textContent = `Cloud Error: ${err.message}`;
      el.authErrorBanner.classList.remove('hidden');
    }
  });

  el.sbPushBtn.addEventListener('click', async () => {
    try {
      await pushNotebookToCloud();
      showToast('Pushed notebook to cloud.');
    } catch (err) {
      el.authErrorBanner.textContent = `Cloud Error: ${err.message}`;
      el.authErrorBanner.classList.remove('hidden');
    }
  });

  el.sbPullBtn.addEventListener('click', async () => {
    try {
      const ok = await pullNotebookFromCloud();
      showToast(ok ? 'Pulled latest notebook from cloud.' : 'No cloud backup found yet.');
    } catch (err) {
      el.authErrorBanner.textContent = `Cloud Error: ${err.message}`;
      el.authErrorBanner.classList.remove('hidden');
    }
  });

  el.sbSignOutBtn.addEventListener('click', () => {
    cloud.session = null;
    saveCloudConfig();
    renderSyncStatus();
    showToast('Signed out (local copy kept).');
  });

  // Export & Import JSON
  el.exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `folio-notebook-${toLocalISODate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Notebook exported.');
  });

  el.importBtn.addEventListener('click', () => el.importFileInput.click());

  el.importFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.lists) || !Array.isArray(parsed.tasks)) {
        throw new Error('Invalid format');
      }
      state.lists = parsed.lists;
      state.tasks = parsed.tasks.map(normalizeTask);
      state.activeListFilter = parsed.activeListFilter || 'all';
      state.currentTaskId = parsed.currentTaskId || (state.tasks[0]?.id ?? null);
      state.activityDates = Array.isArray(parsed.activityDates) ? parsed.activityDates : [toLocalISODate()];
      if (parsed.theme) state.theme = parsed.theme;
      state.soundEnabled = parsed.soundEnabled !== false;
      saveState();
      renderAll();
      showToast('Notebook restored.');
    } catch {
      showToast('Invalid JSON backup.');
    } finally {
      el.importFileInput.value = '';
    }
  });

  // =========================================================================
  // AI Tailoring Engine (Live Gemini API + Smart Local Topic Fallback)
  // =========================================================================
  function getAiKey() {
    try {
      return localStorage.getItem(AI_KEY_STORAGE) || '';
    } catch {
      return '';
    }
  }

  function setAiKey(key) {
    try {
      const cleaned = (key || '').trim();
      if (cleaned) localStorage.setItem(AI_KEY_STORAGE, cleaned);
      else localStorage.removeItem(AI_KEY_STORAGE);
    } catch {
      // ignore
    }
  }

  async function callGeminiJSON(promptText) {
    const key = getAiKey();
    if (!key) return null;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }
      })
    });
    if (!res.ok) throw new Error('Gemini API error');
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return JSON.parse(rawText);
  }

  function generateSmartLocalPlan(notebookName, topicGoal) {
    const combined = `${notebookName} ${topicGoal}`.toLowerCase();
    const today = toLocalISODate();

    if (/(study|exam|class|school|college|course|learn|physics|math|code|read)/i.test(combined)) {
      return {
        lists: [
          { name: 'Lectures & Notes', color: '#355c7d' },
          { name: 'Practice & Labs', color: '#b84a39' },
          { name: 'Revision', color: '#3b6e52' }
        ],
        tasks: [
          {
            listIdx: 0,
            title: `Map core syllabus for ${notebookName}`,
            note: topicGoal || 'Highlight high-weight chapters and key formulas.',
            priority: 'high',
            dueDate: today,
            steps: ['List main modules & deadlines', 'Gather textbook & lecture slides', 'Pick first 25-minute study block'],
            quoteTitle: 'Study Clarity',
            quoteText: `Mastery in ${notebookName} grows from small daily sessions, not last-minute marathons.`,
            journal: `Starting ${notebookName} today. Focusing on understanding concepts step by step rather than rushing.`,
            sticker: '📚 Deep Focus'
          },
          {
            listIdx: 1,
            title: 'Solve active recall problem set',
            note: 'Work through examples without peeking at solutions first.',
            priority: 'high',
            dueDate: addDaysISO(1),
            steps: ['Attempt 5 practice problems', 'Mark any tricky concepts', 'Write a 2-line summary of mistakes'],
            quoteTitle: 'Active Practice',
            quoteText: 'Struggling through one problem teaches more than rereading ten pages.',
            journal: '',
            sticker: '🎯 Priority'
          },
          {
            listIdx: 2,
            title: 'Weekly concept review & flashcards',
            note: 'Review notes from the past 3 days.',
            priority: 'medium',
            dueDate: addDaysISO(3),
            steps: ['Summarize key definitions', 'Quiz yourself aloud', 'Flag weak topics for tomorrow'],
            quoteTitle: 'Steady Recall',
            quoteText: 'Reviewing gently each week keeps knowledge fresh without stress.',
            journal: '',
            sticker: '✨ Spark'
          }
        ]
      };
    }

    if (/(fit|gym|workout|health|run|diet|habit|sleep|wellness)/i.test(combined)) {
      return {
        lists: [
          { name: 'Training', color: '#b84a39' },
          { name: 'Nutrition & Recovery', color: '#3b6e52' },
          { name: 'Daily Habits', color: '#b07521' }
        ],
        tasks: [
          {
            listIdx: 0,
            title: `Plan weekly routine for ${notebookName}`,
            note: topicGoal || 'Balance strength, movement, and rest days.',
            priority: 'high',
            dueDate: today,
            steps: ['Schedule 3–4 movement days', 'Prep workout clothes tonight', 'Track energy after session'],
            quoteTitle: 'Daily Momentum',
            quoteText: 'Showing up for twenty minutes on low-energy days builds lasting strength.',
            journal: `Setting up ${notebookName} to track consistency over intensity.`,
            sticker: '⭐ Milestone'
          },
          {
            listIdx: 1,
            title: 'Prep nourishing meals & hydration',
            note: 'Keep water bottle nearby all day.',
            priority: 'medium',
            dueDate: addDaysISO(1),
            steps: ['Plan 3 simple protein-rich meals', 'Stock fresh fruit & greens', 'Aim for 8 hours of sleep'],
            quoteTitle: 'Body & Mind',
            quoteText: 'Recovery is where your effort turns into real strength.',
            journal: '',
            sticker: '🌿 Botanical'
          },
          {
            listIdx: 2,
            title: 'Evening wind-down & stretch check-in',
            note: 'Log sleep quality and soreness.',
            priority: 'low',
            dueDate: addDaysISO(2),
            steps: ['10-minute mobility stretch', 'Screens off 30 mins early', 'Jot down today’s mood'],
            quoteTitle: 'Quiet Consistency',
            quoteText: 'Small daily habits quietly reshape how you feel each morning.',
            journal: '',
            sticker: '☕ Coffee Break'
          }
        ]
      };
    }

    if (/(work|startup|launch|project|client|career|build|app|design)/i.test(combined)) {
      return {
        lists: [
          { name: 'Core Milestones', color: '#b84a39' },
          { name: 'Deep Work', color: '#355c7d' },
          { name: 'Follow-Ups', color: '#3b6e52' }
        ],
        tasks: [
          {
            listIdx: 0,
            title: `Define top 3 outcomes for ${notebookName}`,
            note: topicGoal || 'Keep scope tight and measurable.',
            priority: 'high',
            dueDate: today,
            steps: ['Write the single most important deliverable', 'Break into today’s 1st hour', 'Clear non-essential noise'],
            quoteTitle: 'Focused Execution',
            quoteText: `Clarity turns ${notebookName} from a busy list into meaningful progress.`,
            journal: `Kicking off ${notebookName}. Defining clear milestones before diving into details.`,
            sticker: '🎯 Priority'
          },
          {
            listIdx: 1,
            title: '90-minute uninterrupted build block',
            note: 'Silence notifications and ship one visible piece.',
            priority: 'high',
            dueDate: addDaysISO(1),
            steps: ['Pick one concrete feature or doc', 'Work in 45-min focus sprint', 'Document next step before stopping'],
            quoteTitle: 'Craft & Flow',
            quoteText: 'One finished piece today beats three half-started ideas.',
            journal: '',
            sticker: '✨ Spark'
          },
          {
            listIdx: 2,
            title: 'Send updates & clear inbox replies',
            note: 'Batch replies in one afternoon window.',
            priority: 'medium',
            dueDate: addDaysISO(2),
            steps: ['Reply to priority messages', 'Update timeline notes', 'Plan tomorrow’s first task'],
            quoteTitle: 'Clean Wrap-Up',
            quoteText: 'Leaving clean notes today makes tomorrow morning effortless.',
            journal: '',
            sticker: '⭐ Milestone'
          }
        ]
      };
    }

    return {
      lists: [
        { name: 'Top Focus', color: '#b84a39' },
        { name: 'In Progress', color: '#355c7d' },
        { name: 'Ideas & Notes', color: '#3b6e52' }
      ],
      tasks: [
        {
          listIdx: 0,
          title: `First milestone for ${notebookName}`,
          note: topicGoal || 'Start with one clear, achievable step.',
          priority: 'high',
          dueDate: today,
          steps: ['Clarify what done looks like', 'Complete first 15-minute action', 'Log reflection on the right page'],
          quoteTitle: 'Tailored Focus',
          quoteText: `Every page in ${notebookName} is a calm space to turn intention into action.`,
          journal: `Opened ${notebookName}${topicGoal ? ` — ${topicGoal}` : ''}. Ready to take it one page at a time.`,
          sticker: '✨ Spark'
        },
        {
          listIdx: 1,
          title: `Build momentum on ${notebookName}`,
          note: 'Keep steps lightweight and visible.',
          priority: 'medium',
          dueDate: addDaysISO(1),
          steps: ['Review yesterday’s notes', 'Cross off one core step', 'Schedule next check-in'],
          quoteTitle: 'Steady Rhythm',
          quoteText: 'Consistent small pages create remarkable momentum over a single week.',
          journal: '',
          sticker: '🌿 Botanical'
        },
        {
          listIdx: 2,
          title: `Reflect & refine ${notebookName}`,
          note: 'Capture lessons learned and upcoming priorities.',
          priority: 'low',
          dueDate: addDaysISO(3),
          steps: ['Celebrate crossed-off items', 'Drop anything low-value', 'Set next week’s focus'],
          quoteTitle: 'Calm Review',
          quoteText: 'Writing things down frees your mind to focus on what truly matters.',
          journal: '',
          sticker: '⭐ Milestone'
        }
      ]
    };
  }

  async function tailorNotebookWithAI(notebookName, topicGoal, options = {}) {
    const { asNewBook = false, bookTheme = null } = options;
    let plan = null;
    if (getAiKey()) {
      try {
        const prompt = `You are designing a minimalist task & journal notebook titled "${notebookName}" with user goal "${topicGoal || 'General organization and reflection'}".
Return strict JSON with this exact shape:
{
  "lists": [
    { "name": "Short list name", "color": "#b84a39" }
  ],
  "tasks": [
    {
      "listIdx": 0,
      "title": "Actionable task title",
      "note": "Brief 1-sentence note",
      "priority": "high",
      "steps": ["Step 1", "Step 2", "Step 3"],
      "quoteTitle": "2-word theme",
      "quoteText": "Original encouraging quote tailored to ${notebookName}",
      "journal": "Short thoughtful starter reflection",
      "sticker": "✨ Spark"
    }
  ]
}
Include 3 lists (with distinct hex colors from #b84a39, #355c7d, #3b6e52, #b07521, #6b4c7a) and 4 concise tasks tailored specifically to "${notebookName}".`;
        const aiResult = await callGeminiJSON(prompt);
        if (aiResult && Array.isArray(aiResult.lists) && Array.isArray(aiResult.tasks) && aiResult.tasks.length > 0) {
          plan = aiResult;
        }
      } catch {
        plan = null;
      }
    }

    if (!plan) {
      plan = generateSmartLocalPlan(notebookName, topicGoal);
    }

    const now = Date.now();
    const chosenTheme = bookTheme ? { ...bookTheme } : { ...state.theme };
    const chosenPal = COVER_PALETTES[chosenTheme.cover] || COVER_PALETTES.crimson;

    if (asNewBook) {
      const newBookList = {
        id: createId('list'),
        name: notebookName.slice(0, 28),
        topic: topicGoal,
        color: chosenPal.accent,
        showOnShelf: true,
        bookTheme: chosenTheme,
        createdAt: now
      };
      const addedTasks = plan.tasks.map((t, idx) =>
        normalizeTask({
          id: createId('task'),
          listId: newBookList.id,
          title: String(t.title || 'New Task').slice(0, 140),
          note: String(t.note || '').slice(0, 240),
          steps: Array.isArray(t.steps)
            ? t.steps.slice(0, 5).map((s) => ({ id: createId('step'), text: String(s), done: false }))
            : [],
          priority: ['high', 'medium', 'low'].includes(t.priority) ? t.priority : 'medium',
          dueDate: t.dueDate || (idx === 0 ? toLocalISODate() : addDaysISO(idx)),
          completed: false,
          createdAt: now - (10000 - idx * 1000),
          journal: String(t.journal || ''),
          journalUpdatedAt: t.journal ? now : null,
          promptIndex: idx % PROMPTS.length,
          customPrompt: t.quoteText
            ? { title: String(t.quoteTitle || 'Tailored Focus'), text: String(t.quoteText) }
            : null,
          sticker: typeof t.sticker === 'string' ? t.sticker : ''
        })
      );
      if (!state.primaryBookTheme && uiState.savedThemeBackup) {
        state.primaryBookTheme = { ...uiState.savedThemeBackup };
      }
      state.onboarded = true;
      state.lists.push(newBookList);
      state.tasks.push(...addedTasks);
      state.activeListFilter = newBookList.id;
      state.currentTaskId = addedTasks[0]?.id || state.currentTaskId;
      uiState.justAddedShelfBookId = newBookList.id;
      saveState();
      return newBookList.id;
    }

    const createdLists = plan.lists.slice(0, 5).map((l, idx) => ({
      id: createId('list'),
      name: String(l.name || `List ${idx + 1}`).slice(0, 28),
      color: l.color || ['#b84a39', '#355c7d', '#3b6e52', '#b07521'][idx % 4],
      createdAt: now - (5000 - idx * 500)
    }));

    const createdTasks = plan.tasks.map((t, idx) => {
      const targetList = createdLists[t.listIdx] || createdLists[0];
      return normalizeTask({
        id: createId('task'),
        listId: targetList.id,
        title: String(t.title || 'New Task').slice(0, 140),
        note: String(t.note || '').slice(0, 240),
        steps: Array.isArray(t.steps)
          ? t.steps.slice(0, 5).map((s) => ({ id: createId('step'), text: String(s), done: false }))
          : [],
        priority: ['high', 'medium', 'low'].includes(t.priority) ? t.priority : 'medium',
        dueDate: t.dueDate || (idx === 0 ? toLocalISODate() : addDaysISO(idx)),
        completed: false,
        createdAt: now - (10000 - idx * 1000),
        journal: String(t.journal || ''),
        journalUpdatedAt: t.journal ? now : null,
        promptIndex: idx % PROMPTS.length,
        customPrompt: t.quoteText
          ? { title: String(t.quoteTitle || 'Tailored Focus'), text: String(t.quoteText) }
          : null,
        sticker: typeof t.sticker === 'string' ? t.sticker : ''
      });
    });

    state.notebookName = notebookName;
    state.notebookTopic = topicGoal;
    state.primaryBookTheme = chosenTheme;
    state.onboarded = true;
    state.lists = createdLists;
    state.tasks = createdTasks;
    state.activeListFilter = 'all';
    state.currentTaskId = createdTasks[0]?.id || null;
    saveState();
    return 'all';
  }

  // =========================================================================
  // Split Sign-In & Guided Onboarding Flow
  // =========================================================================
  function populateOnboardCoverChoices() {
    el.onboardCoverChoices.innerHTML = el.coverChoices.innerHTML;
  }

  let heroCloseTimer = null;

  function syncHeroBookPreview() {
    if (el.heroPagePaperLabel && el.onboardPaperSelect) {
      const opt = el.onboardPaperSelect.options[el.onboardPaperSelect.selectedIndex];
      el.heroPagePaperLabel.textContent = opt ? opt.textContent : 'Ruled Lines';
    }
    if (el.heroPageTitle) {
      const entered = el.onboardNameInput ? el.onboardNameInput.value.trim() : '';
      el.heroPageTitle.textContent = entered || (state.notebookName !== 'All Lists' ? state.notebookName : 'Daily Focus');
    }
    if (el.heroPageNote) {
      const topic = el.onboardTopicInput ? el.onboardTopicInput.value.trim() : '';
      el.heroPageNote.textContent = topic || 'Quiet progress on paper.';
    }
  }

  function openHeroBookPreview(withFlipSound = true) {
    if (heroCloseTimer) {
      clearTimeout(heroCloseTimer);
      heroCloseTimer = null;
    }
    syncHeroBookPreview();
    const wasOpen = el.authHeroBook.classList.contains('is-open');
    el.authHeroBook.classList.add('is-open');
    if (!wasOpen && withFlipSound) {
      playPageFlipSound('next');
    }
  }

  function triggerHeroLeafWave() {
    openHeroBookPreview(false);
    el.authHeroBook.classList.remove('is-flipping-wave');
    void el.authHeroBook.offsetWidth;
    el.authHeroBook.classList.add('is-flipping-wave');
    playPageFlipSound('next');
  }

  function closeHeroBookPreview() {
    if (heroCloseTimer) {
      clearTimeout(heroCloseTimer);
      heroCloseTimer = null;
    }
    el.authHeroBook.classList.remove('is-open', 'is-flipping-wave');
  }

  function scheduleCloseHeroBook(delay = 340) {
    if (heroCloseTimer) clearTimeout(heroCloseTimer);
    heroCloseTimer = setTimeout(() => {
      const active = document.activeElement;
      if (active === el.onboardPaperSelect || active === el.onboardFontSelect) return;
      if (el.onboardPaperGroup && el.onboardPaperGroup.matches(':hover')) return;
      closeHeroBookPreview();
    }, delay);
  }

  function showAuthLanding(startStage = 'signin', wizardMode = 'onboarding') {
    closeHeroBookPreview();
    uiState.wizardMode = wizardMode;
    el.authLanding.classList.remove('hidden', 'fading-out', 'book-gliding-center');
    el.landingAuthError.classList.add('hidden');
    el.landingAuthCard.classList.toggle('hidden', startStage !== 'signin');
    el.onboardNameCard.classList.toggle('hidden', startStage !== 'name');
    el.onboardCustomCard.classList.toggle('hidden', startStage !== 'custom');

    const isNewBook = wizardMode === 'new-book';
    el.skipOnboardBtn.textContent = isNewBook ? 'Cancel' : 'Skip Setup';

    el.heroBookTitle.textContent = !isNewBook && state.notebookName && state.notebookName !== 'All Lists'
      ? state.notebookName
      : 'Folio';
    el.heroBookSub.textContent = !isNewBook && state.notebookTopic ? state.notebookTopic : 'Tasks & Journal';

    if (startStage === 'name') {
      el.onboardNameInput.value = !isNewBook && state.notebookName !== 'All Lists' ? state.notebookName : '';
      el.onboardTopicInput.value = !isNewBook ? (state.notebookTopic || '') : '';
      setTimeout(() => el.onboardNameInput.focus(), 60);
    }
    applyThemeAndAudio();
  }

  function openGuidedSetup(mode = 'onboarding') {
    uiState.savedThemeBackup = { ...state.theme };
    if (mode === 'new-book' && !state.primaryBookTheme) {
      state.primaryBookTheme = { ...state.theme };
    }
    showAuthLanding('name', mode);
  }

  function transitionAfterSignIn(runOnboarding, wizardMode = 'onboarding') {
    playPageFlipSound('next');
    el.authLanding.classList.remove('hidden', 'fading-out');
    el.authLanding.classList.add('book-gliding-center');

    setTimeout(() => {
      if (runOnboarding) {
        uiState.wizardMode = wizardMode;
        uiState.savedThemeBackup = { ...state.theme };
        if (wizardMode === 'new-book' && !state.primaryBookTheme) {
          state.primaryBookTheme = { ...state.theme };
        }
        el.landingAuthCard.classList.add('hidden');
        el.onboardCustomCard.classList.add('hidden');
        el.onboardNameCard.classList.remove('hidden');
        el.onboardNameInput.value = '';
        el.onboardTopicInput.value = '';
        el.heroBookTitle.textContent = 'Folio';
        el.heroBookSub.textContent = 'Tasks & Journal';
        el.skipOnboardBtn.textContent = wizardMode === 'new-book' ? 'Open My Shelf →' : 'Skip Setup';
        el.authLanding.classList.remove('book-gliding-center');
        renderAll();
        setTimeout(() => el.onboardNameInput.focus(), 80);
      } else {
        el.authLanding.classList.add('fading-out');
        renderAll();
        setTimeout(() => {
          el.authLanding.classList.add('hidden');
          el.authLanding.classList.remove('fading-out', 'book-gliding-center');
        }, 400);
      }
    }, 660);
  }

  // Landing Auth Tabs & Form
  el.landingTabSignIn.addEventListener('click', () => {
    uiState.authTab = 'signin';
    el.landingAuthError.classList.add('hidden');
    el.landingTabSignIn.classList.add('active');
    el.landingTabSignUp.classList.remove('active');
    el.landingTabSignIn.setAttribute('aria-selected', 'true');
    el.landingTabSignUp.setAttribute('aria-selected', 'false');
    el.landingNameField.classList.add('hidden');
    el.landingAuthSubmitBtn.textContent = 'Sign In';
  });

  el.landingTabSignUp.addEventListener('click', () => {
    uiState.authTab = 'signup';
    el.landingAuthError.classList.add('hidden');
    el.landingTabSignUp.classList.add('active');
    el.landingTabSignIn.classList.remove('active');
    el.landingTabSignUp.setAttribute('aria-selected', 'true');
    el.landingTabSignIn.setAttribute('aria-selected', 'false');
    el.landingNameField.classList.remove('hidden');
    el.landingAuthSubmitBtn.textContent = 'Create Account';
    el.landingNameInput.focus();
  });

  el.landingAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    el.landingAuthError.classList.add('hidden');
    const email = el.landingEmailInput.value.trim().toLowerCase();
    const password = el.landingPasswordInput.value;
    const name = el.landingNameInput.value.trim();

    if (!email || password.length < 4) {
      el.landingAuthError.textContent = 'Enter a valid email and a password of at least 4 characters.';
      el.landingAuthError.classList.remove('hidden');
      return;
    }

    if (uiState.authTab === 'signup') {
      if (accounts.users.some((u) => u.email === email)) {
        el.landingAuthError.textContent = 'An account with this email already exists. Try signing in.';
        el.landingAuthError.classList.remove('hidden');
        return;
      }
      const salt = createId('salt');
      const passwordHash = await hashPassword(password, salt);
      const newUser = {
        id: createId('usr'),
        name: name || email.split('@')[0],
        email,
        salt,
        passwordHash,
        createdAt: Date.now()
      };
      accounts.users.push(newUser);
      accounts.currentUserId = newUser.id;
      saveAccounts();
      state = createStarterState();
      saveState();
      el.landingPasswordInput.value = '';
      transitionAfterSignIn(true, 'onboarding');
      showToast(`Welcome, ${newUser.name}!`);
      return;
    }

    const existing = accounts.users.find((u) => u.email === email);
    if (!existing) {
      el.landingAuthError.textContent = 'No account found for this email. Switch to Create Account.';
      el.landingAuthError.classList.remove('hidden');
      return;
    }
    const candidateHash = await hashPassword(password, existing.salt);
    if (candidateHash !== existing.passwordHash) {
      el.landingAuthError.textContent = 'Incorrect password. Please try again.';
      el.landingAuthError.classList.remove('hidden');
      return;
    }

    accounts.currentUserId = existing.id;
    saveAccounts();
    state = loadState(getActiveStorageKey());
    uiState.mode = 'shelf';
    uiState.shelfIndex = 0;
    el.landingPasswordInput.value = '';
    transitionAfterSignIn(true, state.onboarded ? 'new-book' : 'onboarding');
    showToast(`Welcome back, ${existing.name}.`);
  });

  el.continueGuestBtn.addEventListener('click', () => {
    sessionStorage.setItem('folio_guest_session', '1');
    transitionAfterSignIn(true, state.onboarded ? 'new-book' : 'onboarding');
  });

  // Step 1: Name Notebook
  el.onboardNameInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    el.heroBookTitle.textContent = val || 'Folio';
  });

  el.onboardTopicInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    el.heroBookSub.textContent = val || 'Tasks & Journal';
  });

  el.topicChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.topic-chip');
    if (!chip) return;
    el.onboardNameInput.value = chip.dataset.name;
    el.onboardTopicInput.value = chip.dataset.topic;
    el.heroBookTitle.textContent = chip.dataset.name;
    el.heroBookSub.textContent = chip.dataset.topic;
  });

  el.skipOnboardBtn.addEventListener('click', () => {
    if (uiState.wizardMode === 'new-book' && uiState.savedThemeBackup) {
      state.theme = { ...uiState.savedThemeBackup };
      uiState.wizardMode = 'onboarding';
      saveState();
    } else {
      state.onboarded = true;
      saveState();
    }
    el.authLanding.classList.add('fading-out');
    renderAll();
    setTimeout(() => {
      el.authLanding.classList.add('hidden');
      el.authLanding.classList.remove('fading-out');
    }, 380);
  });

  el.onboardNameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el.onboardNameInput.value.trim() || 'My Notebook';
    el.heroBookTitle.textContent = title;
    el.onboardNameCard.classList.add('hidden');
    el.onboardCustomCard.classList.remove('hidden');
    el.onboardPaperSelect.value = state.theme.paper || 'ruled';
    el.onboardFontSelect.value = state.theme.font || 'serif';
    syncHeroBookPreview();
    applyThemeAndAudio();
  });

  // Step 2: Customize & AI Tailor
  el.onboardCoverGroup.addEventListener('mouseenter', () => closeHeroBookPreview());
  el.onboardCoverChoices.addEventListener('click', (e) => {
    const btn = e.target.closest('.cover-chip');
    if (!btn) return;
    closeHeroBookPreview();
    state.theme.cover = btn.dataset.cover;
    playSfx('ui-click');
    saveState();
    applyThemeAndAudio();
  });

  el.onboardPaperGroup.addEventListener('mouseenter', () => openHeroBookPreview(true));
  el.onboardPaperGroup.addEventListener('focusin', () => openHeroBookPreview(true));
  el.onboardPaperGroup.addEventListener('mouseleave', () => scheduleCloseHeroBook(340));
  el.onboardPaperGroup.addEventListener('focusout', () => scheduleCloseHeroBook(220));

  el.onboardPaperSelect.addEventListener('mousedown', () => openHeroBookPreview(true));
  el.onboardFontSelect.addEventListener('mousedown', () => openHeroBookPreview(true));

  el.onboardPaperSelect.addEventListener('change', (e) => {
    state.theme.paper = e.target.value;
    saveState();
    applyThemeAndAudio();
    syncHeroBookPreview();
    triggerHeroLeafWave();
  });

  el.onboardFontSelect.addEventListener('change', (e) => {
    state.theme.font = e.target.value;
    saveState();
    applyThemeAndAudio();
    syncHeroBookPreview();
    triggerHeroLeafWave();
  });

  el.onboardBackBtn.addEventListener('click', () => {
    closeHeroBookPreview();
    el.onboardCustomCard.classList.add('hidden');
    el.onboardNameCard.classList.remove('hidden');
  });

  el.tailorFinishBtn.addEventListener('click', async () => {
    closeHeroBookPreview();
    const title = el.onboardNameInput.value.trim() || 'My Notebook';
    const topic = el.onboardTopicInput.value.trim();
    const asNewBook = uiState.wizardMode === 'new-book';
    uiState.wizardMode = 'onboarding';

    el.tailorFinishBtn.disabled = true;
    el.tailorFinishBtn.textContent = 'Tailoring…';
    const createdBookId = await tailorNotebookWithAI(title, topic, { asNewBook, bookTheme: { ...state.theme } });
    el.tailorFinishBtn.disabled = false;
    el.tailorFinishBtn.textContent = 'Tailor & Open ✨';
    playSfx('sparkle');

    uiState.mode = 'shelf';
    const books = getShelfBooks();
    const foundIdx = books.findIndex((b) => b.id === createdBookId);
    uiState.shelfIndex = foundIdx >= 0 ? foundIdx : 0;
    renderAll();

    el.authLanding.classList.add('book-gliding-center');
    setTimeout(() => {
      el.authLanding.classList.add('fading-out');
      setTimeout(() => {
        el.authLanding.classList.add('hidden');
        el.authLanding.classList.remove('fading-out', 'book-gliding-center');
        showToast(`Tailored "${title}" for you!`);
      }, 360);
    }, 520);
  });

  // In-Page AI Assist Actions
  el.aiAssistBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    el.stickerPicker.classList.add('hidden');
    el.aiAssistPopover.classList.toggle('hidden');
  });

  el.aiBreakStepsBtn.addEventListener('click', async () => {
    el.aiAssistPopover.classList.add('hidden');
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    let steps = null;
    if (getAiKey()) {
      try {
        const res = await callGeminiJSON(
          `Break the task "${task.title}" (note: "${task.note}") into 3 short actionable checklist steps. Return JSON: {"steps": ["...", "...", "..."]}`
        );
        if (Array.isArray(res?.steps)) steps = res.steps;
      } catch {
        steps = null;
      }
    }
    if (!steps) {
      const base = task.title || 'this task';
      steps = [
        `Gather what you need for ${base}`,
        `Complete the core 20-minute focus block`,
        `Review and mark ${base} complete`
      ];
    }
    steps.slice(0, 4).forEach((text) => {
      task.steps.push({ id: createId('step'), text: String(text), done: false });
    });
    playSfx('sparkle');
    saveState();
    renderSubChecklist(task);
    showToast('AI added action steps!');
  });

  el.aiTailorQuoteBtn.addEventListener('click', async () => {
    el.aiAssistPopover.classList.add('hidden');
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    let quote = null;
    if (getAiKey()) {
      try {
        const res = await callGeminiJSON(
          `Write one brief, original calming reflection quote tailored to the task "${task.title}". Return JSON: {"title": "2-word title", "text": "one sentence"}`
        );
        if (res?.text) quote = { title: String(res.title || 'AI Reflection'), text: String(res.text) };
      } catch {
        quote = null;
      }
    }
    if (!quote) {
      quote = {
        title: 'Tailored Focus',
        text: `Approach "${task.title || 'this page'}" calmly—one finished step creates all the momentum you need.`
      };
    }
    task.customPrompt = quote;
    playSfx('sparkle');
    saveState();
    el.promptTitle.textContent = quote.title;
    el.promptText.textContent = quote.text;
    showToast('Updated quote for this page.');
  });

  el.aiCoachJournalBtn.addEventListener('click', async () => {
    el.aiAssistPopover.classList.add('hidden');
    const { task } = getCurrentTaskAndIndex();
    if (!task) return;
    let insight = '';
    if (getAiKey()) {
      try {
        const res = await callGeminiJSON(
          `Given task "${task.title}" and journal note "${task.journal || 'Just getting started'}", give a supportive 1-sentence reflection and 1 suggested next step. Return JSON: {"insight": "..."}`
        );
        if (res?.insight) insight = String(res.insight);
      } catch {
        insight = '';
      }
    }
    if (!insight) {
      insight = task.journal.trim()
        ? `AI Note: Notice the progress you've already captured on "${task.title}"—keep your next step small and concrete.`
        : `AI Note: Start by writing one honest sentence about what feels easiest to tackle first on "${task.title}".`;
    }
    const sep = task.journal.trim() ? '\n\n' : '';
    task.journal = `${task.journal.trimEnd()}${sep}${insight}`;
    task.journalUpdatedAt = Date.now();
    recordActivityToday();
    playSfx('sparkle');
    saveState();
    el.journalTextarea.value = task.journal;
    el.journalTimeStamp.textContent = formatTimestamp(task.journalUpdatedAt);
    renderWeekStrip();
    showToast('AI insight added to journal.');
  });

  el.aiSetupWizardBtn.addEventListener('click', () => {
    el.aiAssistPopover.classList.add('hidden');
    openGuidedSetup();
  });

  document.addEventListener('click', () => {
    el.aiAssistPopover.classList.add('hidden');
  });

  populateOnboardCoverChoices();
  renderAll();
  if (!getActiveUser() && !sessionStorage.getItem('folio_guest_session')) {
    showAuthLanding('signin');
  } else {
    el.authLanding.classList.add('hidden');
  }
})();
