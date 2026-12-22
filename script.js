/* ResumeCraft — Interactive Resume Builder
   DecodeLabs Frontend Project 3: Interactive Web Elements
   JavaScript basics + DOM manipulation: live preview, toggles,
   dynamic sections, template/colour switching, localStorage. */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const STORAGE_KEY = 'cvforge-data-v1';

const sampleData = {
  name: 'Arif Rahman',
  title: 'Frontend Developer',
  email: 'arif.rahman@example.com',
  phone: '+880 1XXX-XXXXXX',
  location: 'Dhaka, Bangladesh',
  website: 'arifrahman.vercel.app',
  summary:
    'Frontend developer who builds clean, responsive and interactive web experiences with modern JavaScript. I enjoy turning designs into fast, accessible interfaces that work on every screen size.',
  photo: '',
  skills: [
    { name: 'HTML & CSS', level: 92 },
    { name: 'JavaScript', level: 88 },
    { name: 'React', level: 80 },
    { name: 'UI Design', level: 90 },
    { name: 'Git & GitHub', level: 84 },
  ],
  experience: [
    {
      role: 'Frontend Developer',
      org: 'TechNova Ltd',
      period: 'Jan 2025 - Present',
      desc: 'Build responsive web applications and design systems for client projects, working closely with designers to ship polished interfaces.',
    },
    {
      role: 'Junior Web Developer',
      org: 'WebCraft Studio',
      period: 'Jun 2023 - Dec 2024',
      desc: 'Developed landing pages and marketing sites, improved page load times and fixed cross-browser layout issues.',
    },
  ],
  education: [
    {
      role: 'B.Sc. in Computer Science & Engineering',
      org: 'University of Dhaka',
      period: '2019 - 2023',
      desc: 'Final year project on interactive web interfaces and usability testing.',
    },
  ],
  project: [
    {
      role: 'ResumeCraft - Interactive Resume Builder',
      org: 'HTML, CSS, JavaScript',
      period: '2025',
      desc: 'A resume builder with real-time live preview, six templates, accent colours, dynamic sections, photo upload, auto-save and one-click PDF download.',
    },
  ],
};

let state = loadState();

function blankState() {
  return {
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    summary: '',
    photo: '',
    skills: [],
    experience: [],
    education: [],
    project: [],
    template: 'modern',
    accent: '#d81b74',
    dark: false,
    font: '',
    fontScale: 1,
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object')
      return Object.assign(blankState(), saved);
  } catch (e) {
    /* fresh start */
  }
  return Object.assign(blankState(), JSON.parse(JSON.stringify(sampleData)));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    $('#autosaveNote').textContent =
      '✓ Auto-saved in your browser · ' +
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    /* storage full (large photo) — keep working */
  }
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function esc(s) {
  return String(s || '').replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[c],
  );
}

/* ---------- Editor: personal fields ---------- */
const fieldMap = [
  'name',
  'title',
  'email',
  'phone',
  'location',
  'website',
  'summary',
];
fieldMap.forEach((key) => {
  $('#f-' + key).addEventListener('input', (e) => {
    state[key] = e.target.value;
    render();
  });
});

function syncEditorFields() {
  fieldMap.forEach((key) => {
    $('#f-' + key).value = state[key] || '';
  });
}

/* ---------- Photo upload (FileReader -> live preview) ---------- */
$('#photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.photo = reader.result;
    render();
    toast('Photo added to your CV');
  };
  reader.readAsDataURL(file);
});
$('#photoRemove').addEventListener('click', () => {
  state.photo = '';
  $('#photoInput').value = '';
  render();
  toast('Photo removed');
});

/* ---------- Skills ---------- */
$('#skillLevel').addEventListener('input', (e) => {
  $('#skillLevelVal').textContent = e.target.value + '%';
});
function addSkill() {
  const name = $('#skillName').value.trim();
  if (!name) {
    toast('Type a skill name first');
    $('#skillName').focus();
    return;
  }
  if (state.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
    toast('That skill is already added');
    return;
  }
  state.skills.push({ name, level: Number($('#skillLevel').value) });
  $('#skillName').value = '';
  $('#skillName').focus();
  render();
  toast('Skill added: ' + name);
}
$('#skillAdd').addEventListener('click', addSkill);
$('#skillName').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addSkill();
});

