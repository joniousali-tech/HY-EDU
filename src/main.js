
import './style.css'

const API_BASE = (window.HY_EDU_API_URL || ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:3001' : location.origin)).replace(/\/$/, '')
const API_URL = `${API_BASE}/api`
const SERVER_URL = API_BASE
const MAX_FILE_SIZE = 100 * 1024 * 1024

const grades = ['هفتم', 'هشتم', 'نهم', 'دهم', 'یازدهم', 'دوازدهم', 'کنکور']
const fields = ['علوم انسانی', 'علوم تجربی', 'ریاضی فیزیک', 'علوم و معارف اسلامی']
const konkurTracks = ['کنکور ریاضی', 'کنکور تجربی', 'کنکور انسانی', 'کنکور هنر', 'کنکور زبان']
const konkurSubjects = ['دفترچه سؤالات اختصاصی', 'دفترچه سؤالات عمومی سال‌های گذشته', 'پاسخ‌نامه کلیدی', 'پاسخ‌نامه تشریحی', 'آزمون شبیه‌ساز', 'بودجه‌بندی و تحلیل کنکور']

const middleSubjects = [
  'فارسی', 'ریاضی', 'علوم تجربی', 'عربی', 'زبان انگلیسی',
  'مطالعات اجتماعی', 'پیام‌های آسمان', 'قرآن',
  'فرهنگ و هنر', 'کار و فناوری', 'تربیت بدنی'
]

const highSubjects = {
  'علوم انسانی': [
    'فارسی', 'عربی', 'دین و زندگی', 'زبان انگلیسی',
    'علوم و فنون ادبی', 'ریاضی و آمار', 'اقتصاد',
    'جامعه‌شناسی', 'تاریخ', 'جغرافیا', 'منطق',
    'فلسفه', 'روان‌شناسی'
  ],
  'علوم تجربی': [
    'فارسی', 'عربی', 'دین و زندگی', 'زبان انگلیسی',
    'زیست‌شناسی', 'شیمی', 'فیزیک', 'ریاضی', 'زمین‌شناسی'
  ],
  'ریاضی فیزیک': [
    'فارسی', 'عربی', 'دین و زندگی', 'زبان انگلیسی',
    'ریاضی', 'هندسه', 'آمار و احتمال',
    'حسابان', 'گسسته', 'فیزیک', 'شیمی'
  ],
  'علوم و معارف اسلامی': [
    'فارسی', 'عربی', 'دین و زندگی', 'زبان انگلیسی',
    'علوم و معارف قرآنی', 'احکام', 'اخلاق', 'اصول عقاید',
    'تاریخ اسلام', 'علوم و فنون ادبی', 'ریاضی و آمار'
  ]
}

const categories = [
  { id: 'books', name: 'کتاب‌ها', icon: '📚', description: 'کتاب‌های درسی و کمک‌آموزشی مجاز' },
  { id: 'notes', name: 'جزوه‌ها', icon: '🗂️', description: 'جزوه‌های آموزشی و PDF' },
  { id: 'videos', name: 'فیلم‌های آموزشی', icon: '🎬', description: 'آموزش تصویری درس‌ها' },
  { id: 'questions', name: 'نمونه سؤالات', icon: '📝', description: 'سؤالات فصل به فصل' },
  { id: 'answers', name: 'پاسخ‌نامه‌ها و حل‌تمرین', icon: '✅', description: 'پاسخ تشریحی و کلیدی تمرین‌ها' },
  { id: 'lessons', name: 'درس‌نامه‌ها', icon: '📖', description: 'آموزش و خلاصه درس‌ها' },
  { id: 'tests', name: 'آزمون‌ها', icon: '🏆', description: 'آزمون‌های آزمایشی و تستی' },
  { id: 'exams', name: 'امتحانات مدرسه', icon: '🧾', description: 'امتحانات نوبت اول و دوم' },
  { id: 'finals', name: 'امتحانات نهایی', icon: '📄', description: 'امتحانات مدرسه و نهایی' },
  { id: 'konkur', name: 'دفترچه‌های کنکور', icon: '🎓', description: 'سؤالات کنکور و پاسخ‌نامه‌ها' },
  { id: 'links', name: 'منابع تکمیلی', icon: '🔗', description: 'منابع و مطالب تکمیلی' }
]

const fallbackSources = [
  { id: 'chap', name: 'کتاب‌های درسی رسمی', url: 'https://chap.sch.ir' },
  { id: 'hamyar', name: 'همیار', url: 'https://hamyar.me' },
  { id: 'paadars', name: 'پادرس', url: 'https://paadars.com' },
  { id: 'magerta', name: 'ماگرتا', url: 'https://magerta.ir' },
  { id: 'gama', name: 'گاما', url: 'https://gama.ir' },
  { id: 'alaa', name: 'آلاء', url: 'https://alaatv.com' }
]

let sources = [...fallbackSources]
let backendOnline = false
let isAdmin = false
let currentLesson = null
let currentResources = []

const app = document.querySelector('#app')

app.innerHTML = `
<div class="app-shell">
  <aside class="sidebar" id="sidebar">
    <a class="brand" href="#home">
      <span class="brand-mark">HY</span>
      <span>HY <b>EDU</b></span>
    </a>

    <div class="side-label">منوی اصلی</div>

    <nav class="nav">
      <a class="nav-link active" href="#home">⌂ داشبورد</a>
      <a class="nav-link" href="#courses">▤ تمام درس‌ها</a>
      <a class="nav-link" href="#resources">▧ منابع آموزشی</a>
      <a class="nav-link" id="adminNavLink" href="#admin" hidden>⚙ مدیریت منابع</a>
      <a class="nav-link" href="#assistant">✧ دستیار هوشمند</a>
    </nav>

    <div class="sidebar-bottom">
      <div class="help-card">
        <span class="help-icon">✦</span>
        <strong>یادگیری هوشمندتر</strong>
        <p>هر روز یک قدم به هدفت نزدیک‌تر شو.</p>
        <a href="#assistant">شروع یادگیری ←</a>
      </div>
      <div class="profile-mini">
        <div class="avatar">د</div>
        <div><strong>دانش‌آموز</strong><small>حساب کاربری</small></div>
      </div>
    </div>
  </aside>

  <main class="main-content" id="home">
    <header class="topbar">
      <button class="menu-toggle" id="menuToggle">☰</button>
      <div class="breadcrumb">HY EDU <span>/</span> کتابخانه آموزشی</div>
      <div class="top-actions">
        <span class="date-chip" id="connectionStatus">● بررسی سرور</span>
        <div class="avatar small">د</div>
      </div>
    </header>

    <section class="welcome-row">
      <div>
        <div class="eyebrow"><span></span> کتابخانه جامع آموزشی</div>
        <h1>سلام، <em>آینده‌ساز!</em></h1>
        <p>تمام درس‌ها و منابع آموزشی در یک مکان.</p>
      </div>
      <div class="welcome-art">
        <div class="orbit orbit-one"></div>
        <div class="orbit orbit-two"></div>
        <div class="book">✦</div>
        <span class="float f1">∑</span>
        <span class="float f2">π</span>
        <span class="float f3">✧</span>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-icon blue">▤</div>
        <div><small>پایه‌های تحصیلی</small><strong>۶</strong></div>
        <div class="stat-note">هفتم تا دوازدهم</div>
      </article>
      <article class="stat-card">
        <div class="stat-icon green">◷</div>
        <div><small>رشته‌های نظری</small><strong>۴</strong></div>
        <div class="stat-note">انسانی، تجربی، ریاضی، معارف</div>
      </article>
      <article class="stat-card">
        <div class="stat-icon purple">♧</div>
        <div><small>دسته‌بندی محتوا</small><strong>۸</strong></div>
        <div class="stat-note">برای هر درس</div>
      </article>
      <article class="stat-card">
        <div class="stat-icon orange">◎</div>
        <div><small>تعداد درس‌ها</small><strong id="subjectCount">۰</strong></div>
        <div class="stat-note">در پایه انتخابی</div>
      </article>
    </section>

    <section class="panel courses-panel" id="courses">
      <div class="section-heading">
        <div>
          <span class="eyebrow">انتخاب مسیر یادگیری</span>
          <h2>تمام درس‌ها</h2>
        </div>
      </div>

      <div class="filter-row">
        <label>
          پایه تحصیلی
          <select id="gradeSelect">
            ${grades.map(g => `<option ${g === 'یازدهم' ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </label>
        <label id="fieldLabel">
          رشته تحصیلی
          <select id="fieldSelect">
            ${fields.map(f => `<option ${f === 'علوم انسانی' ? 'selected' : ''}>${f}</option>`).join('')}
          </select>
        </label>
      </div>

      <input id="subjectSearch" placeholder="🔎 جست‌وجوی نام درس..." />
      <div class="subject-grid" id="subjectGrid"></div>
    </section>

    <section class="panel resources-panel" id="resources" style="margin-top:22px">
      <div class="section-heading">
        <div>
          <span class="eyebrow">منابع آموزشی</span>
          <h2>وب‌سایت‌های آموزشی</h2>
        </div>
      </div>
      <div class="resource-list" id="sourceList"></div>
      <p class="notice">منابع ثبت‌شده در سرور HY EDU در کتابخانه درس‌ها نمایش داده می‌شوند.</p>
    </section>

    <section class="panel" id="admin" style="margin-top:22px">
      <div id="adminLogin" class="admin-panel">
        <h2>ورود مدیر HY EDU</h2>
        <p>برای مدیریت منابع آموزشی وارد حساب مدیر شوید.</p>

        <form id="adminLoginForm">
          <label>
            نام کاربری
            <input name="username" required autocomplete="username" placeholder="نام کاربری مدیر">
          </label>
          <label>
            رمز عبور
            <input name="password" type="password" required autocomplete="current-password" placeholder="رمز عبور">
          </label>
          <button type="submit" class="primary-button" id="adminLoginButton">ورود به پنل مدیریت</button>
        </form>
        <p id="loginMessage" class="notice"></p>
      </div>

      <div id="adminPanel" hidden>
        <div class="section-heading">
          <div>
            <span class="eyebrow">HY EDU CONTROL CENTER</span>
            <h2>مدیریت منابع آموزشی</h2>
          </div>
        </div>

        <button id="adminLogout" class="primary-button">خروج از حساب مدیر</button>

        <p class="notice">
          می‌توانی فایل را بارگذاری کنی یا لینک مستقیم یک منبع آموزشی را ثبت کنی.
        </p>

        <form id="resourceForm" class="admin-form">
          <label>
            عنوان منبع
            <input name="title" required maxlength="200" placeholder="مثلاً جزوه فصل اول">
          </label>

          <label>
            پایه تحصیلی
            <select name="grade" id="adminGrade" required>
              ${grades.map(g => `<option ${g === 'یازدهم' ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </label>

          <label id="adminFieldLabel">
            رشته
            <select name="track" id="adminField">
              ${fields.map(f => `<option ${f === 'علوم انسانی' ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </label>

          <label>
            درس
            <select name="subject" id="adminSubject" required></select>
          </label>

          <label>
            فصل
            <input name="chapter" maxlength="100" placeholder="مثلاً فصل اول">
          </label>

          <label>
            نوع محتوا
            <select name="type" required>
              ${categories.map(c => `<option value="${c.id === 'links' ? 'other' : c.id}">${c.name}</option>`).join('')}
            </select>
          </label>

          <label>
            منبع منتشرکننده
            <select name="source" id="adminSource" required></select>
          </label>

          <label class="full-field">
            لینک مستقیم منبع (اختیاری)
            <input name="url" type="url" placeholder="https://example.com/resource">
            <small>اگر فایل انتخاب نکنی، باید لینک معتبر وارد کنی.</small>
          </label>

          <label class="full-field">
            انتخاب فایل از کامپیوتر (اختیاری)
            <input
              name="file"
              id="resourceFile"
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.mp4,.webm,.mp3"
            >
            <small id="fileInfo">حداکثر حجم فایل: ۱۰۰ مگابایت</small>
          </label>

          <label class="full-field permission-check">
            <input type="checkbox" name="hostingPermission" value="yes">
            تأیید می‌کنم مالک فایل هستم یا اجازه قانونی انتشار و میزبانی آن در HY EDU را دارم.
          </label>

          <label class="full-field">
            توضیحات
            <textarea name="description" rows="3" maxlength="1000" placeholder="توضیحات تکمیلی درباره منبع"></textarea>
          </label>

          <button type="submit" class="primary-button full-field" id="saveResource">
            ثبت منبع در HY EDU
          </button>
        </form>

        <div id="adminMessage" class="notice" style="margin-top:16px"></div>

        <div class="section-heading" style="margin-top:25px">
          <div>
            <span class="eyebrow">DATABASE</span>
            <h2>منابع ثبت‌شده</h2>
          </div>
          <button class="primary-button" id="refreshResources">به‌روزرسانی</button>
        </div>

        <div id="adminResourceList"></div>
      </div>
    </section>

    <section class="ai-card" id="assistant" style="margin-top:22px">
      <div class="ai-glow"></div>
      <div class="ai-tag">HY AI <span>● آماده اتصال</span></div>
      <div class="ai-symbol">✧</div>
      <h2>دستیار هوشمند یادگیری</h2>
      <p>دستیار هوشمند HY EDU در مرحله اتصال به سرویس هوش مصنوعی قرار دارد.</p>
      <button id="askAi" class="primary-button">گفت‌وگو با دستیار ←</button>
    </section>

    <footer>
      © ۲۰۲۶ HY EDU
      <span>ساخته‌شده برای یادگیری بهتر</span>
    </footer>
  </main>
</div>

<div class="toast" id="toast" role="status"></div>

<div id="lessonModal" class="lesson-modal" hidden>
  <div class="lesson-window">
    <button id="closeLesson" class="close-lesson">✕</button>
    <div id="lessonContent"></div>
  </div>
</div>
`

// ==========================================
// ابزارهای عمومی
// ==========================================

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char])
}

function safeURL(value) {
  try {
    const url = new URL(String(value || ''), SERVER_URL)

    if (
      url.protocol === 'https:' ||
      (url.protocol === 'http:' &&
        ['localhost', '127.0.0.1'].includes(url.hostname) &&
        url.port === '3001')
    ) {
      return url.href
    }
  } catch {}

  return '#'
}

function getResourceURL(item) {
  if (!item) return '#'
  return safeURL(item.url || item.fileUrl || item.fileURL || '')
}

function toast(message) {
  const el = document.querySelector('#toast')
  el.textContent = message
  el.classList.add('show')
  setTimeout(() => el.classList.remove('show'), 2600)
}

function isMiddleGrade(grade) {
  return ['هفتم', 'هشتم', 'نهم'].includes(grade)
}

function getSubjects(grade, field) {
  if (grade === 'کنکور') return konkurSubjects
  return isMiddleGrade(grade) ? middleSubjects : highSubjects[field] || []
}

function getTrack(grade, field) {
  return isMiddleGrade(grade) ? 'عمومی' : field
}

function updateTrackOptions(grade, select, selectedValue = '') {
  const options = grade === 'کنکور' ? konkurTracks : fields
  select.innerHTML = options.map(item => `<option>${escapeHTML(item)}</option>`).join('')
  if (selectedValue && options.includes(selectedValue)) select.value = selectedValue
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return ''
  if (bytes < 1024) return `${bytes} بایت`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} کیلوبایت`
  return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`
}

function getSourceName(sourceId) {
  const found = sources.find(s => s.id === sourceId)
  return found?.name || sourceId || 'نامشخص'
}

function normalizeSourceId(value) {
  const raw = String(value || '').toLowerCase()

  if (sources.some(s => s.id === value)) return value

  const mappings = [
    ['chap.sch.ir', 'chap'],
    ['hamyar.me', 'hamyar'],
    ['paadars.com', 'paadars'],
    ['magerta.ir', 'magerta'],
    ['gama.ir', 'gama'],
    ['alaatv.com', 'alaa']
  ]

  for (const [domain, id] of mappings) {
    if (raw.includes(domain)) return id
  }

  return value
}

// ==========================================
// ارتباط با سرور
// ==========================================

async function apiRequest(endpoint, options = {}) {
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] ||= 'application/json'
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers
  })

  let result = {}

  try {
    result = await response.json()
  } catch {
    throw new Error(`پاسخ سرور قابل خواندن نیست. کد ${response.status}`)
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `خطای سرور: ${response.status}`)
  }

  return result
}

async function checkBackend() {
  const status = document.querySelector('#connectionStatus')

  try {
    const result = await apiRequest('/health')
    backendOnline = String(result.status || '').toLowerCase() === 'online'

    status.textContent = backendOnline
      ? `● سرور متصل است · نسخه ${result.version || 'فعال'}`
      : '● سرور در دسترس نیست'
  } catch {
    backendOnline = false
    status.textContent = '● سرور قطع است'
  }
}

// ==========================================
// ورود و خروج مدیر
// ==========================================

function updateAdminVisibility(authenticated) {
  isAdmin = authenticated

  const login = document.querySelector('#adminLogin')
  const panel = document.querySelector('#adminPanel')
  const nav = document.querySelector('#adminNavLink')

  login.hidden = authenticated
  login.style.display = authenticated ? 'none' : ''

  panel.hidden = !authenticated
  panel.style.display = authenticated ? '' : 'none'

  nav.hidden = !authenticated
  nav.style.display = authenticated ? '' : 'none'

  if (authenticated) refreshAdminResources()
}

async function checkAdminSession() {
  try {
    const result = await apiRequest('/admin/session')
    updateAdminVisibility(result.authenticated === true)
  } catch {
    updateAdminVisibility(false)
  }
}

async function loginAdmin(event) {
  event.preventDefault()

  const form = event.currentTarget
  const button = document.querySelector('#adminLoginButton')
  const message = document.querySelector('#loginMessage')
  const data = Object.fromEntries(new FormData(form).entries())

  button.disabled = true
  button.textContent = 'در حال ورود...'
  message.textContent = ''

  try {
    await apiRequest('/admin/login', {
      method: 'POST',
      body: JSON.stringify(data)
    })

    form.reset()
    updateAdminVisibility(true)
    message.textContent = 'ورود موفقیت‌آمیز بود.'
    toast('به پنل مدیریت خوش آمدید.')
  } catch (error) {
    message.textContent = error.message
  } finally {
    button.disabled = false
    button.textContent = 'ورود به پنل مدیریت'
  }
}

async function logoutAdmin() {
  try {
    await apiRequest('/admin/logout', {
      method: 'POST',
      body: JSON.stringify({})
    })

    updateAdminVisibility(false)
    toast('از حساب مدیر خارج شدید.')
  } catch (error) {
    toast(error.message)
  }
}

// ==========================================
// منابع
// ==========================================

async function loadSources() {
  try {
    const result = await apiRequest('/sources')

    if (Array.isArray(result.sources) && result.sources.length) {
      sources = result.sources.map(source => ({
        ...source,
        id: source.id || normalizeSourceId(source.url || source.website)
      }))
    } else {
      sources = [...fallbackSources]
    }
  } catch (error) {
    console.error('خطا در دریافت منابع:', error)
    sources = [...fallbackSources]
  }

  renderSources()
  updateAdminSources()
}

async function loadResources(grade, field, subject, categoryId) {
  const params = new URLSearchParams()

  params.set('grade', grade)
  params.set('subject', subject)
  params.set('track', getTrack(grade, field))
  params.set('type', categoryId === 'links' ? 'other' : categoryId)

  return apiRequest(`/resources?${params.toString()}`)
}

// ==========================================
// نمایش درس‌ها
// ==========================================

function renderSubjects() {
  const grade = document.querySelector('#gradeSelect').value
  const fieldSelect = document.querySelector('#fieldSelect')
  updateTrackOptions(grade, fieldSelect, fieldSelect.value)
  const field = fieldSelect.value
  const query = document.querySelector('#subjectSearch').value.trim()

  const allSubjects = getSubjects(grade, field)
  const subjects = allSubjects.filter(subject => subject.includes(query))

  document.querySelector('#subjectCount').textContent =
    allSubjects.length.toLocaleString('fa-IR')

  const fieldLabel = document.querySelector('#fieldLabel')
  fieldLabel.style.display = isMiddleGrade(grade) ? 'none' : ''
  fieldLabel.firstChild.textContent = grade === 'کنکور' ? 'گروه آزمایشی' : 'رشته تحصیلی'

  document.querySelector('#subjectGrid').innerHTML = subjects.map(name => `
    <article class="subject-card">
      <div class="subject-top">
        <span class="subject-icon">📘</span>
        <span class="pill">کتابخانه درس</span>
      </div>
      <h3>${escapeHTML(name)}</h3>
      <p>${escapeHTML(grade)} · ${escapeHTML(getTrack(grade, field))}</p>
      <button class="subject-link open-lesson" data-subject="${escapeHTML(name)}">
        ورود به پوشه درس ←
      </button>
    </article>
  `).join('') || '<p class="muted">درسی پیدا نشد.</p>'

  document.querySelectorAll('.open-lesson').forEach(button => {
    button.addEventListener('click', () => {
      openLesson(button.dataset.subject, grade, field)
    })
  })
}

// ==========================================
// پنجره کتابخانه درس
// ==========================================

function openModal() {
  const modal = document.querySelector('#lessonModal')
  modal.hidden = false
  modal.style.display = 'grid'
  document.body.style.overflow = 'hidden'
}

function closeModal() {
  const modal = document.querySelector('#lessonModal')
  modal.hidden = true
  modal.style.display = 'none'
  document.body.style.overflow = ''
}

function openLesson(subject, grade, field) {
  currentLesson = { subject, grade, field }

  const content = document.querySelector('#lessonContent')

  content.innerHTML = `
    <div class="eyebrow">HY EDU / کتابخانه اختصاصی</div>
    <h2>${escapeHTML(subject)} ${escapeHTML(grade)}</h2>
    <p>${escapeHTML(getTrack(grade, field))} · کتابخانه آموزشی اختصاصی</p>

    <div class="lesson-category-grid">
      ${categories.map(cat => `
        <button class="lesson-category" data-category="${cat.id}">
          <span>${cat.icon}</span>
          <strong>${escapeHTML(cat.name)}</strong>
          <small>${escapeHTML(cat.description)}</small>
        </button>
      `).join('')}
    </div>

    <div id="categoryResults"></div>
  `

  openModal()

  content.querySelectorAll('.lesson-category').forEach(button => {
    button.addEventListener('click', () => {
      showCategory(subject, grade, field, button.dataset.category)
    })
  })
}

// ==========================================
// کارت منابع
// ==========================================

function renderResourceCards(items) {
  if (!items.length) {
    return `
      <div class="empty-library">
        <div style="font-size:42px">📂</div>
        <h3>هنوز منبعی ثبت نشده است</h3>
        <p>در حال حاضر منبع ثبت‌شده‌ای برای این فیلتر وجود ندارد.</p>
      </div>
    `
  }

  return `
    <div class="library-resource-list">
      ${items.map(item => {
        const url = getResourceURL(item)
        const sourceId = normalizeSourceId(item.source)
        const sourceName = getSourceName(sourceId)

        return `
          <article class="resource-item">
            <div class="resource-icon">📁</div>

            <div class="resource-info">
              <strong>${escapeHTML(item.title || 'منبع آموزشی')}</strong>

              ${item.grade || item.subject
                ? `<small>${escapeHTML(item.grade || '')} · ${escapeHTML(item.subject || '')}</small>`
                : ''}

              ${item.chapter
                ? `<small>فصل: ${escapeHTML(item.chapter)}</small>`
                : ''}

              <small>منبع: ${escapeHTML(sourceName)}</small>

              ${item.fileName
                ? `<small>نام فایل: ${escapeHTML(item.fileName)}</small>`
                : ''}

              ${item.description
                ? `<small>${escapeHTML(item.description)}</small>`
                : ''}
            </div>

            ${url !== '#'
              ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">بازکردن منبع ↗</a>`
              : '<span>لینک معتبر موجود نیست</span>'}
          </article>
        `
      }).join('')}
    </div>
  `
}

// ==========================================
// نمایش منابع هر دسته
// ==========================================

async function showCategory(subject, grade, field, categoryId) {
  const category = categories.find(item => item.id === categoryId)
  const results = document.querySelector('#categoryResults')

  if (!category || !results) return

  results.innerHTML = '<p class="notice">در حال دریافت منابع...</p>'

  try {
    const result = await loadResources(grade, field, subject, categoryId)

    currentResources = Array.isArray(result.resources)
      ? result.resources
      : []

    const availableSources = sources.filter(source =>
      currentResources.some(item =>
        normalizeSourceId(item.source) === source.id
      )
    )

    results.innerHTML = `
      <div class="category-heading">
        <h3>${category.icon} ${escapeHTML(category.name)}</h3>
        <p class="notice">${currentResources.length.toLocaleString('fa-IR')} منبع پیدا شد.</p>
      </div>

      <div class="filter-row resource-filters">
        <label>
          فیلتر سایت منبع
          <select id="resourceSourceFilter">
            <option value="all">همه منابع</option>
            ${availableSources.map(source => `
              <option value="${escapeHTML(source.id)}">${escapeHTML(source.name)}</option>
            `).join('')}
          </select>
        </label>

        <label>
          جست‌وجو در منابع
          <input id="resourceSearch" placeholder="عنوان یا توضیحات منبع...">
        </label>
      </div>

      <div class="web-discovery-panel">
        <div>
          <strong>منابع بیشتری لازم داری؟</strong>
          <p>HY EDU در وب جست‌وجو می‌کند و لینک منابع مرتبط را از سایت منتشرکننده نمایش می‌دهد.</p>
        </div>
        <div class="discovery-controls">
          <input id="webSearchQuery" maxlength="120" placeholder="جست‌وجوی دقیق‌تر؛ مثلاً نمونه سؤال فصل ۲">
          <button class="primary-button" id="discoverResources">جست‌وجو در وب ↗</button>
        </div>
        <p class="notice">فایل‌های دارای مجوز می‌توانند پس از بررسی مدیر میزبانی شوند؛ سایر منابع فقط از سایت اصلی باز می‌شوند.</p>
      </div>
      <div id="filteredResourceList"></div>
      <div id="webDiscoveryResults"></div>
    `

    const sourceFilter = document.querySelector('#resourceSourceFilter')
    const searchInput = document.querySelector('#resourceSearch')
    const list = document.querySelector('#filteredResourceList')

    function updateResourceList() {
      const selectedSource = sourceFilter.value
      const query = searchInput.value.trim().toLowerCase()

      const filtered = currentResources.filter(item => {
        const itemSource = normalizeSourceId(item.source)
        const matchesSource =
          selectedSource === 'all' || itemSource === selectedSource

        const searchable = [
          item.title,
          item.description,
          item.chapter,
          item.subject,
          item.grade
        ].join(' ').toLowerCase()

        return matchesSource && searchable.includes(query)
      })

      list.innerHTML = renderResourceCards(filtered)

      if (filtered.length === 0) {
        const empty = list.querySelector('.empty-library')
        if (empty) {
          empty.innerHTML = `
            <div style="font-size:42px">🔎</div>
            <h3>منبع موردنظر پیدا نشد</h3>
            <p>فیلتر یا عبارت جست‌وجو را تغییر بده.</p>
          `
        }
      }
    }

    sourceFilter.addEventListener('change', updateResourceList)
    searchInput.addEventListener('input', updateResourceList)
    document.querySelector('#discoverResources')?.addEventListener('click', () => {
      discoverWebResources({ grade, field, subject, categoryId })
    })

    updateResourceList()
  } catch (error) {
    results.innerHTML = `
      <p class="notice">خطا در دریافت منابع: ${escapeHTML(error.message)}</p>
      <button class="primary-button" id="retryResources">تلاش دوباره</button>
    `

    document.querySelector('#retryResources')?.addEventListener('click', () => {
      showCategory(subject, grade, field, categoryId)
    })
  }

  addBackButton(results, subject, grade, field)
}

async function discoverWebResources({ grade, field, subject, categoryId }) {
  const button = document.querySelector('#discoverResources')
  const output = document.querySelector('#webDiscoveryResults')
  const extra = document.querySelector('#webSearchQuery')?.value.trim() || ''
  if (!button || !output) return

  button.disabled = true
  button.textContent = 'در حال جست‌وجو...'
  output.innerHTML = '<p class="notice">در حال جست‌وجوی منابع آموزشی در وب؛ ممکن است چند ثانیه طول بکشد.</p>'

  try {
    const params = new URLSearchParams({
      grade, track: getTrack(grade, field), subject, category: categoryId, q: extra
    })
    const result = await apiRequest(`/discover?${params.toString()}`)
    const items = Array.isArray(result.items) ? result.items : []

    if (!items.length) {
      output.innerHTML = '<div class="empty-library"><h3>نتیجه‌ای پیدا نشد</h3><p>عبارت دیگری امتحان کن یا بعداً دوباره جست‌وجو کن.</p></div>'
      return
    }

    output.innerHTML = `
      <div class="category-heading">
        <h3>🌐 نتایج جست‌وجوی وب</h3>
        <p class="notice">${items.length.toLocaleString('fa-IR')} نتیجه · لینک‌ها متعلق به سایت‌های منتشرکننده‌اند.</p>
      </div>
      <div class="library-resource-list">
        ${items.map(item => {
          const url = safeURL(item.url)
          const label = item.fileType ? `فایل ${item.fileType.toUpperCase()}` : 'صفحه منبع'
          return `
            <article class="resource-item external-resource">
              <div class="resource-icon">${item.fileType === 'pdf' ? '📕' : '🌐'}</div>
              <div class="resource-info">
                <strong>${escapeHTML(item.title || 'منبع آموزشی')}</strong>
                <small>${escapeHTML(item.source || 'وب‌سایت آموزشی')} · ${escapeHTML(label)}</small>
                <small>${escapeHTML(item.description || 'برای بررسی محتوا وارد صفحه منبع شوید.')}</small>
              </div>
              ${url !== '#' ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">مشاهده منبع ↗</a>` : ''}
            </article>
          `
        }).join('')}
      </div>
    `
  } catch (error) {
    output.innerHTML = `<p class="notice">جست‌وجوی وب انجام نشد: ${escapeHTML(error.message)}. اتصال سرویس جست‌وجو و کلید سرور را بررسی کن.</p>`
  } finally {
    button.disabled = false
    button.textContent = 'جست‌وجو در وب ↗'
  }
}

function addBackButton(container, subject, grade, field) {
  const button = document.createElement('button')

  button.textContent = '← بازگشت به دسته‌بندی‌های درس'
  button.className = 'primary-button'
  button.style.marginTop = '18px'

  button.addEventListener('click', () => {
    openLesson(subject, grade, field)
  })

  container.appendChild(button)
}

// ==========================================
// مدیریت منابع
// ==========================================

function updateAdminSubjects() {
  const grade = document.querySelector('#adminGrade').value
  const fieldSelect = document.querySelector('#adminField')
  updateTrackOptions(grade, fieldSelect, fieldSelect.value)
  const field = fieldSelect.value
  const subjectSelect = document.querySelector('#adminSubject')

  const subjects = getSubjects(grade, field)

  subjectSelect.innerHTML = subjects.map(subject => `
    <option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>
  `).join('')

  const adminFieldLabel = document.querySelector('#adminFieldLabel')
  adminFieldLabel.style.display = isMiddleGrade(grade) ? 'none' : ''
  adminFieldLabel.firstChild.textContent = grade === 'کنکور' ? 'گروه آزمایشی' : 'رشته تحصیلی'

  if (isMiddleGrade(grade)) {
    document.querySelector('#adminField').value = 'علوم انسانی'
  }
}

function updateAdminSources() {
  const select = document.querySelector('#adminSource')

  select.innerHTML = sources.map(source => `
    <option value="${escapeHTML(source.id)}">${escapeHTML(source.name)}</option>
  `).join('')
}

function updateSelectedFileInfo() {
  const input = document.querySelector('#resourceFile')
  const info = document.querySelector('#fileInfo')
  const file = input.files?.[0]

  info.style.color = ''

  if (!file) {
    info.textContent = 'حداکثر حجم فایل: ۱۰۰ مگابایت'
    return
  }

  info.textContent = `${file.name} · ${formatFileSize(file.size)}`

  if (file.size > MAX_FILE_SIZE) {
    info.textContent += ' · حجم فایل بیش از حد مجاز است'
    info.style.color = '#ef4444'
  }
}

async function saveResource(event) {
  event.preventDefault()

  if (!isAdmin) {
    toast('ابتدا وارد حساب مدیر شوید.')
    return
  }

  const form = event.currentTarget
  const button = document.querySelector('#saveResource')
  const message = document.querySelector('#adminMessage')
  const fileInput = document.querySelector('#resourceFile')
  const file = fileInput.files?.[0]
  const urlInput = form.elements.url.value.trim()

  if (!backendOnline) {
    message.textContent = 'سرور متصل نیست. ابتدا بک‌اند را اجرا کن.'
    return
  }

  if (!file && !urlInput) {
    message.textContent = 'لطفاً فایل انتخاب کن یا لینک منبع را وارد کن.'
    return
  }

  if (file && file.size > MAX_FILE_SIZE) {
    message.textContent = 'حجم فایل بیشتر از ۱۰۰ مگابایت است.'
    return
  }

  if (file && !form.elements.hostingPermission.checked) {
    message.textContent = 'برای میزبانی فایل باید مجوز انتشار آن را تأیید کنی.'
    return
  }

  if (urlInput && safeURL(urlInput) === '#') {
    message.textContent = 'لینک واردشده معتبر نیست. از لینک HTTPS استفاده کن.'
    return
  }

  const formData = new FormData(form)

  if (isMiddleGrade(formData.get('grade'))) {
    formData.set('track', 'عمومی')
  }

  if (!file) {
    formData.delete('file')
  }

  button.disabled = true
  button.textContent = 'در حال ثبت منبع...'
  message.textContent = 'لطفاً تا پایان ثبت، صفحه را نبند.'

  try {
    const result = await apiRequest('/resources', {
      method: 'POST',
      body: formData
    })

    message.textContent = result.message || 'درخواست ثبت منبع به سرور ارسال شد.'

    form.reset()
    document.querySelector('#adminGrade').value = 'یازدهم'
    updateTrackOptions('یازدهم', document.querySelector('#adminField'), 'علوم انسانی')

    updateAdminSubjects()
    updateSelectedFileInfo()

    await refreshAdminResources()
    toast('درخواست ثبت منبع ارسال شد.')
  } catch (error) {
    message.textContent = `خطا در ثبت منبع: ${error.message}`
  } finally {
    button.disabled = false
    button.textContent = 'ثبت منبع در HY EDU'
  }
}

async function refreshAdminResources() {
  if (!isAdmin) return

  const container = document.querySelector('#adminResourceList')
  container.innerHTML = '<p class="notice">در حال دریافت اطلاعات...</p>'

  try {
    const result = await apiRequest('/resources')
    const resources = Array.isArray(result.resources)
      ? result.resources
      : []

    if (!resources.length) {
      container.innerHTML = '<p class="notice">هنوز منبعی ثبت نشده است.</p>'
      return
    }

    container.innerHTML = `
      <div class="library-resource-list">
        ${resources.map(item => {
          const url = getResourceURL(item)
          const sourceName = getSourceName(normalizeSourceId(item.source))

          return `
            <article class="resource-item">
              <div class="resource-icon">📚</div>

              <div class="resource-info">
                <strong>${escapeHTML(item.title || 'منبع آموزشی')}</strong>
                <small>${escapeHTML(item.grade || '')} · ${escapeHTML(item.subject || '')}</small>
                <small>${escapeHTML(sourceName)}</small>
                ${item.chapter ? `<small>فصل: ${escapeHTML(item.chapter)}</small>` : ''}
                ${item.fileName ? `<small>فایل: ${escapeHTML(item.fileName)}</small>` : ''}
                ${url !== '#'
                  ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">مشاهده منبع ↗</a>`
                  : ''}
              </div>

              <button class="delete-resource" data-id="${escapeHTML(item.id)}">
                حذف
              </button>
            </article>
          `
        }).join('')}
      </div>
    `

    container.querySelectorAll('.delete-resource').forEach(button => {
      button.addEventListener('click', () => {
        deleteResource(button.dataset.id)
      })
    })
  } catch (error) {
    container.innerHTML = `<p class="notice">${escapeHTML(error.message)}</p>`
  }
}

async function deleteResource(id) {
  if (!isAdmin) {
    toast('دسترسی مدیر لازم است.')
    return
  }

  if (!id || !confirm('آیا از حذف این منبع مطمئنی؟')) return

  try {
    const result = await apiRequest(`/resources/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })

    toast(result.message || 'منبع حذف شد.')
    await refreshAdminResources()
  } catch (error) {
    toast(error.message)
  }
}

// ==========================================
// نمایش سایت‌های منبع
// ==========================================

function renderSources() {
  const container = document.querySelector('#sourceList')

  container.innerHTML = sources.map(source => {
    const url = safeURL(source.website || source.url)

    return `
      <article class="resource-item">
        <div class="resource-icon">📚</div>
        <div class="resource-info">
          <strong>${escapeHTML(source.name)}</strong>
          <small>منبع آموزشی</small>
        </div>
        ${url !== '#'
          ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">ورود ↗</a>`
          : '<span>لینک موجود نیست</span>'}
      </article>
    `
  }).join('')
}

// ==========================================
// رویدادهای صفحه
// ==========================================

document.querySelector('#gradeSelect').addEventListener('change', renderSubjects)
document.querySelector('#fieldSelect').addEventListener('change', renderSubjects)
document.querySelector('#subjectSearch').addEventListener('input', renderSubjects)

document.querySelector('#adminGrade').addEventListener('change', updateAdminSubjects)
document.querySelector('#adminField').addEventListener('change', updateAdminSubjects)

document.querySelector('#resourceForm').addEventListener('submit', saveResource)
document.querySelector('#resourceFile').addEventListener('change', updateSelectedFileInfo)

document.querySelector('#refreshResources').addEventListener('click', refreshAdminResources)
document.querySelector('#adminLoginForm').addEventListener('submit', loginAdmin)
document.querySelector('#adminLogout').addEventListener('click', logoutAdmin)

document.querySelector('#menuToggle').addEventListener('click', () => {
  document.querySelector('#sidebar').classList.toggle('open')
})

document.querySelector('#closeLesson').addEventListener('click', closeModal)

document.querySelector('#lessonModal').addEventListener('click', event => {
  if (event.target.id === 'lessonModal') closeModal()
})

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModal()
})

document.querySelector('#askAi').addEventListener('click', () => {
  toast('اتصال دستیار هوشمند هنوز پیاده‌سازی نشده است.')
})

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach(item => {
      item.classList.remove('active')
    })

    link.classList.add('active')
    document.querySelector('#sidebar').classList.remove('open')
  })
})

// ==========================================
// راه‌اندازی برنامه
// ==========================================

async function initializeApp() {
  renderSubjects()
  updateAdminSubjects()
  renderSources()

  await checkBackend()
  await loadSources()
  await checkAdminSession()
}

initializeApp()
