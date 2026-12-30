const app = document.querySelector('#app');
const storageKey = 'endspace.prototype1.projects';
let projects = [];
let draft = null;
let trained = null;
let storageAvailable = true;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) projects = saved;
} catch { storageAvailable = false; }
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const templateRows = () => [
  {label:'Science',text:'Plants need sunlight to grow'},
  {label:'Science',text:'The experiment measures plant growth'},
  {label:'History',text:'Ancient cities developed along rivers'},
  {label:'History',text:'The empire ruled many ancient cities'}
];
function newDraft() {
  draft = {id:Date.now().toString() + '-' + Math.random().toString(36).slice(2,8), name:'', rows:[{label:'',text:''},{label:'',text:''},{label:'',text:''},{label:'',text:''}]};
  trained = null;
}
function route() {
  const current = location.hash.slice(1) || 'workspace';
  const page = ['workspace','models','builder','guide'].includes(current) ? current : 'workspace';
  document.querySelectorAll('[data-route]').forEach(a => {
    if (a.dataset.route === page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.querySelector('#crumb').textContent = {workspace:'Overview',models:'My models',builder:'Model builder',guide:'Learning guide'}[page];
  if (page === 'workspace') renderWorkspace();
  if (page === 'models') renderModels();
  if (page === 'builder') { if (!draft) newDraft(); renderBuilder(); }
  if (page === 'guide') renderGuide();
}
const diagram = '<img src="notebook.svg" alt="" width="300" height="260">';
function projectCards() {
  return projects.length ? projects.map((p,i) => `<article class="box project"><div class="row"><div><div class="stepnum">◇</div><h3>${escapeHtml(p.name)}</h3><p>Text classifier · ${p.rows.length} examples</p></div><button class="btn alt" data-open="${i}">Open project</button></div></article>`).join('') : '<div class="box"><h3>No saved models yet</h3><p>Create a project to start training your first classifier.</p></div>';
}
function renderWorkspace() {
  app.innerHTML = `<section class="feature"><div><div class="kicker">STUDENT AI WORKSPACE</div><h2>Welcome to Endspace.</h2><p>Create, train, and explore your AI projects in one workspace.</p><div class="actions"><button class="btn" id="newProject">＋ Create model</button><a class="btn alt" href="#guide">Start tutorial</a></div></div><div class="diagram">${diagram}</div></section>
  <div class="row linehead"><h2>Your workspace guide</h2><a class="textlink" href="#guide">Open guide →</a></div>
  <section class="grid">
    <article class="step"><div class="stepnum">01</div><h3>Create</h3><p>Start a model project and add labeled examples.</p></article>
    <article class="step"><div class="stepnum">02</div><h3>Train &amp; test</h3><p>Train your classifier and try it on a new sentence.</p></article>
    <article class="step"><div class="stepnum">03</div><h3>Save</h3><p>Keep your project in this browser and reopen it later.</p></article>
  </section>
  <div class="row linehead"><h2>Recent models</h2><a class="textlink" href="#models">View all →</a></div>
  ${projects.length ? projects.slice(0,4).map((p,i) => `<article class="box project"><div class="row"><div><h3>${escapeHtml(p.name)}</h3><p>Text classifier · ${p.rows.length} examples</p></div><button class="btn alt" data-open="${i}">Open project</button></div></article>`).join('') : projectCards()}`;
}
function renderModels() {
  app.innerHTML = `<section class="sectionBanner modelsBanner"><div><div class="kicker">ENDSPACE / WORKSPACE</div><h1>My models</h1><p class="intro">Your saved projects in this browser.</p><button class="btn" id="newProject">＋ Create model</button></div><img src="folders.svg" alt=""></section>${projectCards()}`;
}
function exampleMarkup(row,i) {
  return `<div class="example"><input aria-label="Label ${i+1}" data-label="${i}" placeholder="Label" value="${escapeHtml(row.label)}"><textarea aria-label="Example text ${i+1}" data-text="${i}" placeholder="Example sentence">${escapeHtml(row.text)}</textarea><button class="remove" data-remove="${i}" aria-label="Remove example ${i+1}">×</button></div>`;
}
function renderBuilder() {
  app.innerHTML = `<section class="sectionBanner builderBanner"><div><div class="kicker">ENDSPACE / MODEL BUILDER</div><h1>Text classifier.</h1><p class="intro">Give examples a label, train your model, then test it with a new sentence.</p></div><img src="builder.svg" alt=""></section>
  <div class="workspacegrid"><section class="box"><h2>Training data</h2>
  <div class="field"><label for="projectName">Project name</label><input id="projectName" maxlength="80" value="${escapeHtml(draft.name)}" placeholder="e.g. Study topic sorter"></div>
  <p class="muted">Use at least two different labels and two examples per label.</p>
  <div class="row"><button class="btn alt" id="loadExample">Load sample examples</button></div>
  <div id="rows">${draft.rows.map(exampleMarkup).join('')}</div>
  <div class="actions"><button class="btn alt" id="addRow">＋ Add example</button><button class="btn" id="train">Train model</button></div>
  <div id="status" role="status"></div></section>
  <section class="box"><h2>Test model</h2><p class="muted">Train first, then enter a sentence using words from your examples.</p>
  <div class="field"><label for="testText">New sentence</label><textarea id="testText" placeholder="Enter text to classify"></textarea></div>
  <button class="btn" id="predict" ${trained?'':'disabled'}>Predict label</button><div id="prediction" role="status"></div>
  <div class="actions"><button class="btn alt" id="save">Save project</button><a class="btn alt" href="#workspace">Workspace</a></div>
  <p class="muted">Save after training to keep the model and examples in this browser.</p></section></div>`;
  if (trained) message('status','Model trained on ' + trained.documents + ' examples.');
}
function message(id, text, error=false) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = 'notice' + (error?' error':'');
}
function invalidate() {
  trained = null;
  const predict = document.getElementById('predict');
  if (predict) predict.disabled = true;
  for (const id of ['status','prediction']) {
    const el = document.getElementById(id);
    if (el) {el.textContent='';el.className='';}
  }
}
function renderGuide() {
  app.innerHTML = `<section class="sectionBanner guideBanner"><div><div class="kicker">ENDSPACE / FIELD GUIDE</div><h1>Getting started.</h1><p class="intro">A short guide to your first text classifier.</p></div><img src="book.svg" alt=""></section>
  <section class="box">
  <div class="guideitem"><div class="index">01 / CREATE</div><h3>Start a project</h3><p>Open Model builder and give your project a name. You can load sample examples or write your own.</p></div>
  <div class="guideitem"><div class="index">02 / LABEL</div><h3>Prepare examples</h3><p>A label is a category, such as Science or History. Enter at least two sentences for each of two labels.</p></div>
  <div class="guideitem"><div class="index">03 / TRAIN</div><h3>Train the classifier</h3><p>Press Train model. The classifier learns word patterns from your examples using a method called Naive Bayes.</p></div>
  <div class="guideitem"><div class="index">04 / TEST</div><h3>Try a new sentence</h3><p>Enter a sentence and choose Predict label. The result shows the model's relative scores. More varied examples can improve its usefulness.</p></div>
  <div class="guideitem"><div class="index">05 / SAVE</div><h3>Keep your work</h3><p>Save project stores the project in this browser. Open it later from Workspace. This version has no online accounts or sharing.</p></div>
  <div class="actions"><a class="btn" href="#builder">Open model builder</a></div></section>`;
}
document.addEventListener('input', e => {
  const el=e.target;
  if (el.id==='projectName') draft.name=el.value;
  if (el.dataset.label !== undefined) {draft.rows[Number(el.dataset.label)].label=el.value; invalidate();}
  if (el.dataset.text !== undefined) {draft.rows[Number(el.dataset.text)].text=el.value; invalidate();}
});
document.addEventListener('click', e => {
  const b=e.target.closest('button'); if (!b) return;
  if (b.id==='newProject') {newDraft();location.hash='builder';}
  else if (b.dataset.open !== undefined) {
    const p=projects[Number(b.dataset.open)];
    draft={id:p.id,name:p.name,rows:p.rows.map(r=>({...r}))};
    trained=p.trained || null; location.hash='builder';
  } else if (b.id==='addRow' || b.dataset.remove !== undefined || b.id==='loadExample') {
    if (b.id==='addRow') draft.rows.push({label:'',text:''});
    else if (b.id==='loadExample') {
      if (draft.rows.some(r=>r.label.trim() || r.text.trim()) && !confirm('Replace the current training examples?')) return;
      draft.rows=templateRows();
    } else draft.rows.splice(Number(b.dataset.remove),1);
    invalidate(); renderBuilder();
  } else if (b.id==='train') {
    invalidate();
    try {trained=EndspaceModel.train(draft.rows);document.querySelector('#predict').disabled=false;message('status','Model trained on ' + trained.documents + ' examples.');}
    catch(err) {message('status',err.message,true);}
  } else if (b.id==='predict') {
    try {
      const scores=EndspaceModel.predict(trained,document.querySelector('#testText').value);
      message('prediction',scores.map(s=>s.label + ' · ' + (s.probability*100).toFixed(1) + '%').join('\n'));
    } catch(err) {message('prediction',err.message,true);}
  } else if (b.id==='save') {
    if (!draft.name.trim()) {message('prediction','Enter a project name before saving.',true);return;}
    const project={...draft,name:draft.name.trim(),trained};
    const next=[project,...projects.filter(p=>p.id!==draft.id)];
    try {localStorage.setItem(storageKey,JSON.stringify(next));projects=next;storageAvailable=true;message('prediction','Project saved in this browser.');}
    catch {storageAvailable=false;message('prediction','Browser storage is unavailable or full. Your project could not be saved.',true);}
  }
});
window.addEventListener('hashchange',route);
route();

const themeToggle = document.querySelector('#themeToggle');
function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.innerHTML = dark ? '☀ <span>Light mode</span>' : '☾ <span>Dark mode</span>';
  themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('endspace.theme', theme); } catch {}
  updateThemeButton();
});
updateThemeButton();