function renderSkillChips() {
  $('#skillList').innerHTML = state.skills
    .map(
      (s, i) =>
        `<li class="chip">${esc(s.name)} <small>${s.level}%</small>
       <button type="button" data-remove-skill="${i}" aria-label="Remove ${esc(s.name)}">✕</button>
     </li>`,
    )
    .join('');
  $$('#skillList [data-remove-skill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const removed = state.skills.splice(
        Number(btn.dataset.removeSkill),
        1,
      )[0];
      render();
      toast('Removed: ' + removed.name);
    });
  });
}

/* ---------- Dynamic entry sections ---------- */
const sectionConfig = {
  experience: {
    list: '#experienceList',
    labels: ['Job Title', 'Company', 'Period'],
    ph: [
      'e.g. Frontend Developer',
      'e.g. TechNova Ltd',
      'e.g. Jan 2025 - Present',
    ],
    descPh: 'What did you do? Your main responsibilities and achievements…',
  },
  education: {
    list: '#educationList',
    labels: ['Degree', 'Institution', 'Period'],
    ph: ['e.g. B.Sc. in CSE', 'e.g. University of Dhaka', 'e.g. 2019 - 2023'],
    descPh: 'Thesis, final year project, or anything worth mentioning…',
  },
  project: {
    list: '#projectList',
    labels: ['Project Name', 'Tech Stack', 'Year'],
    ph: ['e.g. CVForge', 'e.g. HTML · CSS · JavaScript', 'e.g. 2026'],
    descPh: 'What does it do? What makes it special?',
  },
};

function renderEntryEditors(kind) {
  const cfg = sectionConfig[kind];
  const wrap = $(cfg.list);
  wrap.innerHTML =
    state[kind]
      .map(
        (item, i) => `
    <div class="entry" data-kind="${kind}" data-index="${i}">
      <button type="button" class="remove-entry" aria-label="Remove entry">✕</button>
      <div class="grid-2">
        <label>${cfg.labels[0]}<input type="text" data-field="role" value="${esc(item.role)}" placeholder="${cfg.ph[0]}" /></label>
        <label>${cfg.labels[1]}<input type="text" data-field="org" value="${esc(item.org)}" placeholder="${cfg.ph[1]}" /></label>
        <label>${cfg.labels[2]}<input type="text" data-field="period" value="${esc(item.period)}" placeholder="${cfg.ph[2]}" /></label>
      </div>
      <label class="full">Description
        <textarea data-field="desc" rows="3" placeholder="${cfg.descPh}">${esc(item.desc)}</textarea>
      </label>
    </div>`,
      )
      .join('') ||
    '<p class="hint">Nothing here yet — click "+ Add" to start.</p>';

  wrap.querySelectorAll('.entry').forEach((entryEl) => {
    const idx = Number(entryEl.dataset.index);
    entryEl.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', () => {
        state[kind][idx][input.dataset.field] = input.value;
        renderPreview();
        updateCompleteness();
        saveState();
      });
    });
    entryEl.querySelector('.remove-entry').addEventListener('click', () => {
      state[kind].splice(idx, 1);
      render();
      toast('Entry removed');
    });
  });
}

$$('[data-add]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const kind = btn.dataset.add;
    state[kind].push({ role: '', org: '', period: '', desc: '' });
    render();
    const inputs = $(sectionConfig[kind].list).querySelectorAll('.entry input');
    if (inputs.length) inputs[inputs.length - 3].focus();
    toast('New entry added — start typing');
  });
});

/* ---------- Preview rendering ---------- */
function entryHTML(item) {
  if (!item.role && !item.org && !item.desc) return '';
  return `<div class="r-item">
    <div class="r-item-top">
      <h3>${esc(item.role) || 'Untitled'}${item.org ? ` · <span class="r-org">${esc(item.org)}</span>` : ''}</h3>
      <span class="r-period">${esc(item.period)}</span>
    </div>
    ${item.desc ? `<p>${esc(item.desc)}</p>` : ''}
  </div>`;
}

