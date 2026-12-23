const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
async function api(path, body) {
  const r = await fetch(path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'That did not work.');
  return d;
}
function show(name) {
  for (const b of $('nav').children) { const on = b.dataset.s === name; $(b.dataset.s).hidden = !on; on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }
}
function say(text, notes = []) {
  $('answer').hidden = false; $('answerText').textContent = text;
  $('answerNotes').textContent = notes.length ? 'Read: ' + notes.join(', ') : '';
  $('answer').scrollIntoView({ block: 'nearest' });
}
function drawTasks(tasks) {
  const left = tasks.filter(t => !t.done).length;
  $('head').textContent = !tasks.length ? 'Nothing planned.' : left ? `${left} ${left === 1 ? 'thing' : 'things'} left today.` : 'All done today.';
  $('sub').textContent = 'From today.md. Edit it in any text editor.';
  $('tasks').hidden = !tasks.length;
  $('tasks').replaceChildren(...tasks.map(t => {
    const li = el('li'), l = el('label'), c = el('input');
    c.type = 'checkbox'; c.checked = t.done;
    c.onchange = () => api('/api/task', { line: t.line, text: t.text }).then(drawTasks).catch(e => { say(e.message); load(); });
    l.append(c, el('span', t.text, t.done ? 'done' : '')); li.append(l); return li;
  }));
}
async function load() {
  const s = await api('/api/state');
  drawTasks(s.tasks);
  $('memHead').textContent = `${s.noteCount} ${s.noteCount === 1 ? 'note' : 'notes'} in memory.`;
  $('recent').hidden = !s.recent.length;
  $('recent').replaceChildren(...s.recent.map(n => { const li = el('li', n.path + ' '); li.append(el('small', new Date(n.mtime * 1000).toLocaleDateString())); return li; }));
}
async function loadAgents() {
  const list = await api('/api/agents');
  $('agentList').replaceChildren(...list.map(a => { const c = el('div', '', 'card'); c.append(el('b', a.name), el('p', a.via), el('p', a.note, a.ready ? 'ok' : '')); return c; }));
  $('who').replaceChildren(...list.map(a => { const o = el('option', a.name); o.value = a.id; o.disabled = !a.ready; return o; }));
  const first = list.find(a => a.ready);
  if (first) $('who').value = first.id; else say('No assistant is signed in yet. Open Agents to see how.');
}
$('nav').onclick = e => e.target.dataset.s && show(e.target.dataset.s);
$('ask').onsubmit = async e => {
  e.preventDefault();
  const text = $('q').value.trim(), btn = e.target.querySelector('button');
  if (!text) return;
  btn.disabled = true; say('Thinking...');
  try { const r = await api('/api/ask', { agent: $('who').value, text }); $('q').value = ''; say(r.answer, r.notes); }
  catch (err) { say(err.message); }
  btn.disabled = false;
};
show('today');
load().catch(e => say(e.message));
loadAgents().catch(e => say(e.message));
