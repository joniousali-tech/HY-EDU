(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const a of n)if(a.type==="childList")for(const c of a.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&s(c)}).observe(document,{childList:!0,subtree:!0});function r(n){const a={};return n.integrity&&(a.integrity=n.integrity),n.referrerPolicy&&(a.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?a.credentials="include":n.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(n){if(n.ep)return;n.ep=!0;const a=r(n);fetch(n.href,a)}})();const O=(window.HY_EDU_API_URL||(location.hostname==="localhost"||location.hostname==="127.0.0.1"?"http://localhost:3001":location.origin)).replace(/\/$/,""),Z=`${O}/api`,V=O,I=100*1024*1024,P=["هفتم","هشتم","نهم","دهم","یازدهم","دوازدهم","کنکور"],M=["علوم انسانی","علوم تجربی","ریاضی فیزیک","علوم و معارف اسلامی"],ee=["کنکور ریاضی","کنکور تجربی","کنکور انسانی","کنکور هنر","کنکور زبان"],te=["دفترچه سؤالات اختصاصی","دفترچه سؤالات عمومی سال‌های گذشته","پاسخ‌نامه کلیدی","پاسخ‌نامه تشریحی","آزمون شبیه‌ساز","بودجه‌بندی و تحلیل کنکور"],se=["فارسی","ریاضی","علوم تجربی","عربی","زبان انگلیسی","مطالعات اجتماعی","پیام‌های آسمان","قرآن","فرهنگ و هنر","کار و فناوری","تربیت بدنی"],ne={"علوم انسانی":["فارسی","عربی","دین و زندگی","زبان انگلیسی","علوم و فنون ادبی","ریاضی و آمار","اقتصاد","جامعه‌شناسی","تاریخ","جغرافیا","منطق","فلسفه","روان‌شناسی"],"علوم تجربی":["فارسی","عربی","دین و زندگی","زبان انگلیسی","زیست‌شناسی","شیمی","فیزیک","ریاضی","زمین‌شناسی"],"ریاضی فیزیک":["فارسی","عربی","دین و زندگی","زبان انگلیسی","ریاضی","هندسه","آمار و احتمال","حسابان","گسسته","فیزیک","شیمی"],"علوم و معارف اسلامی":["فارسی","عربی","دین و زندگی","زبان انگلیسی","علوم و معارف قرآنی","احکام","اخلاق","اصول عقاید","تاریخ اسلام","علوم و فنون ادبی","ریاضی و آمار"]},F=[{id:"books",name:"کتاب‌ها",icon:"📚",description:"کتاب‌های درسی و کمک‌آموزشی مجاز"},{id:"notes",name:"جزوه‌ها",icon:"🗂️",description:"جزوه‌های آموزشی و PDF"},{id:"videos",name:"فیلم‌های آموزشی",icon:"🎬",description:"آموزش تصویری درس‌ها"},{id:"questions",name:"نمونه سؤالات",icon:"📝",description:"سؤالات فصل به فصل"},{id:"answers",name:"پاسخ‌نامه‌ها و حل‌تمرین",icon:"✅",description:"پاسخ تشریحی و کلیدی تمرین‌ها"},{id:"lessons",name:"درس‌نامه‌ها",icon:"📖",description:"آموزش و خلاصه درس‌ها"},{id:"tests",name:"آزمون‌ها",icon:"🏆",description:"آزمون‌های آزمایشی و تستی"},{id:"exams",name:"امتحانات مدرسه",icon:"🧾",description:"امتحانات نوبت اول و دوم"},{id:"finals",name:"امتحانات نهایی",icon:"📄",description:"امتحانات مدرسه و نهایی"},{id:"konkur",name:"دفترچه‌های کنکور",icon:"🎓",description:"سؤالات کنکور و پاسخ‌نامه‌ها"},{id:"links",name:"منابع تکمیلی",icon:"🔗",description:"منابع و مطالب تکمیلی"}],A=[{id:"chap",name:"کتاب‌های درسی رسمی",url:"https://chap.sch.ir"},{id:"hamyar",name:"همیار",url:"https://hamyar.me"},{id:"paadars",name:"پادرس",url:"https://paadars.com"},{id:"magerta",name:"ماگرتا",url:"https://magerta.ir"},{id:"gama",name:"گاما",url:"https://gama.ir"},{id:"alaa",name:"آلاء",url:"https://alaatv.com"}];let f=[...A],w=!1,k=!1,q=[];const re=document.querySelector("#app");re.innerHTML=`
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
            ${P.map(e=>`<option ${e==="یازدهم"?"selected":""}>${e}</option>`).join("")}
          </select>
        </label>
        <label id="fieldLabel">
          رشته تحصیلی
          <select id="fieldSelect">
            ${M.map(e=>`<option ${e==="علوم انسانی"?"selected":""}>${e}</option>`).join("")}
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
              ${P.map(e=>`<option ${e==="یازدهم"?"selected":""}>${e}</option>`).join("")}
            </select>
          </label>

          <label id="adminFieldLabel">
            رشته
            <select name="track" id="adminField">
              ${M.map(e=>`<option ${e==="علوم انسانی"?"selected":""}>${e}</option>`).join("")}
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
              ${F.map(e=>`<option value="${e.id==="links"?"other":e.id}">${e.name}</option>`).join("")}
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
`;function o(e){return String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function x(e){try{const t=new URL(String(e||""),V);if(t.protocol==="https:"||t.protocol==="http:"&&["localhost","127.0.0.1"].includes(t.hostname)&&t.port==="3001")return t.href}catch{}return"#"}function Y(e){return e?x(e.url||e.fileUrl||e.fileURL||""):"#"}function v(e){const t=document.querySelector("#toast");t.textContent=e,t.classList.add("show"),setTimeout(()=>t.classList.remove("show"),2600)}function h(e){return["هفتم","هشتم","نهم"].includes(e)}function _(e,t){return e==="کنکور"?te:h(e)?se:ne[t]||[]}function j(e,t){return h(e)?"عمومی":t}function U(e,t,r=""){const s=e==="کنکور"?ee:M;t.innerHTML=s.map(n=>`<option>${o(n)}</option>`).join(""),r&&s.includes(r)&&(t.value=r)}function oe(e){return Number.isFinite(e)?e<1024?`${e} بایت`:e<1024*1024?`${(e/1024).toFixed(1)} کیلوبایت`:`${(e/(1024*1024)).toFixed(1)} مگابایت`:""}function z(e){const t=f.find(r=>r.id===e);return(t==null?void 0:t.name)||e||"نامشخص"}function S(e){const t=String(e||"").toLowerCase();if(f.some(s=>s.id===e))return e;const r=[["chap.sch.ir","chap"],["hamyar.me","hamyar"],["paadars.com","paadars"],["magerta.ir","magerta"],["gama.ir","gama"],["alaatv.com","alaa"]];for(const[s,n]of r)if(t.includes(s))return n;return e}async function u(e,t={}){const r={...t.headers||{}};t.body instanceof FormData||r["Content-Type"]||(r["Content-Type"]="application/json");const s=await fetch(`${Z}${e}`,{...t,credentials:"include",headers:r});let n={};try{n=await s.json()}catch{throw new Error(`پاسخ سرور قابل خواندن نیست. کد ${s.status}`)}if(!s.ok||n.success===!1)throw new Error(n.message||`خطای سرور: ${s.status}`);return n}async function ae(){const e=document.querySelector("#connectionStatus");try{const t=await u("/health");w=String(t.status||"").toLowerCase()==="online",e.textContent=w?`● سرور متصل است · نسخه ${t.version||"فعال"}`:"● سرور در دسترس نیست"}catch{w=!1,e.textContent="● سرور قطع است"}}function E(e){k=e;const t=document.querySelector("#adminLogin"),r=document.querySelector("#adminPanel"),s=document.querySelector("#adminNavLink");t.hidden=e,t.style.display=e?"none":"",r.hidden=!e,r.style.display=e?"":"none",s.hidden=!e,s.style.display=e?"":"none",e&&T()}async function ie(){try{const e=await u("/admin/session");E(e.authenticated===!0)}catch{E(!1)}}async function ce(e){e.preventDefault();const t=e.currentTarget,r=document.querySelector("#adminLoginButton"),s=document.querySelector("#loginMessage"),n=Object.fromEntries(new FormData(t).entries());r.disabled=!0,r.textContent="در حال ورود...",s.textContent="";try{await u("/admin/login",{method:"POST",body:JSON.stringify(n)}),t.reset(),E(!0),s.textContent="ورود موفقیت‌آمیز بود.",v("به پنل مدیریت خوش آمدید.")}catch(a){s.textContent=a.message}finally{r.disabled=!1,r.textContent="ورود به پنل مدیریت"}}async function le(){try{await u("/admin/logout",{method:"POST",body:JSON.stringify({})}),E(!1),v("از حساب مدیر خارج شدید.")}catch(e){v(e.message)}}async function de(){try{const e=await u("/sources");Array.isArray(e.sources)&&e.sources.length?f=e.sources.map(t=>({...t,id:t.id||S(t.url||t.website)})):f=[...A]}catch(e){console.error("خطا در دریافت منابع:",e),f=[...A]}Q(),ye()}async function ue(e,t,r,s){const n=new URLSearchParams;return n.set("grade",e),n.set("subject",r),n.set("track",j(e,t)),n.set("type",s==="links"?"other":s),u(`/resources?${n.toString()}`)}function C(){const e=document.querySelector("#gradeSelect").value,t=document.querySelector("#fieldSelect");U(e,t,t.value);const r=t.value,s=document.querySelector("#subjectSearch").value.trim(),n=_(e,r),a=n.filter(i=>i.includes(s));document.querySelector("#subjectCount").textContent=n.length.toLocaleString("fa-IR");const c=document.querySelector("#fieldLabel");c.style.display=h(e)?"none":"",c.firstChild.textContent=e==="کنکور"?"گروه آزمایشی":"رشته تحصیلی",document.querySelector("#subjectGrid").innerHTML=a.map(i=>`
    <article class="subject-card">
      <div class="subject-top">
        <span class="subject-icon">📘</span>
        <span class="pill">کتابخانه درس</span>
      </div>
      <h3>${o(i)}</h3>
      <p>${o(e)} · ${o(j(e,r))}</p>
      <button class="subject-link open-lesson" data-subject="${o(i)}">
        ورود به پوشه درس ←
      </button>
    </article>
  `).join("")||'<p class="muted">درسی پیدا نشد.</p>',document.querySelectorAll(".open-lesson").forEach(i=>{i.addEventListener("click",()=>{B(i.dataset.subject,e,r)})})}function me(){const e=document.querySelector("#lessonModal");e.hidden=!1,e.style.display="grid",document.body.style.overflow="hidden"}function D(){const e=document.querySelector("#lessonModal");e.hidden=!0,e.style.display="none",document.body.style.overflow=""}function B(e,t,r){const s=document.querySelector("#lessonContent");s.innerHTML=`
    <div class="eyebrow">HY EDU / کتابخانه اختصاصی</div>
    <h2>${o(e)} ${o(t)}</h2>
    <p>${o(j(t,r))} · کتابخانه آموزشی اختصاصی</p>

    <div class="lesson-category-grid">
      ${F.map(n=>`
        <button class="lesson-category" data-category="${n.id}">
          <span>${n.icon}</span>
          <strong>${o(n.name)}</strong>
          <small>${o(n.description)}</small>
        </button>
      `).join("")}
    </div>

    <div id="categoryResults"></div>
  `,me(),s.querySelectorAll(".lesson-category").forEach(n=>{n.addEventListener("click",()=>{G(e,t,r,n.dataset.category)})})}function pe(e){return e.length?`
    <div class="library-resource-list">
      ${e.map(t=>{const r=Y(t),s=S(t.source),n=z(s);return`
          <article class="resource-item">
            <div class="resource-icon">📁</div>

            <div class="resource-info">
              <strong>${o(t.title||"منبع آموزشی")}</strong>

              ${t.grade||t.subject?`<small>${o(t.grade||"")} · ${o(t.subject||"")}</small>`:""}

              ${t.chapter?`<small>فصل: ${o(t.chapter)}</small>`:""}

              <small>منبع: ${o(n)}</small>

              ${t.fileName?`<small>نام فایل: ${o(t.fileName)}</small>`:""}

              ${t.description?`<small>${o(t.description)}</small>`:""}
            </div>

            ${r!=="#"?`<a href="${o(r)}" target="_blank" rel="noopener noreferrer">بازکردن منبع ↗</a>`:"<span>لینک معتبر موجود نیست</span>"}
          </article>
        `}).join("")}
    </div>
  `:`
      <div class="empty-library">
        <div style="font-size:42px">📂</div>
        <h3>هنوز منبعی ثبت نشده است</h3>
        <p>در حال حاضر منبع ثبت‌شده‌ای برای این فیلتر وجود ندارد.</p>
      </div>
    `}async function G(e,t,r,s){var i,m;const n=F.find(l=>l.id===s),a=document.querySelector("#categoryResults");if(!(!n||!a)){a.innerHTML='<p class="notice">در حال دریافت منابع...</p>';try{let $=function(){const y=d.value,H=g.value.trim().toLowerCase(),N=q.filter(p=>{const K=S(p.source),W=y==="all"||K===y,X=[p.title,p.description,p.chapter,p.subject,p.grade].join(" ").toLowerCase();return W&&X.includes(H)});if(L.innerHTML=pe(N),N.length===0){const p=L.querySelector(".empty-library");p&&(p.innerHTML=`
            <div style="font-size:42px">🔎</div>
            <h3>منبع موردنظر پیدا نشد</h3>
            <p>فیلتر یا عبارت جست‌وجو را تغییر بده.</p>
          `)}};var c=$;const l=await ue(t,r,e,s);q=Array.isArray(l.resources)?l.resources:[];const b=f.filter(y=>q.some(H=>S(H.source)===y.id));a.innerHTML=`
      <div class="category-heading">
        <h3>${n.icon} ${o(n.name)}</h3>
        <p class="notice">${q.length.toLocaleString("fa-IR")} منبع پیدا شد.</p>
      </div>

      <div class="filter-row resource-filters">
        <label>
          فیلتر سایت منبع
          <select id="resourceSourceFilter">
            <option value="all">همه منابع</option>
            ${b.map(y=>`
              <option value="${o(y.id)}">${o(y.name)}</option>
            `).join("")}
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
    `;const d=document.querySelector("#resourceSourceFilter"),g=document.querySelector("#resourceSearch"),L=document.querySelector("#filteredResourceList");d.addEventListener("change",$),g.addEventListener("input",$),(i=document.querySelector("#discoverResources"))==null||i.addEventListener("click",()=>{ve({grade:t,field:r,subject:e,categoryId:s})}),$()}catch(l){a.innerHTML=`
      <p class="notice">خطا در دریافت منابع: ${o(l.message)}</p>
      <button class="primary-button" id="retryResources">تلاش دوباره</button>
    `,(m=document.querySelector("#retryResources"))==null||m.addEventListener("click",()=>{G(e,t,r,s)})}fe(a,e,t,r)}}async function ve({grade:e,field:t,subject:r,categoryId:s}){var i;const n=document.querySelector("#discoverResources"),a=document.querySelector("#webDiscoveryResults"),c=((i=document.querySelector("#webSearchQuery"))==null?void 0:i.value.trim())||"";if(!(!n||!a)){n.disabled=!0,n.textContent="در حال جست‌وجو...",a.innerHTML='<p class="notice">در حال جست‌وجوی منابع آموزشی در وب؛ ممکن است چند ثانیه طول بکشد.</p>';try{const m=new URLSearchParams({grade:e,track:j(e,t),subject:r,category:s,q:c}),l=await u(`/discover?${m.toString()}`),b=Array.isArray(l.items)?l.items:[];if(!b.length){a.innerHTML='<div class="empty-library"><h3>نتیجه‌ای پیدا نشد</h3><p>عبارت دیگری امتحان کن یا بعداً دوباره جست‌وجو کن.</p></div>';return}a.innerHTML=`
      <div class="category-heading">
        <h3>🌐 نتایج جست‌وجوی وب</h3>
        <p class="notice">${b.length.toLocaleString("fa-IR")} نتیجه · لینک‌ها متعلق به سایت‌های منتشرکننده‌اند.</p>
      </div>
      <div class="library-resource-list">
        ${b.map(d=>{const g=x(d.url),L=d.fileType?`فایل ${d.fileType.toUpperCase()}`:"صفحه منبع";return`
            <article class="resource-item external-resource">
              <div class="resource-icon">${d.fileType==="pdf"?"📕":"🌐"}</div>
              <div class="resource-info">
                <strong>${o(d.title||"منبع آموزشی")}</strong>
                <small>${o(d.source||"وب‌سایت آموزشی")} · ${o(L)}</small>
                <small>${o(d.description||"برای بررسی محتوا وارد صفحه منبع شوید.")}</small>
              </div>
              ${g!=="#"?`<a href="${o(g)}" target="_blank" rel="noopener noreferrer">مشاهده منبع ↗</a>`:""}
            </article>
          `}).join("")}
      </div>
    `}catch(m){a.innerHTML=`<p class="notice">جست‌وجوی وب انجام نشد: ${o(m.message)}. اتصال سرویس جست‌وجو و کلید سرور را بررسی کن.</p>`}finally{n.disabled=!1,n.textContent="جست‌وجو در وب ↗"}}}function fe(e,t,r,s){const n=document.createElement("button");n.textContent="← بازگشت به دسته‌بندی‌های درس",n.className="primary-button",n.style.marginTop="18px",n.addEventListener("click",()=>{B(t,r,s)}),e.appendChild(n)}function R(){const e=document.querySelector("#adminGrade").value,t=document.querySelector("#adminField");U(e,t,t.value);const r=t.value,s=document.querySelector("#adminSubject"),n=_(e,r);s.innerHTML=n.map(c=>`
    <option value="${o(c)}">${o(c)}</option>
  `).join("");const a=document.querySelector("#adminFieldLabel");a.style.display=h(e)?"none":"",a.firstChild.textContent=e==="کنکور"?"گروه آزمایشی":"رشته تحصیلی",h(e)&&(document.querySelector("#adminField").value="علوم انسانی")}function ye(){const e=document.querySelector("#adminSource");e.innerHTML=f.map(t=>`
    <option value="${o(t.id)}">${o(t.name)}</option>
  `).join("")}function J(){var s;const e=document.querySelector("#resourceFile"),t=document.querySelector("#fileInfo"),r=(s=e.files)==null?void 0:s[0];if(t.style.color="",!r){t.textContent="حداکثر حجم فایل: ۱۰۰ مگابایت";return}t.textContent=`${r.name} · ${oe(r.size)}`,r.size>I&&(t.textContent+=" · حجم فایل بیش از حد مجاز است",t.style.color="#ef4444")}async function he(e){var m;if(e.preventDefault(),!k){v("ابتدا وارد حساب مدیر شوید.");return}const t=e.currentTarget,r=document.querySelector("#saveResource"),s=document.querySelector("#adminMessage"),a=(m=document.querySelector("#resourceFile").files)==null?void 0:m[0],c=t.elements.url.value.trim();if(!w){s.textContent="سرور متصل نیست. ابتدا بک‌اند را اجرا کن.";return}if(!a&&!c){s.textContent="لطفاً فایل انتخاب کن یا لینک منبع را وارد کن.";return}if(a&&a.size>I){s.textContent="حجم فایل بیشتر از ۱۰۰ مگابایت است.";return}if(a&&!t.elements.hostingPermission.checked){s.textContent="برای میزبانی فایل باید مجوز انتشار آن را تأیید کنی.";return}if(c&&x(c)==="#"){s.textContent="لینک واردشده معتبر نیست. از لینک HTTPS استفاده کن.";return}const i=new FormData(t);h(i.get("grade"))&&i.set("track","عمومی"),a||i.delete("file"),r.disabled=!0,r.textContent="در حال ثبت منبع...",s.textContent="لطفاً تا پایان ثبت، صفحه را نبند.";try{const l=await u("/resources",{method:"POST",body:i});s.textContent=l.message||"درخواست ثبت منبع به سرور ارسال شد.",t.reset(),document.querySelector("#adminGrade").value="یازدهم",U("یازدهم",document.querySelector("#adminField"),"علوم انسانی"),R(),J(),await T(),v("درخواست ثبت منبع ارسال شد.")}catch(l){s.textContent=`خطا در ثبت منبع: ${l.message}`}finally{r.disabled=!1,r.textContent="ثبت منبع در HY EDU"}}async function T(){if(!k)return;const e=document.querySelector("#adminResourceList");e.innerHTML='<p class="notice">در حال دریافت اطلاعات...</p>';try{const t=await u("/resources"),r=Array.isArray(t.resources)?t.resources:[];if(!r.length){e.innerHTML='<p class="notice">هنوز منبعی ثبت نشده است.</p>';return}e.innerHTML=`
      <div class="library-resource-list">
        ${r.map(s=>{const n=Y(s),a=z(S(s.source));return`
            <article class="resource-item">
              <div class="resource-icon">📚</div>

              <div class="resource-info">
                <strong>${o(s.title||"منبع آموزشی")}</strong>
                <small>${o(s.grade||"")} · ${o(s.subject||"")}</small>
                <small>${o(a)}</small>
                ${s.chapter?`<small>فصل: ${o(s.chapter)}</small>`:""}
                ${s.fileName?`<small>فایل: ${o(s.fileName)}</small>`:""}
                ${n!=="#"?`<a href="${o(n)}" target="_blank" rel="noopener noreferrer">مشاهده منبع ↗</a>`:""}
              </div>

              <button class="delete-resource" data-id="${o(s.id)}">
                حذف
              </button>
            </article>
          `}).join("")}
      </div>
    `,e.querySelectorAll(".delete-resource").forEach(s=>{s.addEventListener("click",()=>{be(s.dataset.id)})})}catch(t){e.innerHTML=`<p class="notice">${o(t.message)}</p>`}}async function be(e){if(!k){v("دسترسی مدیر لازم است.");return}if(!(!e||!confirm("آیا از حذف این منبع مطمئنی؟")))try{const t=await u(`/resources/${encodeURIComponent(e)}`,{method:"DELETE"});v(t.message||"منبع حذف شد."),await T()}catch(t){v(t.message)}}function Q(){const e=document.querySelector("#sourceList");e.innerHTML=f.map(t=>{const r=x(t.website||t.url);return`
      <article class="resource-item">
        <div class="resource-icon">📚</div>
        <div class="resource-info">
          <strong>${o(t.name)}</strong>
          <small>منبع آموزشی</small>
        </div>
        ${r!=="#"?`<a href="${o(r)}" target="_blank" rel="noopener noreferrer">ورود ↗</a>`:"<span>لینک موجود نیست</span>"}
      </article>
    `}).join("")}document.querySelector("#gradeSelect").addEventListener("change",C);document.querySelector("#fieldSelect").addEventListener("change",C);document.querySelector("#subjectSearch").addEventListener("input",C);document.querySelector("#adminGrade").addEventListener("change",R);document.querySelector("#adminField").addEventListener("change",R);document.querySelector("#resourceForm").addEventListener("submit",he);document.querySelector("#resourceFile").addEventListener("change",J);document.querySelector("#refreshResources").addEventListener("click",T);document.querySelector("#adminLoginForm").addEventListener("submit",ce);document.querySelector("#adminLogout").addEventListener("click",le);document.querySelector("#menuToggle").addEventListener("click",()=>{document.querySelector("#sidebar").classList.toggle("open")});document.querySelector("#closeLesson").addEventListener("click",D);document.querySelector("#lessonModal").addEventListener("click",e=>{e.target.id==="lessonModal"&&D()});document.addEventListener("keydown",e=>{e.key==="Escape"&&D()});document.querySelector("#askAi").addEventListener("click",()=>{v("اتصال دستیار هوشمند هنوز پیاده‌سازی نشده است.")});document.querySelectorAll(".nav-link").forEach(e=>{e.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(t=>{t.classList.remove("active")}),e.classList.add("active"),document.querySelector("#sidebar").classList.remove("open")})});async function ge(){C(),R(),Q(),await ae(),await de(),await ie()}ge();