function renderPreview() {
  $('#r-name').textContent = state.name || 'Your Name';
  $('#r-title').textContent = state.title || 'Your Job Title';
  $('#r-email').textContent = state.email ? '' + state.email : '';
  $('#r-phone').textContent = state.phone ? '' + state.phone : '';
  $('#r-location').textContent = state.location ? '' + state.location : '';
  $('#r-website').textContent = state.website ? '' + state.website : '';

  const photo = $('#r-photo');
  if (state.photo) {
    photo.src = state.photo;
    photo.classList.add('show');
  } else {
    photo.removeAttribute('src');
    photo.classList.remove('show');
  }
  const editorPhoto = $('#photoPreview');
  editorPhoto.src =
    state.photo ||
    'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="74" height="74"><rect width="74" height="74" fill="#e2e8f0"/><text x="37" y="45" font-size="26" text-anchor="middle">👤</text></svg>',
      );

  $('#r-summary').innerHTML = state.summary
    ? esc(state.summary)
    : '<span class="r-empty">Your professional summary will appear here…</span>';
  $('#summaryCount').textContent = (state.summary || '').length;

  $('#r-skills').innerHTML = state.skills.length
    ? state.skills
        .map(
          (s) => `
        <div class="r-skill">
          <div class="r-skill-head"><span>${esc(s.name)}</span><small>${s.level}%</small></div>
          <div class="r-skill-track"><div class="r-skill-fill" style="width:${s.level}%"></div></div>
        </div>`,
        )
        .join('')
    : '<p class="r-empty">Add your skills from the editor…</p>';

  $('#r-experience').innerHTML =
    state.experience.map(entryHTML).join('') ||
    '<p class="r-empty">Your work experience will appear here…</p>';
  $('#r-projects').innerHTML =
    state.project.map(entryHTML).join('') ||
    '<p class="r-empty">Your projects will appear here…</p>';
  $('#r-education').innerHTML =
    state.education.map(entryHTML).join('') ||
    '<p class="r-empty">Your education will appear here…</p>';
}

/* ---------- Completeness meter ---------- */
function updateCompleteness() {
  const checks = [
    state.name,
    state.title,
    state.email,
    state.phone,
    state.location,
    state.summary && state.summary.length > 40,
    state.skills.length >= 3,
    state.experience.some((i) => i.role),
    state.education.some((i) => i.role),
    state.project.some((i) => i.role),
  ];
  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  $('#completePct').textContent = pct + '%';
  $('#completeBar').style.width = pct + '%';
  $('#completeHint').textContent =
    pct === 100
      ? 'Perfect — your resume is complete and ready to download!'
      : pct >= 70
        ? 'Almost there — a couple more details and you are done.'
        : pct >= 40
          ? 'Good progress — keep filling the sections.'
          : 'Start typing — your CV updates live on the right.';
}

/* ---------- Template / accent / theme toggles ---------- */
function applyLook() {
  const resume = $('#resume');
  resume.className = 'resume tpl-' + state.template;
  document.documentElement.style.setProperty('--accent', state.accent);
  const sel = $('#templateSelect');
  if (sel) sel.value = state.template;
  if (state.font) resume.style.setProperty('--r-font', state.font);
  else resume.style.removeProperty('--r-font');
  resume.style.setProperty('--r-scale', state.fontScale || 1);
  const fs = $('#fontSelect');
  if (fs) fs.value = state.font || '';
  const fv = $('#fontSizeVal');
  if (fv) fv.textContent = Math.round((state.fontScale || 1) * 100) + '%';
  $$('.accent-dot').forEach((d) =>
    d.classList.toggle('active', d.dataset.accent === state.accent),
  );
  document.body.classList.toggle('dark', !!state.dark);
  $('#themeToggle').classList.toggle('active', !!state.dark);
}
const TEMPLATE_NAMES = {
  modern: 'Modern',
  classic: 'Classic',
  minimal: 'Minimal',
  executive: 'Executive',
  creative: 'Creative',
  compact: 'Compact ATS',
};
$('#templateSelect').addEventListener('change', (e) => {
  state.template = e.target.value;
  applyLook();
  saveState();
  toast('Template: ' + TEMPLATE_NAMES[state.template]);
});
$$('.accent-dot').forEach((dot) =>
  dot.addEventListener('click', () => {
    state.accent = dot.dataset.accent;
    applyLook();
    saveState();
    toast('Accent colour changed');
  }),
);
$('#themeToggle').addEventListener('click', () => {
  state.dark = !state.dark;
  applyLook();
  saveState();
  toast(state.dark ? 'Dark editor on' : 'Light editor on');
});

/* ---------- Sample / Reset / Print ---------- */
$('#sampleBtn').addEventListener('click', () => {
  const look = {
    template: state.template,
    accent: state.accent,
    dark: state.dark,
    font: state.font,
    fontScale: state.fontScale,
  };
  state = Object.assign(
    blankState(),
    JSON.parse(JSON.stringify(sampleData)),
    look,
  );
  render();
  toast('Sample resume loaded');
});
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Reset everything and start with a blank resume?')) return;
  const look = {
    template: state.template,
    accent: state.accent,
    dark: state.dark,
    font: state.font,
    fontScale: state.fontScale,
  };
  state = Object.assign(blankState(), look);
  render();
  toast('Blank resume — fresh start!');
});
$('#printBtn').addEventListener('click', () => {
  toast('Opening PDF download…');
  setTimeout(() => window.print(), 350);
});