const profileButton = document.querySelector('#profileButton');
const profileDialog = document.querySelector('#profileDialog');
const profileKey = 'endspace.profile';
const colors = ['lavender','peach','sage','blue'];
let profile = {name:'Student', bio:'Student workspace', color:'lavender'};
try {
  const saved = JSON.parse(localStorage.getItem(profileKey) || 'null');
  if (saved && typeof saved.name === 'string' && saved.name.trim()) {
    profile = {name:saved.name.slice(0,40), bio:typeof saved.bio === 'string' ? saved.bio.slice(0,60) : 'Student workspace',
      color:colors.includes(saved.color) ? saved.color : 'lavender'};
  }
} catch {}
function updateProfile() {
  const initials = profile.name.trim().split(/\s+/).slice(0,2).map(p => Array.from(p)[0] || '').join('').toUpperCase();
  const avatar = document.querySelector('#profileAvatar');
  avatar.textContent = initials || 'S';
  avatar.dataset.color = profile.color;
  document.querySelector('#profileName').textContent = profile.name;
  document.querySelector('#profileBio').textContent = profile.bio;
  profileButton.setAttribute('aria-label','Edit profile for ' + profile.name);
  profileButton.title = 'Edit profile';
}
profileButton.addEventListener('click', () => {
  document.querySelector('#profileNameInput').value = profile.name;
  document.querySelector('#profileBioInput').value = profile.bio;
  document.querySelector('#profileColorInput').value = profile.color;
  document.querySelector('#profileStatus').textContent = '';
  profileDialog.showModal();
});
document.querySelector('#cancelProfile').addEventListener('click', () => profileDialog.close());
document.querySelector('#profileForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.querySelector('#profileNameInput').value.trim();
  if (!name) return;
  profile = {name, bio:document.querySelector('#profileBioInput').value.trim(), color:document.querySelector('#profileColorInput').value};
  updateProfile();
  try { localStorage.setItem(profileKey, JSON.stringify(profile)); }
  catch { document.querySelector('#profileStatus').textContent = 'Changes apply for this session. Browser storage is unavailable.'; return; }
  profileDialog.close();
});
updateProfile();
