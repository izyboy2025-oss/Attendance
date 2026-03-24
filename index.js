// ══════════════ CONFIG ══════════════
const BOT_TOKEN = '7698861947:AAHD_0sTzjMlHpW3sFPDEHUMv8-srBmR2k8';
const CHAT_ID   = '7906406053';

// ══════════════ STATE ══════════════
let students = [];
let idCounter = 1;

// ══════════════ INIT ══════════════
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date();
  document.getElementById('lecture-date').value = today.toISOString().slice(0,10);
  const hh = String(today.getHours()).padStart(2,'0');
  const mm = String(today.getMinutes()).padStart(2,'0');
  document.getElementById('lecture-time').value = `${hh}:${mm}`;
  for(let i=0;i<5;i++) addBlankRow();
});

// ══════════════ STUDENT MANAGEMENT ══════════════
function addStudent(name='', index='', status='Present'){
  const id = idCounter++;
  students.push({id, name, index, status});
  renderList();
}

function addBlankRow(){ addStudent('','','Present'); }

function quickAdd(){
  const n = document.getElementById('quick-add-name').value.trim();
  const ix = document.getElementById('quick-add-index').value.trim();
  if(!n && !ix){ showToast('Enter a name or index number','error'); return; }
  addStudent(n, ix, 'Present');
  document.getElementById('quick-add-name').value='';
  document.getElementById('quick-add-index').value='';
  document.getElementById('quick-add-name').focus();
}

function markAll(status){
  students.forEach(s=>s.status=status);
  renderList();
}

function deleteStudent(id){
  students = students.filter(s=>s.id!==id);
  renderList();
}

function updateField(id, field, value){
  const s = students.find(s=>s.id===id);
  if(s){ s[field]=value; if(field==='status') renderList(); else updateSummary(); }
}

// ══════════════ RENDER ══════════════
function renderList(){
  const ul = document.getElementById('student-list');
  ul.innerHTML = students.map((s,i) => `
    <div class="student-row" id="row-${s.id}">
      <div class="row-num">${i+1}</div>
      <input class="row-input" placeholder="Student name…"
        value="${esc(s.name)}"
        oninput="updateField(${s.id},'name',this.value)"/>
      <input class="row-input row-id-col" placeholder="Index No."
        value="${esc(s.index)}"
        style="font-size:.8rem;color:var(--text2)"
        oninput="updateField(${s.id},'index',this.value)"/>
      <select class="status-select ${s.status.toLowerCase()}"
        onchange="updateField(${s.id},'status',this.value);this.className='status-select '+this.value.toLowerCase()">
        <option ${s.status==='Present'?'selected':''}>Present</option>
        <option ${s.status==='Absent'?'selected':''}>Absent</option>
        <option ${s.status==='Excused'?'selected':''}>Excused</option>
      </select>
      <button class="del-btn" onclick="deleteStudent(${s.id})" title="Remove">×</button>
    </div>`).join('');
  updateSummary();
}

function updateSummary(){
  const total   = students.length;
  const present = students.filter(s=>s.status==='Present').length;
  const absent  = students.filter(s=>s.status==='Absent').length;
  const excused = students.filter(s=>s.status==='Excused').length;
  const bar = document.getElementById('summary-bar');
  bar.innerHTML = `
    <span class="summary-pill sp-total">Total: ${total}</span>
    <span class="summary-pill sp-present">✓ Present: ${present}</span>
    <span class="summary-pill sp-absent">✗ Absent: ${absent}</span>
    <span class="summary-pill sp-excused">~ Excused: ${excused}</span>`;
}

function esc(s){ return (s||'').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }

// ══════════════ CSV IMPORT ══════════════
function importCSV(){ document.getElementById('csv-file').click(); }
function handleCSV(e){
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const lines = ev.target.result.split('\n');
    lines.forEach(line=>{
      const parts = line.split(',');
      const name  = (parts[0]||'').trim();
      const index = (parts[1]||'').trim();
      if(name) addStudent(name, index, 'Present');
    });
    showToast(`Imported ${lines.length} students`,'success');
  };
  reader.readAsText(file);
  e.target.value='';
}

