(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.WorkDoCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const now = () => new Date().toISOString();
  const uid = (prefix = 'wd') => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function titleFromPrompt(prompt, fallback = 'My new project') {
    const cleaned = String(prompt || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return fallback;
    let name = cleaned.replace(/^(please\s+)?(build|create|make|design|develop|generate)\s+(me\s+)?(a|an|the)?\s*/i, '');
    name = name.split(/[.!?\n]/)[0].trim();
    if (name.length > 42) name = name.slice(0, 39).trim() + '…';
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : fallback;
  }
  function starterFiles(name, prompt, type) {
    const safeName = escapeHtml(name);
    const safePrompt = escapeHtml(prompt);
    const mobile = type === 'mobile';
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${safePrompt}"><title>${safeName}</title><link rel="stylesheet" href="styles.css"></head>
<body><div class="app-shell"><header class="topbar"><a class="brand" href="#home"><span class="brand-mark">W</span>${safeName}</a><nav><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About</a></nav><button class="primary" id="startBtn">Get started</button></header><main id="home"><section class="hero"><span class="eyebrow">A new project, made with WorkDo</span><h1>${safeName}</h1><p>${safePrompt}</p><button class="primary" id="exploreBtn">Explore the project <span>→</span></button></section><section class="feature-grid" id="features"><article><span>01</span><h2>Make it yours</h2><p>Start with a clear foundation and shape every detail around your idea.</p></article><article><span>02</span><h2>Keep moving</h2><p>Make changes, try new directions, and keep your work in one place.</p></article><article><span>03</span><h2>Share the result</h2><p>Preview your project and export it when it is ready to go.</p></article></section><section class="about" id="about"><div><span class="eyebrow">Your idea</span><h2>Built around what matters.</h2></div><p>This is your editable starting point. Use the WorkDo editor to change the text, layout, and behavior.</p></section></main><footer>Made with WorkDo · ${new Date().getFullYear()}</footer></div><script src="app.js"></script></body></html>`;
    const css = `:root{font-family:Inter,system-ui,sans-serif;color:#1b1c20;background:#f6f7fb;font-synthesis:none}*{box-sizing:border-box}body{margin:0}.app-shell{max-width:1180px;margin:auto;padding:0 28px}.topbar{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e4e6ed}.brand{font-weight:800;text-decoration:none;color:inherit;display:flex;gap:10px;align-items:center}.brand-mark{display:grid;place-items:center;background:#282b40;color:white;border-radius:9px;width:30px;height:30px}.topbar nav{display:flex;gap:24px}.topbar nav a{color:#737789;text-decoration:none;font-size:14px}.primary{border:0;border-radius:9px;padding:12px 18px;background:#6558e8;color:white;font-weight:700;cursor:pointer}.hero{padding:${mobile ? '68px 0 58px' : '112px 0 92px'};max-width:780px}.eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8277e9;font-weight:800}.hero h1{font-size:clamp(42px,7vw,82px);letter-spacing:-.07em;line-height:.98;margin:20px 0}.hero p{font-size:18px;line-height:1.7;color:#6f7383;max-width:650px;margin:0 0 28px}.feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.feature-grid article{padding:26px;background:white;border:1px solid #e6e7ee;border-radius:14px;min-height:190px}.feature-grid article span{font-size:11px;color:#8c84dc}.feature-grid h2{font-size:19px;margin:22px 0 8px}.feature-grid p,.about p{color:#74798a;line-height:1.65;font-size:14px}.about{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center;padding:86px 0}.about h2{font-size:38px;letter-spacing:-.05em;margin:12px 0}.about p{font-size:16px}footer{padding:26px 0;border-top:1px solid #e4e6ed;color:#9699a6;font-size:12px}@media(max-width:700px){.app-shell{padding:0 17px}.topbar{height:64px}.topbar nav{display:none}.hero{padding:64px 0 50px}.hero p{font-size:16px}.feature-grid,.about{grid-template-columns:1fr}.feature-grid article{min-height:0}.about{padding:56px 0;gap:10px}}`;
    const js = `document.getElementById('startBtn')?.addEventListener('click',()=>document.getElementById('features')?.scrollIntoView({behavior:'smooth'}));document.getElementById('exploreBtn')?.addEventListener('click',()=>document.getElementById('features')?.scrollIntoView({behavior:'smooth'}));`;
    return { 'index.html': html, 'styles.css': css, 'app.js': js };
  }
  function createProject({ name, prompt, type = 'web', mode = 'deep', templateId = null } = {}) {
    const originalPrompt = String(prompt || '').trim();
    const projectName = String(name || titleFromPrompt(originalPrompt)).trim() || 'Untitled project';
    const projectType = type === 'mobile' ? 'mobile' : 'web';
    const createdAt = now();
    const files = starterFiles(projectName, originalPrompt, projectType);
    const initial = { id: uid('ver'), name: 'v1 · Initial build', createdAt, files: { ...files }, message: 'Initial project generated' };
    return {
      id: uid('project'), name: projectName, prompt: originalPrompt, type: projectType, mode,
      status: 'draft', favorite: false, trashedAt: null, createdAt, updatedAt: createdAt,
      requirements: `# ${projectName}\n\n## Goal\n${originalPrompt}\n\n## Output\n${projectType === 'mobile' ? 'Mobile-first app' : 'Responsive web app'}\n\n## Initial scope\n- Clear landing screen and navigation\n- Responsive layout\n- Interactive starter actions\n- Editable source files\n\n## Backend\nLocal browser storage until a hosted backend is connected.`,
      files, versions: [initial], messages: [{ id: uid('msg'), role: 'assistant', text: `Your ${projectType === 'mobile' ? 'mobile' : 'web'} project is ready as an editable starter. You can preview it, edit its files, or describe the next change.`, createdAt }],
      analytics: { views: 0, events: [], published: false }, seo: { title: projectName, description: originalPrompt.slice(0, 160), keywords: [] },
      tables: [], skills: [], assets: []
    };
  }
  function planEdit(prompt) {
    const message = String(prompt || '').trim();
    const intents = [];
    if (!message) return { intents, confidence: 0 };
    if (/(?:change|set|make|rename)\s+(?:the\s+)?(?:main\s+)?heading\s+(?:to|as)|heading\s+to/i.test(message)) intents.push('heading');
    if (/\b(?:dark|night)\s*(?:mode|theme)?\b/i.test(message)) intents.push('dark-theme');
    if (/\b(?:purple|violet)\b.*\bbutton\b|\bbutton\b.*\b(?:purple|violet)\b/i.test(message)) intents.push('button-color');
    if (/\b(?:add|create)\b.*\b(?:section|about|feature|content)\b/i.test(message)) intents.push('section');
    if (/\b(?:change|rename|set)\b.*\b(?:button|cta)\b.*\b(?:text|label)\b/i.test(message)) intents.push('button-label');
    return { intents, confidence: Math.min(0.98, 0.55 + intents.length * 0.12) };
  }

  function applyOfflineEdit(project, prompt) {
    const copy = structuredClone(project);
    const message = String(prompt || '').trim();
    const plan = planEdit(message);
    const headingMatch = message.match(/(?:change|set|make|rename)\s+(?:the\s+)?(?:main\s+)?heading\s+(?:to|as)\s+["“']?(.+?)["”']?$/i) || message.match(/heading\s+to\s+["“']?(.+?)["”']?$/i);
    let changed = false;

    if (headingMatch && copy.files['index.html']) {
      const heading = headingMatch[1].replace(/["”']+$/g, '').trim();
      const safe = escapeHtml(heading);
      copy.files['index.html'] = copy.files['index.html'].replace(/<h1>[\s\S]*?<\/h1>/i, `<h1>${safe}</h1>`).replace(/<title>[\s\S]*?<\/title>/i, `<title>${safe}</title>`);
      copy.name = heading;
      copy.seo.title = heading;
      changed = true;
    }
    if (plan.intents.includes('dark-theme')) {
      copy.files['styles.css'] = copy.files['styles.css'].replace(':root{', ':root{color-scheme:dark;').replace('background:#f6f7fb', 'background:#171923').replace('color:#1b1c20', 'color:#f4f5fa').replace('background:white', 'background:#242737');
      changed = true;
    }
    if (plan.intents.includes('button-color')) {
      copy.files['styles.css'] = copy.files['styles.css'].replace('#6558e8', '#7c3aed');
      changed = true;
    }
    if (plan.intents.includes('button-label')) {
      const labelMatch = message.match(/(?:button|cta)\s+(?:text|label)\s+(?:to|as)\s+["“']?(.+?)["”']?$/i);
      if (labelMatch) {
        const safeLabel = escapeHtml(labelMatch[1].replace(/["”']+$/g, '').trim());
        copy.files['index.html'] = copy.files['index.html'].replace(/(<button[^>]*id="(?:startBtn|exploreBtn)"[^>]*>)[\s\S]*?(<\/button>)/i, `$1${safeLabel} $2`);
        changed = true;
      }
    }
    if (plan.intents.includes('section')) {
      const safe = escapeHtml(message);
      copy.files['index.html'] = copy.files['index.html'].replace('</main>', `<section class="about"><div><span class="eyebrow">Next iteration</span><h2>New section</h2></div><p>${safe}</p></section></main>`);
      changed = true;
    }
    if (!changed) {
      const safe = escapeHtml(message);
      copy.files['index.html'] = copy.files['index.html'].replace('</main>', `<section class="about"><div><span class="eyebrow">Next iteration</span><h2>Update added</h2></div><p>${safe}</p></section></main>`);
    }
    copy.updatedAt = now();
    copy.messages = [...(copy.messages || []),
      { id: uid('msg'), role: 'user', text: message, createdAt: now() },
      { id: uid('msg'), role: 'assistant', text: changed ? `Applied offline agent plan: ${plan.intents.join(', ') || 'custom content'}.` : 'Applied the request as a safe content update. For open-ended code generation, connect a model in Settings.', createdAt: now() }
    ];
    copy.agentPlan = { ...plan, appliedAt: now() };
    return copy;
  }
  function createVersion(project, label = '') {
    const copy = structuredClone(project);
    const number = copy.versions.length + 1;
    copy.versions.push({ id: uid('ver'), name: label.trim() || `v${number} · Snapshot`, createdAt: now(), files: { ...copy.files }, message: 'Manual snapshot' });
    copy.updatedAt = now();
    return copy;
  }
  function restoreVersion(project, versionId) {
    const version = (project.versions || []).find(v => v.id === versionId);
    if (!version) throw new Error('Version not found');
    const copy = structuredClone(project);
    copy.files = { ...version.files };
    copy.updatedAt = now();
    copy.messages = [...(copy.messages || []), { id: uid('msg'), role: 'assistant', text: `Restored ${version.name}.`, createdAt: now() }];
    return copy;
  }



  function validateModelEndpoint(value) {
    let url;
    try { url = new URL(String(value || '').trim()); }
    catch (_) { return { ok: false, error: 'Enter a valid model API endpoint URL.' }; }
    const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && localHosts.has(url.hostname))) {
      return { ok: false, error: 'Model API endpoints must use HTTPS. HTTP is allowed only for localhost.' };
    }
    if (url.username || url.password) return { ok: false, error: 'Do not embed credentials in the model endpoint URL.' };
    return { ok: true, url: url.toString() };
  }

  function buildModelRequest(settings = {}, key = '', messages = []) {
    const provider = settings.provider === 'kilo' ? 'kilo' : 'custom';
    const endpoint = provider === 'kilo' ? 'https://ai-gateway.kilo.ai/api/v1/chat/completions' : String(settings.endpoint || '').trim();
    const model = provider === 'kilo' ? 'nvidia/nemotron-3-ultra-550b-a55b:free' : String(settings.model || '').trim();
    const endpointCheck = validateModelEndpoint(endpoint);
    if (!endpointCheck.ok) throw new Error(endpointCheck.error);
    if (!Array.isArray(messages) || messages.length === 0) throw new Error('Add at least one model message.');
    if (provider === 'custom' && !String(key || '').trim()) throw new Error('No model API key is set. Configure one in Settings → AI provider.');
    if (!model) throw new Error('Enter a model name.');
    const headers = { 'Content-Type': 'application/json' };
    if (provider === 'custom') headers.Authorization = 'Bearer ' + String(key).trim();
    const payload = { model, messages, temperature: 0.3 };
    if (provider === 'kilo') {
      payload.reasoning_effort = 'none';
      payload.chat_template_kwargs = { enable_thinking: false };
    }
    return { endpoint: endpointCheck.url, init: { method: 'POST', headers, body: JSON.stringify(payload) } };
  }

  function validateProjectPrompt(prompt) {
    const value=String(prompt??'').trim();
    return value?{ok:true,prompt:value}:{ok:false,error:'Describe what you want to build first.'};
  }
  function validateTableDefinition(name, fields) {
    const rawName=String(name??'').trim();
    if(!rawName||!/^[a-zA-Z0-9 _-]+$/.test(rawName)) return {ok:false,error:'Enter a table name using letters, numbers, spaces, underscores, or hyphens.'};
    const rawFields=String(fields??'').split(',').map(x=>x.trim()).filter(Boolean);
    if(!rawFields.length) return {ok:false,error:'Add at least one field.'};
    if(rawFields.some(x=>!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(x))) return {ok:false,error:'Field names can contain only letters, numbers, and underscores.'};
    const seen=new Set();
    for(const col of rawFields){const key=col.toLowerCase();if(seen.has(key))return {ok:false,error:'Field names must be unique.'};seen.add(key);}
    return {ok:true,name:rawName,columns:rawFields};
  }
  function isValidWorkspaceBackup(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
    const collections = ['projects', 'drafts', 'tasks', 'assets', 'sharedBackends', 'activity', 'trash', 'components'];
    if (!Array.isArray(data.projects) || !data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings)) return false;
    const limits = { projects: 500, drafts: 500, tasks: 2000, assets: 1000, sharedBackends: 250, activity: 5000, trash: 500, components: 1000 };
    for (const key of collections) {
      if (data[key] !== undefined && !Array.isArray(data[key])) return false;
      if ((data[key] || []).length > limits[key]) return false;
      if ((data[key] || []).some(item => !item || typeof item !== 'object' || Array.isArray(item))) return false;
    }
    if (Object.keys(data.settings).length > 100) return false;
    return true;
  }
  function previewSourceForFiles(files) {
    let html=String(files?.['index.html']||'<h1>Empty project</h1>');
    const css=String(files?.['styles.css']||''),js=String(files?.['app.js']||'');
    html=html.replace(/<link[^>]+href=["']styles\.css["'][^>]*>/i,`<style>${css.replace(/<\/style/gi,'<\\/style')}</style>`);
    html=html.replace(/<script[^>]+src=["']app\.js["'][^>]*><\/script>/i,`<script>${js.replace(/<\/script/gi,'<\\/script')}</script>`);
    const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: https:; style-src 'unsafe-inline' https:; script-src 'unsafe-inline'; font-src data: https:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none';">`;
    if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, head => head + csp);
    if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, root => root + '<head>' + csp + '</head>');
    return '<!doctype html><html><head>' + csp + '</head><body>' + html + '</body></html>';
  }
  function validateAgentFiles(files) {
    if(!files||typeof files!=='object'||Array.isArray(files)) return {ok:false,error:'The agent response must be an object containing project files.'};
    const required=['index.html','styles.css','app.js'];
    if(Object.keys(files).length!==required.length||Object.keys(files).some(key=>!required.includes(key))) return {ok:false,error:'The agent response must contain only index.html, styles.css, and app.js.'};
    for(const key of required) if(typeof files[key]!=='string'||!files[key].trim()) return {ok:false,error:`The agent must return a complete ${key} file.`};
    const bytes=files['index.html'].length+files['styles.css'].length+files['app.js'].length;
    if(bytes>250000) return {ok:false,error:'The generated files exceed the 250 KB safety limit.'};
    if(!/<!doctype html/i.test(files['index.html'])||!/<html[\s>]/i.test(files['index.html'])) return {ok:false,error:'The generated HTML is not a complete HTML document.'};
    return {ok:true,bytes};
  }

  function analyzeProject(project) {
    const html=String(project?.files?.['index.html']||''), css=String(project?.files?.['styles.css']||''), js=String(project?.files?.['app.js']||'');
    const checks=[
      {id:'html',label:'HTML entry point',passed:/<!doctype html/i.test(html)&&/<html[\s>]/i.test(html),detail:'A valid HTML document should be the project entry point.'},
      {id:'viewport',label:'Mobile viewport',passed:/name=["']viewport["']/i.test(html),detail:'Add a viewport meta tag so the layout scales correctly on phones.'},
      {id:'description',label:'SEO description',passed:/name=["']description["']/i.test(html),detail:'Add a useful meta description for search previews.'},
      {id:'heading',label:'Main page heading',passed:(html.match(/<h1\b/gi)||[]).length===1,detail:'Use one clear primary heading to describe the page.'},
      {id:'responsive',label:'Responsive styles',passed:/@media\s*\(/i.test(css),detail:'Add at least one responsive breakpoint for narrow screens.'},
      {id:'script',label:'Application JavaScript',passed:js.trim().length>20,detail:'Add the application behavior in app.js.'},
      {id:'images',label:'Accessible image text',passed:!/<img\b(?![^>]*\balt=)[^>]*>/i.test(html),detail:'Add descriptive alt text to images, or use empty alt for decorative images.'},
      {id:'buttons',label:'Named controls',passed:!/<button\b(?![^>]*(?:aria-label|>\s*[^<\s]))[^>]*>\s*<\/button>/i.test(html),detail:'Give icon-only buttons an accessible name.'}
    ];
    const passed=checks.filter(c=>c.passed).length;
    return {score:Math.round(passed/checks.length*100),passed,total:checks.length,checks,createdAt:now()};
  }
  function crc32(bytes) { let c=~0; for(let i=0;i<bytes.length;i++){c^=bytes[i];for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);} return (~c)>>>0; }
  function zipFiles(files) {
    const enc=new TextEncoder(), local=[], central=[]; let offset=0;
    const now=new Date(), dosTime=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1), dosDate=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
    const entries=Object.entries(files);
    if(entries.length>65535) throw new Error('ZIP export supports at most 65,535 files.');
    const names=new Set();
    for(const [name,content] of entries) {
      if(typeof name!=='string'||!name.trim()||name.startsWith('/')||name.includes('\\')||name.split('/').some(part=>part==='..'||part==='.'||!part)) throw new Error('ZIP export contains an unsafe file path.');
      if(names.has(name)) throw new Error('ZIP export contains duplicate file paths.');
      names.add(name);
      const n=enc.encode(name), data=typeof content==='string'?enc.encode(content):new Uint8Array(content);
      if(n.length>65535||data.length>0xffffffff||offset+data.length>0xffffffff) throw new Error('ZIP export exceeds the supported ZIP32 size limit.');
      const crc=crc32(data);
      const lh=new Uint8Array(30+n.length), lv=new DataView(lh.buffer);
      lv.setUint32(0,0x04034b50,true); lv.setUint16(4,20,true); lv.setUint16(6,0,true); lv.setUint16(8,0,true); lv.setUint16(10,dosTime,true); lv.setUint16(12,dosDate,true); lv.setUint32(14,crc,true); lv.setUint32(18,data.length,true); lv.setUint32(22,data.length,true); lv.setUint16(26,n.length,true); lh.set(n,30); local.push(lh,data);
      const ch=new Uint8Array(46+n.length), cv=new DataView(ch.buffer);
      cv.setUint32(0,0x02014b50,true); cv.setUint16(4,20,true); cv.setUint16(6,20,true); cv.setUint16(8,0,true); cv.setUint16(10,0,true); cv.setUint16(12,dosTime,true); cv.setUint16(14,dosDate,true); cv.setUint32(16,crc,true); cv.setUint32(20,data.length,true); cv.setUint32(24,data.length,true); cv.setUint16(28,n.length,true); cv.setUint16(30,0,true); cv.setUint16(32,0,true); cv.setUint32(34,0,true); cv.setUint32(38,0,true); cv.setUint32(42,offset,true); ch.set(n,46); central.push(ch); offset+=lh.length+data.length;
    }
    const centralSize=central.reduce((n,b)=>n+b.length,0);
    if(centralSize>0xffffffff||offset+centralSize>0xffffffff) throw new Error('ZIP export exceeds the supported ZIP32 size limit.');
    const end=new Uint8Array(22), ev=new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true); ev.setUint16(4,0,true); ev.setUint16(6,0,true); ev.setUint16(8,central.length,true); ev.setUint16(10,central.length,true); ev.setUint32(12,centralSize,true); ev.setUint32(16,offset,true); ev.setUint16(20,0,true);
    return new Blob([...local,...central,end],{type:'application/zip'});
  }
  return { uid, now, escapeHtml, titleFromPrompt, starterFiles, createProject, planEdit, applyOfflineEdit, createVersion, restoreVersion, zipFiles, analyzeProject, validateTableDefinition, isValidWorkspaceBackup, validateAgentFiles, previewSourceForFiles, validateModelEndpoint, buildModelRequest, validateProjectPrompt };
});