/* ---------- Font family + text size controls ---------- */
$('#fontSelect').addEventListener('change', (e) => {
  state.font = e.target.value;
  applyLook();
  saveState();
  toast(state.font ? 'Resume font changed' : 'Theme default font');
});
function stepFont(delta) {
  state.fontScale = Math.min(
    1.2,
    Math.max(0.85, Math.round(((state.fontScale || 1) + delta) * 100) / 100),
  );
  applyLook();
  saveState();
}
$('#fontPlus').addEventListener('click', () => stepFont(0.05));
$('#fontMinus').addEventListener('click', () => stepFont(-0.05));

/* ---------- Master render ---------- */
function render() {
  syncEditorFields();
  renderSkillChips();
  Object.keys(sectionConfig).forEach(renderEntryEditors);
  renderPreview();
  updateCompleteness();
  applyLook();
  saveState();
}

/* ---------- Front page: template gallery + view switching ---------- */
const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    tag: 'Most popular',
    desc: 'Clean layout with a bold name, accent rule and skill bars. Great for tech and marketing roles.',
  },
  {
    id: 'classic',
    name: 'Classic',
    tag: 'Timeless',
    desc: 'Elegant serif typography with a centred header. Perfect for formal and academic applications.',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tag: 'Clean',
    desc: 'Quiet, spacious design with letter-spaced headings. Lets your experience speak for itself.',
  },
  {
    id: 'executive',
    name: 'Executive',
    tag: 'Corporate',
    desc: 'Dark header band and strong structure. Built for senior, corporate and leadership roles.',
  },
  {
    id: 'creative',
    name: 'Creative',
    tag: 'Bold',
    desc: 'Gradient header and rounded photo. Stands out for design, media and creative jobs.',
  },
  {
    id: 'compact',
    name: 'Compact ATS',
    tag: 'ATS-friendly',
    desc: 'Dense, plain and keyword-focused. Optimised for applicant tracking systems and one-page CVs.',
  },
];

function miniPreview(id) {
  return `<div class="mini mini-${id}" aria-hidden="true">
    <div class="mini-head">
      <span class="mini-photo"></span>
      <span class="mini-head-text">
        <i class="bar bar-name"></i><i class="bar bar-title"></i><i class="bar bar-contact"></i>
      </span>
    </div>
    <i class="bar bar-sec"></i>
    <i class="bar w100"></i><i class="bar w92"></i><i class="bar w78"></i>
    <i class="bar bar-sec"></i>
    <span class="mini-skills"><i class="skillbar"></i><i class="skillbar"></i><i class="skillbar"></i><i class="skillbar"></i></span>
    <i class="bar bar-sec"></i>
    <i class="bar w100"></i><i class="bar w85"></i><i class="bar w64"></i>
  </div>`;
}

$('#templateGrid').innerHTML = TEMPLATES.map(
  (t) => `
  <article class="template-card card">
    <div class="template-thumb">${miniPreview(t.id)}<span class="template-tag">${t.tag}</span></div>
    <h3>${t.name}</h3>
    <p>${t.desc}</p>
    <button type="button" class="primary-btn use-template" data-use-template="${t.id}">Use This Template</button>
  </article>`,
).join('');

function showView(id) {
  ['landingView', 'themesView', 'appView'].forEach((v) => {
    $('#' + v).hidden = v !== id;
  });
  window.scrollTo({ top: 0 });
}
function showEditor(templateId) {
  if (templateId) state.template = templateId;
  showView('appView');
  applyLook();
  saveState();
  toast(
    TEMPLATE_NAMES[state.template] +
      ' theme — start typing, your CV updates live',
  );
}
$$('[data-use-template]').forEach((btn) =>
  btn.addEventListener('click', () => showEditor(btn.dataset.useTemplate)),
);
$$('.go-themes').forEach((btn) =>
  btn.addEventListener('click', () => showView('themesView')),
);
$('#backBtn').addEventListener('click', () => showView('themesView'));
$('#themesBackBtn').addEventListener('click', () => showView('landingView'));

render();