// ══════════════ MESSAGE BUILDER ══════════════
function buildMessage(){
  const courseTitle  = document.getElementById('course-title').value.trim();
  const courseCode   = document.getElementById('course-code').value.trim();
  const lectureName  = document.getElementById('lecture-name').value.trim();
  const date         = document.getElementById('lecture-date').value;
  const time         = document.getElementById('lecture-time').value;
  const venue        = document.getElementById('venue').value.trim();
  const lecturer     = document.getElementById('lecturer').value.trim();
  const prefect      = document.getElementById('prefect-name').value.trim();
  const remarks      = document.getElementById('remarks').value.trim();

  const fmtDate = date ? new Date(date+'T00:00:00').toLocaleDateString('en-GB',{weekday:'long',year:'numeric',month:'long',day:'numeric'}) : '—';
  const fmtTime = time || '—';

  const present = students.filter(s=>s.status==='Present');
  const absent  = students.filter(s=>s.status==='Absent');
  const excused = students.filter(s=>s.status==='Excused');
  const total   = students.length;

  let msg = '';
  msg += `📋 *LECTURE ATTENDANCE RECORD*\n`;
  msg += `${'━'.repeat(32)}\n\n`;
  msg += `📚 *Course:* ${courseTitle||'—'}${courseCode?' ('+courseCode+')':''}\n`;
  msg += `🎓 *Lecture:* ${lectureName||'—'}\n`;
  msg += `📅 *Date:* ${fmtDate}\n`;
  msg += `⏰ *Time:* ${fmtTime}\n`;
  msg += `📍 *Venue:* ${venue||'—'}\n`;
  msg += `👨‍🏫 *Lecturer:* ${lecturer||'—'}\n`;
  msg += `🏅 *Recorded by:* ${prefect||'Class Prefect'}\n\n`;
  msg += `${'━'.repeat(32)}\n`;
  msg += `📊 *SUMMARY*\n`;
  msg += `• Total Enrolled: ${total}\n`;
  msg += `• ✅ Present: ${present.length}\n`;
  msg += `• ❌ Absent: ${absent.length}\n`;
  msg += `• 🔁 Excused: ${excused.length}\n`;
  msg += `• 📈 Attendance Rate: ${total>0?Math.round(present.length/total*100):0}%\n\n`;

  if(present.length > 0){
    msg += `${'━'.repeat(32)}\n`;
    msg += `✅ *PRESENT (${present.length})*\n`;
    present.forEach((s,i)=>{
      const idx = s.index ? ` [${s.index}]` : '';
      msg += `${i+1}. ${s.name||'(no name)'}${idx}\n`;
    });
    msg += '\n';
  }

  if(absent.length > 0){
    msg += `${'━'.repeat(32)}\n`;
    msg += `❌ *ABSENT (${absent.length})*\n`;
    absent.forEach((s,i)=>{
      const idx = s.index ? ` [${s.index}]` : '';
      msg += `${i+1}. ${s.name||'(no name)'}${idx}\n`;
    });
    msg += '\n';
  }

  if(excused.length > 0){
    msg += `${'━'.repeat(32)}\n`;
    msg += `🔁 *EXCUSED (${excused.length})*\n`;
    excused.forEach((s,i)=>{
      const idx = s.index ? ` [${s.index}]` : '';
      msg += `${i+1}. ${s.name||'(no name)'}${idx}\n`;
    });
    msg += '\n';
  }

  if(remarks){
    msg += `${'━'.repeat(32)}\n`;
    msg += `📝 *REMARKS*\n${remarks}\n\n`;
  }

  msg += `${'━'.repeat(32)}\n`;
  msg += `_Submitted via ClassRoll · ${new Date().toLocaleString()}_`;
  return msg;
}

// ══════════════ PDF GENERATION ══════════════
async function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const courseTitle = document.getElementById('course-title').value.trim() || 'Course';
  const lectureName = document.getElementById('lecture-name').value.trim() || 'Lecture';
  const fileName = `${courseTitle}_${lectureName}`.replace(/[/\\?%*:|"<>]/g, '-');

  doc.setFontSize(18);
  doc.text("LECTURE ATTENDANCE RECORD", 14, 20);
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

  const metaData = [
    ["Course", `${courseTitle} (${document.getElementById('course-code').value.trim() || '—'})`],
    ["Lecture", lectureName],
    ["Date/Time", `${document.getElementById('lecture-date').value} / ${document.getElementById('lecture-time').value}`],
    ["Venue", document.getElementById('venue').value.trim() || '—'],
    ["Lecturer", document.getElementById('lecturer').value.trim() || '—'],
    ["Recorded By", document.getElementById('prefect-name').value.trim() || 'Class Prefect']
  ];

  doc.autoTable({
    startY: 35,
    body: metaData,
    theme: 'plain',
    styles: { cellPadding: 1, fontSize: 10 }
  });

  const tableRows = students
    .filter(s => s.name.trim() !== "" || s.index.trim() !== "")
    .map((s, i) => [i + 1, s.name || '—', s.index || '—', s.status]);
  
  doc.autoTable({
    head: [['#', 'Student Name', 'Index No.', 'Status']],
    body: tableRows,
    startY: doc.lastAutoTable.finalY + 10,
    headStyles: { fillColor: [41, 128, 185] },
  });

  return { doc, fileName: `${fileName}.pdf` };
}

async function downloadPDF() {
  const { doc, fileName } = await generatePDF();
  doc.save(fileName);
  showToast('Downloading PDF...', 'success');
}

// ══════════════ PREVIEW ══════════════
function previewAndSend(){
  if(students.filter(s=>s.name.trim()).length === 0){
    showToast('Please add at least one student','error'); return;
  }
  const msg = buildMessage();
  document.getElementById('preview-text').textContent = msg;
  document.getElementById('preview-overlay').classList.add('open');
}
function closePreview(){ document.getElementById('preview-overlay').classList.remove('open'); }
function closePreviewOutside(e){ if(e.target===document.getElementById('preview-overlay')) closePreview(); }

// ══════════════ SEND TO TELEGRAM ══════════════
async function sendToTelegram(){
  const btn = document.getElementById('confirm-send-btn');
  const sbtn = document.getElementById('submit-btn');
  btn.disabled = true; sbtn.disabled = true;
  btn.textContent = '⏳ Uploading & Sending…';

  const message = buildMessage();
  const { doc, fileName } = await generatePDF();
  const pdfBlob = doc.output('blob');

  const formData = new FormData();
  formData.append('chat_id', CHAT_ID);
  formData.append('caption', message);
  formData.append('document', pdfBlob, fileName);
  formData.append('parse_mode', 'Markdown');

  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`;

  try {
    const res = await fetch(url, { method: 'POST', body: formData });
    const data = await res.json();
    if(data.ok){
      closePreview();
      showToast('✅ PDF & Summary sent to Telegram!', 'success');
    } else {
      showToast(`❌ Telegram error: ${data.description||'Unknown error'}`, 'error');
    }
  } catch(err){
    showToast(`❌ Network error: ${err.message}`,'error');
  } finally {
    btn.disabled = false; sbtn.disabled = false;
    btn.innerHTML = '✈️ Confirm &amp; Send';
  }
}

// ══════════════ TOAST ══════════════
let toastTimer;
function showToast(msg, type=''){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ t.className='toast'; }, 3800);
}