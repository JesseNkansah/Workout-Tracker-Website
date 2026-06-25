import { initializeApp }                              from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword,
         signInWithEmailAndPassword, signOut,
         onAuthStateChanged, updateProfile }          from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc,
         deleteDoc, collection, getDocs, query,
         orderBy, serverTimestamp, deleteField }      from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { firebaseConfig }                             from './firebase-config.js';

// ── Firebase init ─────────────────────────────────────────────────────────────
const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

// ── Exercise library ──────────────────────────────────────────────────────────
const EXERCISES = [
  // ── Chest ─────────────────────────────────────
  { name:'Barbell Bench Press',        muscle:'chest',     type:'strength' },
  { name:'Incline Barbell Press',      muscle:'chest',     type:'strength' },
  { name:'Decline Barbell Press',      muscle:'chest',     type:'strength' },
  { name:'Dumbbell Bench Press',       muscle:'chest',     type:'strength' },
  { name:'Incline Dumbbell Press',     muscle:'chest',     type:'strength' },
  { name:'Dumbbell Fly',               muscle:'chest',     type:'strength' },
  { name:'Incline Dumbbell Fly',       muscle:'chest',     type:'strength' },
  { name:'Cable Fly (Low-to-High)',    muscle:'chest',     type:'strength' },
  { name:'Cable Fly (High-to-Low)',    muscle:'chest',     type:'strength' },
  { name:'Cable Fly (Mid)',            muscle:'chest',     type:'strength' },
  { name:'Chest Press Machine',        muscle:'chest',     type:'strength' },
  { name:'Incline Chest Press Machine',muscle:'chest',     type:'strength' },
  { name:'Pec Deck Machine',           muscle:'chest',     type:'strength' },
  { name:'Smith Machine Bench Press',  muscle:'chest',     type:'strength' },
  { name:'Push-Up',                    muscle:'chest',     type:'strength' },
  { name:'Dips',                       muscle:'chest',     type:'strength' },

  // ── Back ──────────────────────────────────────
  { name:'Conventional Deadlift',      muscle:'back',      type:'strength' },
  { name:'Sumo Deadlift',              muscle:'back',      type:'strength' },
  { name:'Trap Bar Deadlift',          muscle:'back',      type:'strength' },
  { name:'Pull-Up',                    muscle:'back',      type:'strength' },
  { name:'Chin-Up',                    muscle:'back',      type:'strength' },
  { name:'Lat Pulldown',               muscle:'back',      type:'strength' },
  { name:'Wide-Grip Lat Pulldown',     muscle:'back',      type:'strength' },
  { name:'Close-Grip Lat Pulldown',    muscle:'back',      type:'strength' },
  { name:'Barbell Row',                muscle:'back',      type:'strength' },
  { name:'Pendlay Row',                muscle:'back',      type:'strength' },
  { name:'Dumbbell Row',               muscle:'back',      type:'strength' },
  { name:'Seated Cable Row',           muscle:'back',      type:'strength' },
  { name:'Wide-Grip Cable Row',        muscle:'back',      type:'strength' },
  { name:'T-Bar Row',                  muscle:'back',      type:'strength' },
  { name:'Smith Machine Row',          muscle:'back',      type:'strength' },
  { name:'Chest-Supported Row Machine',muscle:'back',      type:'strength' },
  { name:'Straight-Arm Pulldown',      muscle:'back',      type:'strength' },
  { name:'Hyperextension',             muscle:'back',      type:'strength' },
  { name:'Good Morning',               muscle:'back',      type:'strength' },

  // ── Legs ──────────────────────────────────────
  { name:'Barbell Back Squat',         muscle:'legs',      type:'strength' },
  { name:'Barbell Front Squat',        muscle:'legs',      type:'strength' },
  { name:'Smith Machine Squat',        muscle:'legs',      type:'strength' },
  { name:'Goblet Squat',               muscle:'legs',      type:'strength' },
  { name:'Bulgarian Split Squat',      muscle:'legs',      type:'strength' },
  { name:'Leg Press',                  muscle:'legs',      type:'strength' },
  { name:'Hack Squat Machine',         muscle:'legs',      type:'strength' },
  { name:'Romanian Deadlift',          muscle:'legs',      type:'strength' },
  { name:'Stiff-Leg Deadlift',         muscle:'legs',      type:'strength' },
  { name:'Leg Curl (Lying)',           muscle:'legs',      type:'strength' },
  { name:'Leg Curl (Seated)',          muscle:'legs',      type:'strength' },
  { name:'Leg Extension',              muscle:'legs',      type:'strength' },
  { name:'Adductor Machine',           muscle:'legs',      type:'strength' },
  { name:'Abductor Machine',           muscle:'legs',      type:'strength' },
  { name:'Standing Calf Raise',        muscle:'legs',      type:'strength' },
  { name:'Seated Calf Raise',          muscle:'legs',      type:'strength' },
  { name:'Calf Press on Leg Press',    muscle:'legs',      type:'strength' },
  { name:'Walking Lunges',             muscle:'legs',      type:'strength' },
  { name:'Reverse Lunges',             muscle:'legs',      type:'strength' },
  { name:'Step-Ups',                   muscle:'legs',      type:'strength' },
  { name:'Hip Thrust',                 muscle:'legs',      type:'strength' },
  { name:'Glute Bridge',               muscle:'legs',      type:'strength' },
  { name:'Cable Kickback',             muscle:'legs',      type:'strength' },

  // ── Shoulders ─────────────────────────────────
  { name:'Barbell Overhead Press',     muscle:'shoulders', type:'strength' },
  { name:'Dumbbell Shoulder Press',    muscle:'shoulders', type:'strength' },
  { name:'Arnold Press',               muscle:'shoulders', type:'strength' },
  { name:'Smith Machine OHP',          muscle:'shoulders', type:'strength' },
  { name:'Shoulder Press Machine',     muscle:'shoulders', type:'strength' },
  { name:'Lateral Raises',             muscle:'shoulders', type:'strength' },
  { name:'Cable Lateral Raise',        muscle:'shoulders', type:'strength' },
  { name:'Front Raises',               muscle:'shoulders', type:'strength' },
  { name:'Cable Front Raise',          muscle:'shoulders', type:'strength' },
  { name:'Rear Delt Fly (Dumbbell)',   muscle:'shoulders', type:'strength' },
  { name:'Rear Delt Fly (Machine)',    muscle:'shoulders', type:'strength' },
  { name:'Cable Rear Delt Fly',        muscle:'shoulders', type:'strength' },
  { name:'Face Pull',                  muscle:'shoulders', type:'strength' },
  { name:'Upright Row',                muscle:'shoulders', type:'strength' },
  { name:'Shrugs (Barbell)',           muscle:'shoulders', type:'strength' },
  { name:'Shrugs (Dumbbell)',          muscle:'shoulders', type:'strength' },

  // ── Arms ──────────────────────────────────────
  { name:'Barbell Curl',               muscle:'arms',      type:'strength' },
  { name:'Dumbbell Curl',              muscle:'arms',      type:'strength' },
  { name:'Hammer Curl',                muscle:'arms',      type:'strength' },
  { name:'Incline Dumbbell Curl',      muscle:'arms',      type:'strength' },
  { name:'Concentration Curl',         muscle:'arms',      type:'strength' },
  { name:'Preacher Curl (Barbell)',    muscle:'arms',      type:'strength' },
  { name:'Preacher Curl (Machine)',    muscle:'arms',      type:'strength' },
  { name:'Cable Curl',                 muscle:'arms',      type:'strength' },
  { name:'Cable Hammer Curl',          muscle:'arms',      type:'strength' },
  { name:'Reverse Curl',               muscle:'arms',      type:'strength' },
  { name:'Tricep Pushdown (Bar)',      muscle:'arms',      type:'strength' },
  { name:'Tricep Pushdown (Rope)',     muscle:'arms',      type:'strength' },
  { name:'Overhead Tricep Extension',  muscle:'arms',      type:'strength' },
  { name:'Skull Crushers',             muscle:'arms',      type:'strength' },
  { name:'Close-Grip Bench Press',     muscle:'arms',      type:'strength' },
  { name:'Tricep Kickback',            muscle:'arms',      type:'strength' },
  { name:'Tricep Dips (Machine)',      muscle:'arms',      type:'strength' },
  { name:'Wrist Curl',                 muscle:'arms',      type:'strength' },
  { name:'Reverse Wrist Curl',         muscle:'arms',      type:'strength' },

  // ── Core ──────────────────────────────────────
  { name:'Plank',                      muscle:'core',      type:'strength' },
  { name:'Side Plank',                 muscle:'core',      type:'strength' },
  { name:'Crunches',                   muscle:'core',      type:'strength' },
  { name:'Decline Crunches',           muscle:'core',      type:'strength' },
  { name:'Cable Crunch',               muscle:'core',      type:'strength' },
  { name:'Russian Twists',             muscle:'core',      type:'strength' },
  { name:'Hanging Leg Raises',         muscle:'core',      type:'strength' },
  { name:'Lying Leg Raises',           muscle:'core',      type:'strength' },
  { name:'Knee Raises (Captain Chair)',muscle:'core',      type:'strength' },
  { name:'Ab Wheel Rollout',           muscle:'core',      type:'strength' },
  { name:'Bicycle Crunches',           muscle:'core',      type:'strength' },
  { name:'V-Ups',                      muscle:'core',      type:'strength' },
  { name:'Pallof Press',               muscle:'core',      type:'strength' },
  { name:'Woodchop (Cable)',           muscle:'core',      type:'strength' },
  { name:'Dead Bug',                   muscle:'core',      type:'strength' },
  { name:'Landmine Rotation',          muscle:'core',      type:'strength' },

  // ── Cardio ────────────────────────────────────
  { name:'Treadmill Run',              muscle:'cardio',    type:'cardio'   },
  { name:'Treadmill Walk (Incline)',   muscle:'cardio',    type:'cardio'   },
  { name:'Stationary Bike',            muscle:'cardio',    type:'cardio'   },
  { name:'Assault Bike',               muscle:'cardio',    type:'cardio'   },
  { name:'Rowing Machine',             muscle:'cardio',    type:'cardio'   },
  { name:'Ski Erg',                    muscle:'cardio',    type:'cardio'   },
  { name:'Stair Climber',              muscle:'cardio',    type:'cardio'   },
  { name:'Elliptical',                 muscle:'cardio',    type:'cardio'   },
  { name:'Jump Rope',                  muscle:'cardio',    type:'cardio'   },
  { name:'Battle Ropes',               muscle:'cardio',    type:'cardio'   },
  { name:'Sled Push',                  muscle:'cardio',    type:'cardio'   },
  { name:'Sled Pull',                  muscle:'cardio',    type:'cardio'   },
  { name:'Outdoor Run',                muscle:'cardio',    type:'cardio'   },
  { name:'Swimming',                   muscle:'cardio',    type:'cardio'   },
  { name:'HIIT Intervals',             muscle:'cardio',    type:'cardio'   },
];

const MUSCLE_COLOR = {
  chest:'#f87171', back:'#60a5fa', legs:'#4ade80', shoulders:'#c084fc',
  arms:'#fb923c', core:'#facc15', cardio:'#22d3ee'
};

const ICON_NORMALIZE = {'💪':'PSH','🏋️':'PLL','🦵':'LEG','🔝':'UPR','⚡':'FBD','🏃':'CDO','🎯':'COR'};
function normIcon(icon) { return ICON_NORMALIZE[icon] || icon || 'WRK'; }

const TEMPLATES = [
  { name:'Push Day',   icon:'PSH', exercises:['Barbell Bench Press','Barbell Overhead Press','Incline Barbell Press','Lateral Raises','Tricep Pushdown (Bar)'] },
  { name:'Pull Day',   icon:'PLL', exercises:['Conventional Deadlift','Pull-Up','Barbell Row','Dumbbell Curl','Hammer Curl'] },
  { name:'Leg Day',    icon:'LEG', exercises:['Barbell Back Squat','Leg Press','Romanian Deadlift','Leg Curl (Lying)','Standing Calf Raise'] },
  { name:'Upper Body', icon:'UPR', exercises:['Barbell Bench Press','Barbell Overhead Press','Barbell Row','Dumbbell Curl','Tricep Pushdown (Bar)'] },
  { name:'Full Body',  icon:'FBD', exercises:['Barbell Back Squat','Barbell Bench Press','Conventional Deadlift','Barbell Overhead Press','Pull-Up'] },
  { name:'Cardio',     icon:'CDO', exercises:['Treadmill Run','Rowing Machine','Jump Rope'] },
];

// ── State ─────────────────────────────────────────────────────────────────────
let currentUser  = null;
let userProfile  = null;
let workouts     = [];
let activeView   = 'dashboard';
let pendingDeleteId = null;

let session = {
  active: false, name: '', startTime: null,
  exercises: [], timerInterval: null,
};

let muscleFilter = 'all';

// Rest timer state
let restState = {
  interval:    null,
  remaining:   0,
  total:       90,
  defaultSecs: 90,
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const $         = id  => document.getElementById(id);
const esc       = s   => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const uuid      = ()  => crypto.randomUUID();
const today     = ()  => new Date().toISOString().slice(0,10);
const fmtDate   = iso => new Date(iso+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const fmtDur    = ms  => { const m=Math.floor(ms/60000); return m<60?`${m}m`:`${Math.floor(m/60)}h ${m%60}m`; };
const fmtVol    = n   => n>=1000?`${(n/1000).toFixed(1)}k`:String(n);
const isCardio  = ex  => (EXERCISES.find(e=>e.name===ex.name)||{}).type==='cardio';

let toastTimer;
function toast(msg) {
  const el=$('toast'); el.textContent=msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2400);
}

// ── Firestore refs ────────────────────────────────────────────────────────────
const userRef       = uid     => doc(db,'users',uid);
const workoutsRef   = uid     => collection(db,'users',uid,'workouts');
const workoutDocRef = (uid,id) => doc(db,'users',uid,'workouts',id);

// ── Firestore operations ──────────────────────────────────────────────────────
async function loadProfile(uid) {
  const snap = await getDoc(userRef(uid));
  if (snap.exists()) {
    userProfile = snap.data();
    // Migrate old array-format workouts to subcollection (one-time)
    if (Array.isArray(userProfile.workouts) && userProfile.workouts.length > 0) {
      for (const w of userProfile.workouts) {
        await setDoc(workoutDocRef(uid, w.id), w);
      }
      await updateDoc(userRef(uid), { workouts: deleteField() });
      userProfile = { ...userProfile, workouts: undefined };
      toast('Data migrated to new format ✓');
    }
  } else {
    userProfile = {
      name: currentUser.displayName||'Athlete',
      email: currentUser.email,
      settings: { theme:'dark', accent:'#ff6935', weightUnit:'lbs' },
      createdAt: serverTimestamp()
    };
    await setDoc(userRef(uid), userProfile);
  }
}

async function loadWorkouts(uid) {
  try {
    const q    = query(workoutsRef(uid), orderBy('date','desc'));
    const snap = await getDocs(q);
    workouts   = snap.docs.map(d => ({ ...d.data(), id: d.id }));
  } catch {
    workouts = [];
  }
}

async function saveWorkout(workout) {
  if (!currentUser) return;
  await setDoc(workoutDocRef(currentUser.uid, workout.id), workout);
}

async function removeWorkoutFromDB(id) {
  if (!currentUser) return;
  await deleteDoc(workoutDocRef(currentUser.uid, id));
}

async function persistSettings(s) {
  if (!currentUser) return;
  userProfile.settings = s;
  await updateDoc(userRef(currentUser.uid), { settings: s });
}

// ── PRs ───────────────────────────────────────────────────────────────────────
function computePRs() {
  const prs = {};
  workouts.forEach(w => {
    w.exercises.forEach(ex => {
      if (isCardio(ex)) return;
      ex.sets.filter(s=>s.done).forEach(s => {
        if (!prs[ex.name] || s.weight > prs[ex.name].weight ||
           (s.weight === prs[ex.name].weight && s.reps > prs[ex.name].reps)) {
          prs[ex.name] = { weight: s.weight, reps: s.reps };
        }
      });
    });
  });
  return prs;
}

// ── Volume helpers ────────────────────────────────────────────────────────────
function workoutVolume(w) {
  return w.exercises
    .filter(ex => !isCardio(ex))
    .reduce((t,ex) => t + ex.sets.filter(s=>s.done).reduce((a,s) => a+(s.weight*s.reps), 0), 0);
}
function workoutCardioTime(w) {
  return w.exercises
    .filter(ex => isCardio(ex))
    .reduce((t,ex) => t + ex.sets.filter(s=>s.done).reduce((a,s) => a+(parseFloat(s.duration)||0), 0), 0);
}
function workoutSets(w) {
  return w.exercises.reduce((t,ex) => t + ex.sets.filter(s=>s.done).length, 0);
}
function weekWorkouts(weeksBack=0) {
  const start = new Date(); start.setDate(start.getDate() - start.getDay() - weeksBack*7);
  const end   = new Date(start); end.setDate(end.getDate()+7);
  return workouts.filter(w => { const d=new Date(w.date); return d>=start&&d<end; });
}

// ── Settings ──────────────────────────────────────────────────────────────────
function applySettings(s={}) {
  document.documentElement.setAttribute('data-theme', s.theme==='light'?'light':'dark');
  if (s.accent) {
    document.documentElement.style.setProperty('--accent', s.accent);
    document.documentElement.style.setProperty('--accent2', s.accent+'cc');
  }
  $('themeToggle').textContent = s.theme==='light'?'☀️ Light':'🌙 Dark';
  document.querySelectorAll('.swatch').forEach(sw => sw.classList.toggle('active', sw.dataset.color===(s.accent||'#ff6935')));
  if ($('weightUnit')) $('weightUnit').value = s.weightUnit||'lbs';
}

// ── Boot ──────────────────────────────────────────────────────────────────────
function boot() {
  $('fbLoading').classList.add('hidden');
  $('authScreen').classList.add('hidden');
  $('appShell').classList.remove('hidden');

  const name = userProfile.name||'Athlete';
  $('sidebarName').textContent  = name;
  $('sidebarEmail').textContent = currentUser.email;
  $('sidebarAvatar').textContent= name.charAt(0).toUpperCase();
  $('settingsName').value  = name;
  $('settingsEmail').value = currentUser.email;

  const h = new Date().getHours();
  $('timeOfDay').textContent = h<12?'morning':h<17?'afternoon':'evening';
  $('greetName').textContent = name.split(' ')[0];
  $('todayDate').textContent = new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

  applySettings(userProfile.settings);
  buildTemplateGrid();
  switchView('dashboard');
}

// ── Views ─────────────────────────────────────────────────────────────────────
function switchView(view) {
  activeView = view;
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const id = 'view'+view.charAt(0).toUpperCase()+view.slice(1);
  $(id)?.classList.remove('hidden');
  document.querySelector(`.nav-item[data-view="${view}"]`)?.classList.add('active');
  if (view==='dashboard')  renderDashboard();
  if (view==='history')    renderHistory();
  if (view==='analytics')  renderAnalytics();
  if (view==='settings')   renderSettings();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => switchView(item.dataset.view));
});

// ══════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════
function renderDashboard() {
  const thisWeek = weekWorkouts(0);
  const weekVol  = thisWeek.reduce((t,w) => t+workoutVolume(w), 0);
  const weekSets = thisWeek.reduce((t,w) => t+workoutSets(w), 0);
  const prCount  = Object.keys(computePRs()).length;

  $('dsWeekWorkouts').textContent = thisWeek.length;
  $('dsTotalVolume').textContent  = fmtVol(Math.round(weekVol));
  $('dsTotalSets').textContent    = weekSets;
  $('dsPRs').textContent          = prCount;

  let streak=0;
  for (let w=0;;w++) {
    if (weekWorkouts(w).length>0) streak++; else break;
    if (w>52) break;
  }
  $('sidebarStreak').textContent = streak;

  renderWeekDots();
  renderMuscleBars();
  renderRecentWorkouts();
}

function renderWeekDots() {
  const el=$('weekDots'); el.innerHTML='';
  const days=['S','M','T','W','T','F','S'];
  const todayDow=new Date().getDay();
  const datesThisWeek=Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-todayDow+i); return d.toISOString().slice(0,10);
  });
  const workedDates=new Set(workouts.map(w=>w.date));
  datesThisWeek.forEach((date,i)=>{
    const worked=workedDates.has(date), isToday=i===todayDow;
    const col=document.createElement('div'); col.className='wd-col';
    col.innerHTML=`<div class="wd-dot${worked?' active':''}${isToday&&!worked?' today':''}">${worked?'✓':''}</div><div class="wd-label">${days[i]}</div>`;
    el.appendChild(col);
  });
}

function renderMuscleBars() {
  const el=$('muscleBars'); el.innerHTML='';
  const thisWeek=weekWorkouts(0), counts={};
  thisWeek.forEach(w=>w.exercises.forEach(ex=>{ counts[ex.muscle]=(counts[ex.muscle]||0)+ex.sets.filter(s=>s.done).length; }));
  const max=Math.max(...Object.values(counts),1);
  if (!Object.keys(counts).length) { el.innerHTML='<p style="color:var(--muted);font-size:0.82rem">No workouts this week yet.</p>'; return; }
  Object.entries(counts).sort((a,b)=>b[1]-a[1]).forEach(([m,c])=>{
    const row=document.createElement('div'); row.className='mb-row';
    row.innerHTML=`<div class="mb-label">${m}</div><div class="mb-bar-bg"><div class="mb-bar" style="width:${c/max*100}%;background:${MUSCLE_COLOR[m]||'var(--accent)'}"></div></div><div class="mb-count">${c}</div>`;
    el.appendChild(row);
  });
}

function renderRecentWorkouts() {
  const el=$('recentList'); el.innerHTML='';
  const recent=[...workouts].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  $('emptyDash').classList.toggle('hidden', recent.length>0);
  recent.forEach(w=>{
    const muscles=[...new Set(w.exercises.map(e=>e.muscle))];
    const vol=workoutVolume(w); const cardioMin=workoutCardioTime(w);
    const volStr=vol>0?`${fmtVol(Math.round(vol))} lbs`:(cardioMin>0?`${Math.round(cardioMin)} min`:'');
    const card=document.createElement('div'); card.className='recent-card'; card.dataset.id=w.id;
    card.innerHTML=`
      <div class="rc-icon">${normIcon(w.icon)}</div>
      <div class="rc-body">
        <div class="rc-name">${esc(w.name)}</div>
        <div class="rc-meta">${workoutSets(w)} sets · ${fmtDur(w.duration||0)}</div>
        <div class="rc-tags">${muscles.map(m=>`<span class="rc-tag tag-${m}">${m}</span>`).join('')}</div>
      </div>
      <div class="rc-right">
        <div class="rc-vol">${volStr}</div>
        <div class="rc-date">${fmtDate(w.date)}</div>
        <button class="rc-del" data-action="delete" data-id="${w.id}" title="Delete">✕</button>
      </div>`;
    card.addEventListener('click', e=>{ if (!e.target.closest('[data-action]')) openDetailModal(w.id); });
    el.appendChild(card);
  });
}

$('quickStartBtn').addEventListener('click', ()=>switchView('workout'));

// ══════════════════════════════════════════
// LOG WORKOUT
// ══════════════════════════════════════════
function buildTemplateGrid() {
  const el=$('templateGrid'); el.innerHTML='';
  TEMPLATES.forEach(t=>{
    const card=document.createElement('div'); card.className='template-card';
    card.innerHTML=`<div class="tc-icon">${t.icon}</div><div class="tc-name">${t.name}</div><div class="tc-exs">${t.exercises.slice(0,3).join(', ')}…</div>`;
    card.addEventListener('click', ()=>startWorkoutFromTemplate(t));
    el.appendChild(card);
  });
}

function startWorkoutFromTemplate(template) {
  $('workoutNameInput').value = template.name;
  startWorkout();
  template.exercises.forEach(name=>{
    const ex=EXERCISES.find(e=>e.name===name);
    if (ex) addExerciseToSession(ex);
  });
}

function startWorkout() {
  const name=($('workoutNameInput').value.trim())||'Workout';
  session={ active:true, name, startTime:Date.now(), exercises:[], timerInterval:null };
  $('workoutViewTitle').textContent=name;
  $('preWorkoutState').classList.add('hidden');
  $('activeWorkoutState').classList.remove('hidden');
  $('startFinishBtn').style.background='linear-gradient(135deg,#22c55e,#16a34a)';
  $('startFinishBtn').textContent='Finish Workout';
  $('cancelWorkoutBtn').classList.remove('hidden');
  renderActiveExercises();
  session.timerInterval=setInterval(()=>{
    $('workoutTimer').textContent=fmtDur(Date.now()-session.startTime)+' elapsed';
  },1000);
  toast('Workout started');
}

function cancelWorkout() {
  if (!confirm('Cancel this workout? All progress will be lost.')) return;
  clearInterval(session.timerInterval);
  resetWorkoutView();
}

async function finishWorkout() {
  const doneSets=session.exercises.reduce((t,ex)=>t+ex.sets.filter(s=>s.done).length,0);
  if (doneSets===0) { toast('Complete at least one set before finishing.'); return; }
  clearInterval(session.timerInterval);

  const duration=Date.now()-session.startTime;
  const muscles=[...new Set(session.exercises.map(e=>e.muscle))];
  const icon=muscles.length===1?{chest:'PSH',back:'PLL',legs:'LEG',shoulders:'UPR',arms:'ARM',core:'COR',cardio:'CDO'}[muscles[0]]:'FBD';

  const workout={
    id: uuid(), name: session.name, date: today(),
    startTime: new Date(session.startTime).toISOString(),
    duration, icon,
    exercises: session.exercises.map(ex=>({
      name:ex.name, muscle:ex.muscle, type:ex.type||'strength',
      sets: isCardio(ex)
        ? ex.sets.filter(s=>s.done).map(s=>({duration:parseFloat(s.duration)||0, distance:parseFloat(s.distance)||0, done:true}))
        : ex.sets.filter(s=>s.done).map(s=>({weight:parseFloat(s.weight)||0, reps:parseInt(s.reps)||0, done:true}))
    })).filter(ex=>ex.sets.length>0),
  };

  workouts.unshift(workout);
  await saveWorkout(workout);
  toast('Workout saved');
  resetWorkoutView();
  switchView('dashboard');
}

function resetWorkoutView() {
  dismissRestTimer();
  session={ active:false, name:'', startTime:null, exercises:[], timerInterval:null };
  $('workoutViewTitle').textContent='Log Workout';
  $('workoutTimer').textContent='Ready to start';
  $('workoutNameInput').value='';
  $('preWorkoutState').classList.remove('hidden');
  $('activeWorkoutState').classList.add('hidden');
  $('startFinishBtn').textContent='Start Workout';
  $('startFinishBtn').style.background='';
  $('cancelWorkoutBtn').classList.add('hidden');
  $('activeExercises').innerHTML='';
}

$('startFinishBtn').addEventListener('click', ()=>{ if (!session.active) startWorkout(); else finishWorkout(); });
$('cancelWorkoutBtn').addEventListener('click', cancelWorkout);

// ── Exercise blocks ───────────────────────────────────────────────────────────
function addExerciseToSession(ex) {
  const prs=computePRs();
  const cardio=ex.type==='cardio';
  session.exercises.push({
    id:uuid(), name:ex.name, muscle:ex.muscle, type:ex.type,
    sets:[cardio
      ? { duration:'', distance:'', done:false }
      : { weight:prs[ex.name]?.weight||'', reps:prs[ex.name]?.reps||'', done:false }
    ]
  });
  renderActiveExercises();
}

function renderActiveExercises() {
  const el=$('activeExercises'); el.innerHTML='';
  const prs=computePRs();
  session.exercises.forEach((ex,ei)=>{
    const cardio=ex.type==='cardio';
    const block=document.createElement('div'); block.className='exercise-block';

    let prevBest='No previous data';
    if (!cardio && prs[ex.name]) prevBest=`Previous best: ${prs[ex.name].weight} lbs × ${prs[ex.name].reps} reps`;

    const headerRow=cardio
      ? `<span>Set</span><span>Duration (min)</span><span>Distance (mi)</span><span>✓</span>`
      : `<span>Set</span><span>Weight (lbs)</span><span>Reps</span><span>✓</span>`;

    const setsHTML=ex.sets.map((s,si)=>{
      const inputs=cardio
        ? `<input class="set-input" type="number" min="0" step="0.5" placeholder="0" value="${s.duration||''}" data-field="duration" data-ei="${ei}" data-si="${si}" />
           <input class="set-input" type="number" min="0" step="0.1" placeholder="0" value="${s.distance||''}" data-field="distance" data-ei="${ei}" data-si="${si}" />`
        : `<input class="set-input" type="number" min="0" placeholder="0" value="${s.weight||''}" data-field="weight" data-ei="${ei}" data-si="${si}" />
           <input class="set-input" type="number" min="0" placeholder="0" value="${s.reps||''}"   data-field="reps"   data-ei="${ei}" data-si="${si}" />`;
      return `<div class="set-row">
        <div class="set-num">${si+1}</div>
        ${inputs}
        <button class="set-check${s.done?' done':''}" data-action="check" data-ei="${ei}" data-si="${si}">${s.done?'✓':''}</button>
      </div>`;
    }).join('');

    block.innerHTML=`
      <div class="eb-header">
        <div>
          <div class="eb-name">${esc(ex.name)}</div>
          <div class="eb-muscle">${ex.muscle}${cardio?' · cardio':''}</div>
        </div>
        <button class="eb-remove" data-action="remove-ex" data-ei="${ei}">✕</button>
      </div>
      <div class="set-table">
        <div class="set-header-row">${headerRow}</div>
        ${setsHTML}
      </div>
      ${!cardio?`<div class="prev-best">${prevBest}</div>`:''}
      <button class="btn-add-set" data-action="add-set" data-ei="${ei}">+ Add Set</button>`;
    el.appendChild(block);
  });
}

$('activeExercises').addEventListener('input', e=>{
  const inp=e.target.closest('.set-input'); if (!inp) return;
  const {ei,si,field}=inp.dataset;
  session.exercises[ei].sets[si][field]=inp.value;
});

$('activeExercises').addEventListener('click', e=>{
  const btn=e.target.closest('[data-action]'); if (!btn) return;
  const {action,ei,si}=btn.dataset;
  if (action==='check') {
    const s=session.exercises[ei].sets[si]; s.done=!s.done;
    btn.classList.toggle('done',s.done); btn.textContent=s.done?'✓':'';
    if (s.done) {
      const exName = session.exercises[ei].name;
      const setNum = parseInt(si)+1;
      startRestTimer(exName, setNum);
    }
  }
  if (action==='add-set') {
    const last=session.exercises[ei].sets.at(-1)||{};
    const cardio=session.exercises[ei].type==='cardio';
    session.exercises[ei].sets.push(cardio
      ? {duration:last.duration||'', distance:last.distance||'', done:false}
      : {weight:last.weight||'', reps:last.reps||'', done:false});
    renderActiveExercises();
  }
  if (action==='remove-ex') { session.exercises.splice(parseInt(ei),1); renderActiveExercises(); }
});

$('addExerciseBtn').addEventListener('click', ()=>openExerciseModal());

// ══════════════════════════════════════════
// EXERCISE MODAL
// ══════════════════════════════════════════
function openExerciseModal() {
  muscleFilter='all'; renderExerciseModal();
  $('exerciseModalOverlay').classList.remove('hidden');
  $('exerciseSearch').focus();
}

function renderExerciseModal() {
  const mfEl=$('muscleFilter'); mfEl.innerHTML='';
  ['all','chest','back','legs','shoulders','arms','core','cardio'].forEach(m=>{
    const btn=document.createElement('button'); btn.className='mf-btn'+(muscleFilter===m?' active':'');
    btn.textContent=m==='all'?'All':m; btn.dataset.muscle=m;
    btn.addEventListener('click',()=>{ muscleFilter=m; renderExerciseModal(); });
    mfEl.appendChild(btn);
  });
  const q=$('exerciseSearch').value.toLowerCase();
  const grid=$('exerciseGrid'); grid.innerHTML='';
  EXERCISES.filter(ex=>(muscleFilter==='all'||ex.muscle===muscleFilter)&&(!q||ex.name.toLowerCase().includes(q)))
    .forEach(ex=>{
      const card=document.createElement('div'); card.className='ex-card';
      card.innerHTML=`<div class="ex-name">${esc(ex.name)}</div><div class="ex-muscle">${ex.muscle}${ex.type==='cardio'?' · cardio':''}</div>`;
      card.addEventListener('click',()=>{
        addExerciseToSession(ex);
        $('exerciseModalOverlay').classList.add('hidden');
        toast(`${ex.name} added`);
      });
      grid.appendChild(card);
    });
}

$('exerciseSearch').addEventListener('input', renderExerciseModal);
$('exerciseModalClose').addEventListener('click',()=>$('exerciseModalOverlay').classList.add('hidden'));
$('exerciseModalOverlay').addEventListener('click',e=>{ if(e.target===$('exerciseModalOverlay')) $('exerciseModalOverlay').classList.add('hidden'); });

// ══════════════════════════════════════════
// HISTORY
// ══════════════════════════════════════════
function renderHistory() {
  const el=$('historyList'); el.innerHTML='';
  $('historyCount').textContent=`${workouts.length} workout${workouts.length!==1?'s':''} logged`;
  const sorted=[...workouts].sort((a,b)=>b.date.localeCompare(a.date));
  $('emptyHistory').classList.toggle('hidden', sorted.length>0);
  sorted.forEach(w=>{
    const d=new Date(w.date+'T12:00:00');
    const muscles=[...new Set(w.exercises.map(e=>e.muscle))];
    const vol=workoutVolume(w); const cardioMin=workoutCardioTime(w);
    const volStr=vol>0?`${fmtVol(Math.round(vol))} lbs`:(cardioMin>0?`${Math.round(cardioMin)} min`:'—');
    const card=document.createElement('div'); card.className='history-card';
    card.innerHTML=`
      <div class="hc-date-block">
        <div class="hc-day">${d.getDate()}</div>
        <div class="hc-month">${d.toLocaleString('en-US',{month:'short'})}</div>
      </div>
      <div class="hc-body">
        <div class="hc-name">${esc(w.name)}</div>
        <div class="hc-meta">${w.exercises.length} exercises · ${workoutSets(w)} sets · ${fmtDur(w.duration||0)}</div>
        <div class="hc-tags">${muscles.map(m=>`<span class="rc-tag tag-${m}">${m}</span>`).join('')}</div>
      </div>
      <div class="hc-right">
        <div class="hc-vol">${volStr}</div>
        <div class="hc-sets">${workoutSets(w)} sets</div>
        <button class="rc-del" data-action="delete" data-id="${w.id}" style="margin-top:6px">🗑</button>
      </div>`;
    card.addEventListener('click',e=>{ if (!e.target.closest('[data-action]')) openDetailModal(w.id); });
    el.appendChild(card);
  });
}

// ══════════════════════════════════════════
// ANALYTICS
// ══════════════════════════════════════════
function renderAnalytics() {
  renderVolumeChart();
  renderFreqHeatmap();
  renderSplitChart();
  renderPRList();
  initExHistorySearch();
}

function renderVolumeChart() {
  const el=$('volumeChart'); el.innerHTML='';
  const weeks=Array.from({length:8},(_,i)=>{
    const wkWorkouts=weekWorkouts(7-i);
    const vol=Math.round(wkWorkouts.reduce((t,w)=>t+workoutVolume(w),0));
    return { vol, label:`W${8-i}` };
  });
  const max=Math.max(...weeks.map(w=>w.vol),1);
  weeks.forEach(w=>{
    const col=document.createElement('div'); col.className='vc-col';
    col.innerHTML=`<div class="vc-bar-outer"><div class="vc-bar" style="height:${w.vol/max*100}%"></div></div><div class="vc-val">${w.vol>0?fmtVol(w.vol):''}</div><div class="vc-lbl">${w.label}</div>`;
    el.appendChild(col);
  });
}

function renderFreqHeatmap() {
  const el=$('freqHeatmap'); el.innerHTML='';
  const worked=new Set(workouts.map(w=>w.date));
  const weeks=16, now=new Date();
  const start=new Date(now); start.setDate(start.getDate()-weeks*7+1-start.getDay());
  const cols=[]; const cur=new Date(start); let month=-1; const monthLabels=[];
  while(cur<=now){
    const col=[];
    for(let d=0;d<7;d++){
      const key=cur.toISOString().slice(0,10);
      col.push({key, heat:worked.has(key)?4:0, future:cur>now});
      if(cur.getDate()===1&&cur.getMonth()!==month){ month=cur.getMonth(); monthLabels.push({col:cols.length, label:cur.toLocaleString('en-US',{month:'short'})}); }
      cur.setDate(cur.getDate()+1);
    }
    cols.push(col);
  }
  const mRow=document.createElement('div'); mRow.className='heatmap-months';
  monthLabels.forEach((m,i)=>{
    const span=document.createElement('span'); span.textContent=m.label;
    span.style.minWidth=((monthLabels[i+1]?.col??cols.length)-m.col)*15+'px';
    mRow.appendChild(span);
  });
  const grid=document.createElement('div'); grid.className='heatmap-grid';
  cols.forEach(col=>{
    const colEl=document.createElement('div'); colEl.className='heatmap-col';
    col.forEach(({key,heat,future})=>{
      const cell=document.createElement('div'); cell.className='heatmap-cell'+(heat?` heat-${heat}`:'');
      cell.title=key; if(future)cell.style.opacity='0'; colEl.appendChild(cell);
    });
    grid.appendChild(colEl);
  });
  el.appendChild(mRow); el.appendChild(grid);
}

function renderSplitChart() {
  const el=$('splitChart'); el.innerHTML='';
  const counts={};
  workouts.forEach(w=>w.exercises.forEach(ex=>{ counts[ex.muscle]=(counts[ex.muscle]||0)+ex.sets.filter(s=>s.done).length; }));
  const total=Object.values(counts).reduce((a,b)=>a+b,0)||1;
  if (!Object.keys(counts).length) { el.innerHTML='<p style="color:var(--muted);font-size:0.82rem">No data yet.</p>'; return; }
  Object.entries(counts).sort((a,b)=>b[1]-a[1]).forEach(([m,c])=>{
    const pct=Math.round(c/total*100);
    const row=document.createElement('div'); row.className='sc-row';
    row.innerHTML=`<div class="sc-label">${m}</div><div class="sc-bar-bg"><div class="sc-bar" style="width:${pct}%;background:${MUSCLE_COLOR[m]||'var(--accent)'}"></div></div><div class="sc-pct">${pct}%</div>`;
    el.appendChild(row);
  });
}

function renderPRList() {
  const el=$('prList'); el.innerHTML='';
  const prs=computePRs();
  const sorted=Object.entries(prs).sort((a,b)=>b[1].weight-a[1].weight).slice(0,8);
  if (!sorted.length) { el.innerHTML='<p style="color:var(--muted);font-size:0.82rem">Complete workouts to see PRs.</p>'; return; }
  sorted.forEach(([name,pr],i)=>{
    const div=document.createElement('div'); div.className='pr-item clickable'; div.dataset.exercise=name;
    div.innerHTML=`<div class="pr-medal">${String(i+1).padStart(2,'0')}</div><div class="pr-name">${esc(name)}</div><div class="pr-val">${pr.weight} lbs × ${pr.reps}</div><div class="pr-arrow">›</div>`;
    div.addEventListener('click', ()=>openProgressionModal(name));
    el.appendChild(div);
  });
}

// ══════════════════════════════════════════
// EXERCISE HISTORY SEARCH (Analytics)
// ══════════════════════════════════════════
function initExHistorySearch() {
  const input   = $('exHistorySearch');
  const suggest = $('exHistorySuggestions');
  const chart   = $('exHistoryChart');

  // Build the set of exercises the user has actually performed
  function getTrackedExercises() {
    const names = new Set();
    workouts.forEach(w => w.exercises.forEach(ex => names.add(ex.name)));
    return [...names].sort();
  }

  function showSuggestions(q) {
    const tracked = getTrackedExercises();
    const matches = tracked.filter(n => n.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
    if (!q || !matches.length) { suggest.classList.add('hidden'); return; }
    suggest.innerHTML = matches.map(n =>
      `<div class="exhs-item" data-name="${esc(n)}">${esc(n)}</div>`).join('');
    suggest.classList.remove('hidden');
  }

  function selectExercise(name) {
    input.value = name;
    suggest.classList.add('hidden');
    renderExHistoryChart(name);
  }

  input.addEventListener('input', () => showSuggestions(input.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = suggest.querySelector('.exhs-item');
      if (first) selectExercise(first.dataset.name);
    }
    if (e.key === 'Escape') suggest.classList.add('hidden');
  });
  suggest.addEventListener('click', e => {
    const item = e.target.closest('.exhs-item');
    if (item) selectExercise(item.dataset.name);
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.ex-history-search-wrap')) suggest.classList.add('hidden');
  });

  // Auto-load the user's top PR exercise on first open
  chart.innerHTML = `<p class="exhs-empty">Search above to explore any exercise's history.</p>`;
}

function renderExHistoryChart(exName) {
  const chart = $('exHistoryChart');

  const sessions = workouts
    .filter(w => w.exercises.some(e => e.name === exName))
    .sort((a,b) => a.date.localeCompare(b.date));

  if (!sessions.length) {
    chart.innerHTML = `<p class="exhs-empty">No history found for "${esc(exName)}".</p>`;
    return;
  }

  const points = sessions.map(w => {
    const ex = w.exercises.find(e => e.name === exName);
    const done = ex.sets.filter(s => s.done);
    const maxW = Math.max(...done.map(s => s.weight), 0);
    const maxR = done.filter(s => s.weight === maxW).reduce((m,s) => Math.max(m,s.reps), 0);
    const vol  = done.reduce((t,s) => t+(s.weight*s.reps), 0);
    return { date:w.date, weight:maxW, reps:maxR, vol:Math.round(vol), sets:done.length };
  });

  const pr    = computePRs()[exName];
  const maxW  = Math.max(...points.map(p=>p.weight), 1);
  const W=680, H=160, PAD=40, chartW=W-PAD*2, chartH=H-PAD;

  const pts = points.map((p,i) => ({
    x: PAD + (points.length>1 ? i/(points.length-1)*chartW : chartW/2),
    y: PAD + (1 - p.weight/maxW) * (chartH-10),
    ...p
  }));

  const polyline = pts.map(p=>`${p.x},${p.y}`).join(' ');
  const area     = `${pts[0].x},${H} ${polyline} ${pts.at(-1).x},${H}`;
  const dots     = pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2.5"><title>${fmtDate(p.date)}: ${p.weight} lbs × ${p.reps}</title></circle>`).join('');
  const yLabels  = [0,0.5,1].map(f=>{
    const val=Math.round(maxW*f), y=PAD+(1-f)*(chartH-10);
    return `<text x="${PAD-8}" y="${y+4}" text-anchor="end" font-size="10" fill="var(--muted)">${val}</text>
            <line x1="${PAD}" y1="${y}" x2="${W-PAD}" y2="${y}" stroke="var(--border)" stroke-width="0.5"/>`;
  }).join('');
  const xLabels  = [pts[0], pts[Math.floor(pts.length/2)], pts.at(-1)]
    .filter((p,i,a)=>a.indexOf(p)===i)
    .map(p=>`<text x="${p.x}" y="${H+14}" text-anchor="middle" font-size="10" fill="var(--muted)">${new Date(p.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</text>`)
    .join('');

  const svg = `<svg viewBox="0 0 ${W} ${H+20}" xmlns="http://www.w3.org/2000/svg" class="prog-svg">
    <defs><linearGradient id="ehg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01"/>
    </linearGradient></defs>
    ${yLabels}
    <polygon points="${area}" fill="url(#ehg)"/>
    <polyline points="${polyline}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${xLabels}
  </svg>`;

  const tableRows = points.slice(-8).reverse().map((p,i) => `
    <tr${i===0?' class="exhs-latest"':''}>
      <td>${fmtDate(p.date)}</td>
      <td><strong>${p.weight} lbs</strong></td>
      <td>${p.reps} reps</td>
      <td>${p.sets} sets</td>
      <td>${fmtVol(p.vol)} lbs</td>
    </tr>`).join('');

  chart.innerHTML = `
    <div class="exhs-meta">
      <span class="exhs-pr">${pr ? `PR: ${pr.weight} lbs × ${pr.reps} reps` : ''}</span>
      <span class="exhs-count">${points.length} session${points.length!==1?'s':''}</span>
    </div>
    <div class="prog-chart-wrap">${svg}</div>
    <div class="prog-table-wrap" style="margin-top:10px">
      <table class="prog-table">
        <thead><tr><th>Date</th><th>Max Weight</th><th>Max Reps</th><th>Sets</th><th>Volume</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>`;
}

// ══════════════════════════════════════════
// REST TIMER
// ══════════════════════════════════════════
const CIRCUMFERENCE = 2 * Math.PI * 34; // r=34 matches SVG

function startRestTimer(exName, setNum) {
  clearInterval(restState.interval);
  restState.remaining = restState.defaultSecs;
  restState.total     = restState.defaultSecs;

  $('rtSetLabel').textContent = `${exName} · Set ${setNum}`;
  updateRestTimerDisplay();
  $('restTimer').classList.remove('hidden');
  $('restTimer').classList.add('rt-pulse');
  setTimeout(() => $('restTimer').classList.remove('rt-pulse'), 400);

  // Highlight the active default button
  document.querySelectorAll('.rt-default-opt').forEach(b =>
    b.classList.toggle('active', parseInt(b.dataset.sec) === restState.defaultSecs));

  restState.interval = setInterval(() => {
    restState.remaining--;
    updateRestTimerDisplay();
    if (restState.remaining <= 0) {
      clearInterval(restState.interval);
      finishRestTimer();
    }
  }, 1000);
}

function updateRestTimerDisplay() {
  const s   = Math.max(restState.remaining, 0);
  const min = Math.floor(s/60);
  const sec = s % 60;
  $('rtCountdown').textContent = min > 0 ? `${min}:${String(sec).padStart(2,'0')}` : String(s);

  const pct    = s / restState.total;
  const offset = CIRCUMFERENCE * (1 - pct);
  const fg     = $('rtRingFg');
  fg.style.strokeDasharray  = CIRCUMFERENCE;
  fg.style.strokeDashoffset = offset;
  fg.style.stroke = s <= 10 ? 'var(--red)' : 'var(--accent)';
  $('rtCountdown').style.color = s <= 10 ? 'var(--red)' : 'var(--text)';
}

function finishRestTimer() {
  $('restTimer').classList.add('rt-done');
  $('rtCountdown').textContent = 'Go!';
  $('rtRingFg').style.stroke = 'var(--green)';
  $('rtCountdown').style.color = 'var(--green)';
  setTimeout(() => dismissRestTimer(), 1800);
}

function dismissRestTimer() {
  clearInterval(restState.interval);
  $('restTimer').classList.add('hidden');
  $('restTimer').classList.remove('rt-done');
}

$('rtSkip').addEventListener('click', dismissRestTimer);
$('rtClose').addEventListener('click', dismissRestTimer);

$('rtMinus').addEventListener('click', () => {
  restState.remaining = Math.max(5, restState.remaining - 15);
  restState.total     = Math.max(restState.total, restState.remaining);
  updateRestTimerDisplay();
});

$('rtPlus').addEventListener('click', () => {
  restState.remaining += 15;
  restState.total = Math.max(restState.total, restState.remaining);
  updateRestTimerDisplay();
});

document.querySelectorAll('.rt-default-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    const secs = parseInt(btn.dataset.sec);
    restState.defaultSecs = secs;
    clearInterval(restState.interval);
    restState.remaining = secs;
    restState.total     = secs;
    updateRestTimerDisplay();
    document.querySelectorAll('.rt-default-opt').forEach(b => b.classList.toggle('active', b===btn));
    // Restart countdown
    restState.interval = setInterval(() => {
      restState.remaining--;
      updateRestTimerDisplay();
      if (restState.remaining <= 0) { clearInterval(restState.interval); finishRestTimer(); }
    }, 1000);
  });
});

// ══════════════════════════════════════════
// PROGRESSION MODAL (per-exercise charts)
// ══════════════════════════════════════════
function openProgressionModal(exName) {
  $('progressionTitle').textContent = exName + ' — Progress';

  // Collect all sessions containing this exercise, sorted oldest → newest
  const sessions = workouts
    .filter(w => w.exercises.some(e => e.name===exName))
    .sort((a,b) => a.date.localeCompare(b.date));

  if (!sessions.length) {
    $('progressionContent').innerHTML='<p style="color:var(--muted)">No data yet.</p>';
    $('progressionModalOverlay').classList.remove('hidden');
    return;
  }

  const points = sessions.map(w=>{
    const ex=w.exercises.find(e=>e.name===exName);
    const doneSets=ex.sets.filter(s=>s.done);
    const maxWeight=Math.max(...doneSets.map(s=>s.weight), 0);
    const maxReps=doneSets.filter(s=>s.weight===maxWeight).reduce((m,s)=>Math.max(m,s.reps),0);
    const vol=doneSets.reduce((t,s)=>t+(s.weight*s.reps),0);
    return { date:w.date, weight:maxWeight, reps:maxReps, vol:Math.round(vol), sets:doneSets.length };
  });

  const maxW=Math.max(...points.map(p=>p.weight),1);
  const pr=computePRs()[exName];

  // SVG line chart
  const W=540, H=160, PAD=36, chartW=W-PAD*2, chartH=H-PAD;
  const pts=points.map((p,i)=>{
    const x=PAD + (points.length>1 ? i/(points.length-1)*chartW : chartW/2);
    const y=PAD + (1-p.weight/maxW)*(chartH-10);
    return {x,y,...p};
  });
  const polyline=pts.map(p=>`${p.x},${p.y}`).join(' ');
  const area=`${pts[0].x},${H} ${polyline} ${pts.at(-1).x},${H}`;

  const dots=pts.map(p=>`
    <circle class="prog-dot" cx="${p.x}" cy="${p.y}" r="5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2">
      <title>${fmtDate(p.date)}: ${p.weight} lbs × ${p.reps}</title>
    </circle>`).join('');

  // Y-axis labels
  const yLabels=[0,0.25,0.5,0.75,1].map(f=>{
    const val=Math.round(maxW*f);
    const y=PAD+(1-f)*(chartH-10);
    return `<text x="${PAD-6}" y="${y+4}" text-anchor="end" font-size="9" fill="var(--muted)">${val}</text>
            <line x1="${PAD}" y1="${y}" x2="${W-PAD}" y2="${y}" stroke="var(--border)" stroke-width="0.5"/>`;
  }).join('');

  // X-axis date labels (show first, middle, last)
  const xLabels=[pts[0], pts[Math.floor(pts.length/2)], pts.at(-1)]
    .filter((p,i,a)=>a.indexOf(p)===i)
    .map(p=>`<text x="${p.x}" y="${H+12}" text-anchor="middle" font-size="9" fill="var(--muted)">${new Date(p.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</text>`)
    .join('');

  const svg=`<svg viewBox="0 0 ${W} ${H+20}" xmlns="http://www.w3.org/2000/svg" class="prog-svg">
    <defs>
      <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
      </linearGradient>
    </defs>
    ${yLabels}
    <polygon points="${area}" fill="url(#pg)"/>
    <polyline points="${polyline}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    ${xLabels}
  </svg>`;

  // Table of recent sessions (last 8)
  const tableRows=points.slice(-8).reverse().map(p=>`
    <tr>
      <td>${fmtDate(p.date)}</td>
      <td><strong>${p.weight} lbs</strong></td>
      <td>${p.reps} reps</td>
      <td>${p.sets} sets</td>
      <td>${fmtVol(p.vol)} lbs</td>
    </tr>`).join('');

  $('progressionContent').innerHTML=`
    <div class="prog-pr-badge">Current PR: ${pr.weight} lbs × ${pr.reps} reps</div>
    <div class="prog-chart-wrap">${svg}</div>
    <div class="prog-sessions-label">${points.length} session${points.length!==1?'s':''} tracked</div>
    <div class="prog-table-wrap">
      <table class="prog-table">
        <thead><tr><th>Date</th><th>Max Weight</th><th>Max Reps</th><th>Sets</th><th>Volume</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>`;

  $('progressionModalOverlay').classList.remove('hidden');
}

$('progressionModalClose').addEventListener('click',()=>$('progressionModalOverlay').classList.add('hidden'));
$('progressionModalOverlay').addEventListener('click',e=>{ if(e.target===$('progressionModalOverlay')) $('progressionModalOverlay').classList.add('hidden'); });

// ══════════════════════════════════════════
// WORKOUT DETAIL MODAL
// ══════════════════════════════════════════
function openDetailModal(id) {
  const w=workouts.find(x=>x.id===id); if (!w) return;
  $('detailModalTitle').textContent=w.name;
  const vol=Math.round(workoutVolume(w)), sets=workoutSets(w), prs=computePRs();
  const cardioMin=Math.round(workoutCardioTime(w));

  const exHTML=w.exercises.map(ex=>{
    const cardio=isCardio(ex);
    const isBestEx=!cardio&&prs[ex.name]?.weight===Math.max(...ex.sets.map(s=>s.weight));
    const rows=cardio
      ? ex.sets.map((s,i)=>`<div class="detail-set-row"><span>${i+1}</span><span>${s.duration} min</span><span>${s.distance} mi</span><span>—</span></div>`).join('')
      : ex.sets.map((s,i)=>`<div class="detail-set-row"><span>${i+1}</span><span>${s.weight} lbs</span><span>${s.reps} reps</span><span>${s.weight*s.reps}</span></div>`).join('');
    const hdr=cardio
      ? `<div class="detail-set-row"><span>Set</span><span>Duration</span><span>Distance</span><span></span></div>`
      : `<div class="detail-set-row"><span>Set</span><span>Weight</span><span>Reps</span><span>Volume</span></div>`;
    return `<div class="detail-ex">
      <div class="detail-ex-name">${esc(ex.name)}${isBestEx?'<span class="pr-badge"> PR</span>':''}</div>
      ${hdr}${rows}
    </div>`;
  }).join('');

  const volDisplay=vol>0?`${fmtVol(vol)}`:(cardioMin>0?`${cardioMin} min`:'0');
  const volLabel=vol>0?'Total Volume (lbs)':(cardioMin>0?'Cardio Time (min)':'Volume');

  $('detailModalContent').innerHTML=`
    <p style="color:var(--muted);font-size:0.78rem;margin-bottom:14px">${fmtDate(w.date)} · ${fmtDur(w.duration||0)}</p>
    <div class="detail-summary">
      <div class="ds-item"><div class="ds-item-val">${volDisplay}</div><div class="ds-item-lbl">${volLabel}</div></div>
      <div class="ds-item"><div class="ds-item-val">${sets}</div><div class="ds-item-lbl">Total Sets</div></div>
      <div class="ds-item"><div class="ds-item-val">${w.exercises.length}</div><div class="ds-item-lbl">Exercises</div></div>
    </div>${exHTML}`;
  $('detailModalOverlay').classList.remove('hidden');
}

$('detailModalClose').addEventListener('click',()=>$('detailModalOverlay').classList.add('hidden'));
$('detailModalOverlay').addEventListener('click',e=>{ if(e.target===$('detailModalOverlay')) $('detailModalOverlay').classList.add('hidden'); });

// ══════════════════════════════════════════
// DELETE WORKOUT
// ══════════════════════════════════════════
document.addEventListener('click', e=>{
  const btn=e.target.closest('[data-action="delete"]'); if (!btn) return;
  e.stopPropagation();
  pendingDeleteId=btn.dataset.id;
  const w=workouts.find(x=>x.id===pendingDeleteId);
  $('confirmTitle').textContent='Delete Workout?';
  $('confirmMessage').textContent=w?`"${w.name}" on ${fmtDate(w.date)} will be permanently deleted.`:'';
  $('confirmOverlay').classList.remove('hidden');
});

$('confirmClose').addEventListener('click',()=>$('confirmOverlay').classList.add('hidden'));
$('confirmCancel').addEventListener('click',()=>$('confirmOverlay').classList.add('hidden'));
$('confirmOverlay').addEventListener('click',e=>{ if(e.target===$('confirmOverlay')) $('confirmOverlay').classList.add('hidden'); });
$('confirmOk').addEventListener('click', async ()=>{
  const id=pendingDeleteId;
  workouts=workouts.filter(w=>w.id!==id);
  pendingDeleteId=null;
  $('confirmOverlay').classList.add('hidden');
  await removeWorkoutFromDB(id);
  if (activeView==='dashboard') renderDashboard();
  if (activeView==='history')   renderHistory();
  toast('Workout deleted.');
});

// ══════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════
function renderSettings() {
  $('settingsName').value=userProfile.name||'';
  $('settingsEmail').value=currentUser.email;
  applySettings(userProfile.settings||{});
}

$('saveProfile').addEventListener('click', async ()=>{
  const name=$('settingsName').value.trim();
  if (!name) { toast('Name cannot be empty.'); return; }
  const unit=$('weightUnit').value;
  userProfile.name=name;
  userProfile.settings={...(userProfile.settings||{}),weightUnit:unit};
  await updateDoc(userRef(currentUser.uid),{name, settings:userProfile.settings});
  await updateProfile(currentUser,{displayName:name});
  $('sidebarName').textContent=name;
  $('sidebarAvatar').textContent=name.charAt(0).toUpperCase();
  $('greetName').textContent=name.split(' ')[0];
  toast('Profile saved ✓');
});

$('themeToggle').addEventListener('click', async ()=>{
  const s={...(userProfile.settings||{}), theme:userProfile.settings?.theme==='dark'?'light':'dark'};
  applySettings(s); await persistSettings(s);
});

$('colorSwatches').addEventListener('click', async e=>{
  const sw=e.target.closest('.swatch'); if (!sw) return;
  const s={...(userProfile.settings||{}), accent:sw.dataset.color};
  applySettings(s); await persistSettings(s);
});

$('exportBtn').addEventListener('click',()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({user:userProfile.name,workouts,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}));
  a.download='fitlog-export.json'; a.click(); toast('Exported');
});

$('clearDataBtn').addEventListener('click', async ()=>{
  if (!confirm('Delete ALL workout history? This cannot be undone.')) return;
  await Promise.all(workouts.map(w=>removeWorkoutFromDB(w.id)));
  workouts=[];
  renderDashboard(); toast('All data cleared.');
});

// ══════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════
function setAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));
  $('loginForm').classList.toggle('hidden',tab!=='login');
  $('signupForm').classList.toggle('hidden',tab!=='signup');
}
document.querySelectorAll('.auth-tab').forEach(t=>t.addEventListener('click',()=>setAuthTab(t.dataset.tab)));
document.querySelectorAll('[data-switch]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); setAuthTab(a.dataset.switch); }));
document.querySelectorAll('.pw-toggle').forEach(btn=>{
  btn.addEventListener('click',()=>{ const i=$(btn.dataset.target); i.type=i.type==='password'?'text':'password'; });
});

function showAuthErr(id,msg) { const el=$(id); el.textContent=msg; el.classList.remove('hidden'); setTimeout(()=>el.classList.add('hidden'),4000); }

$('loginForm').addEventListener('submit', async e=>{
  e.preventDefault();
  try { await signInWithEmailAndPassword(auth,$('loginEmail').value.trim().toLowerCase(),$('loginPassword').value); }
  catch(err) { showAuthErr('loginError', err.code==='auth/invalid-credential'?'Incorrect email or password.':err.message); }
});

$('signupForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const name=$('signupName').value.trim(), email=$('signupEmail').value.trim().toLowerCase(), pw=$('signupPassword').value;
  if (pw.length<6) { showAuthErr('signupError','Password must be at least 6 characters.'); return; }
  try {
    const cred=await createUserWithEmailAndPassword(auth,email,pw);
    await updateProfile(cred.user,{displayName:name});
  } catch(err) { showAuthErr('signupError', err.code==='auth/email-already-in-use'?'Account already exists with that email.':err.message); }
});

$('demoBtn').addEventListener('click', async ()=>{
  try { await signInWithEmailAndPassword(auth,'demo@fitlog.app','fitlog-demo-2024'); }
  catch { try { const c=await createUserWithEmailAndPassword(auth,'demo@fitlog.app','fitlog-demo-2024'); await updateProfile(c.user,{displayName:'Demo User'}); } catch(e2){ toast('Demo unavailable: '+e2.message); } }
});

$('logoutBtn').addEventListener('click', async ()=>{
  clearInterval(session.timerInterval);
  await signOut(auth);
  workouts=[]; currentUser=null; userProfile=null;
  $('appShell').classList.add('hidden');
  $('authScreen').classList.remove('hidden');
});

document.addEventListener('keydown', e=>{
  if (e.key==='Escape') {
    $('exerciseModalOverlay').classList.add('hidden');
    $('detailModalOverlay').classList.add('hidden');
    $('confirmOverlay').classList.add('hidden');
    $('progressionModalOverlay').classList.add('hidden');
  }
});

// ══════════════════════════════════════════
// DEMO DATA
// ══════════════════════════════════════════
function buildDemoWorkouts() {
  const sessions=[
    { name:'Push Day', icon:'PSH', daysAgo:0,  exs:[['Bench Press','chest','strength',[[185,8],[185,8],[175,10]]],['Overhead Press','shoulders','strength',[[115,8],[115,8],[105,10]]],['Incline Bench Press','chest','strength',[[155,10],[155,8]]],['Lateral Raises','shoulders','strength',[[30,12],[30,12],[25,15]]],['Tricep Pushdown','arms','strength',[[60,12],[60,12],[55,15]]]] },
    { name:'Pull Day', icon:'PLL', daysAgo:2,  exs:[['Deadlift','back','strength',[[315,5],[315,5],[295,6]]],['Pull-Up','back','strength',[[0,10],[0,9],[0,8]]],['Barbell Row','back','strength',[[185,8],[185,8],[175,10]]],['Bicep Curl','arms','strength',[[50,12],[50,12],[45,15]]],['Hammer Curl','arms','strength',[[45,12],[45,10]]]] },
    { name:'Leg Day', icon:'LEG',  daysAgo:4,  exs:[['Squat','legs','strength',[[225,8],[225,8],[205,10]]],['Leg Press','legs','strength',[[400,10],[400,10],[380,12]]],['Romanian Deadlift','legs','strength',[[185,10],[185,10]]],['Leg Curl','legs','strength',[[110,12],[110,12]]],['Calf Raises','legs','strength',[[135,15],[135,15],[135,15]]]] },
    { name:'Cardio',  icon:'CDO',  daysAgo:5,  exs:[['Treadmill Run','cardio','cardio',[[30,3.1]]],['Jump Rope','cardio','cardio',[[15,0]]]] },
    { name:'Push Day', icon:'PSH', daysAgo:7,  exs:[['Bench Press','chest','strength',[[180,8],[180,8],[170,10]]],['Overhead Press','shoulders','strength',[[110,8],[110,8],[100,10]]],['Dips','chest','strength',[[0,12],[0,12],[0,10]]],['Lateral Raises','shoulders','strength',[[25,15],[25,15]]]] },
    { name:'Pull Day', icon:'PLL', daysAgo:9,  exs:[['Deadlift','back','strength',[[305,5],[305,5],[285,6]]],['Lat Pulldown','back','strength',[[160,10],[160,10],[150,12]]],['Seated Cable Row','back','strength',[[150,10],[150,10]]],['Preacher Curl','arms','strength',[[70,10],[70,8]]]] },
    { name:'Full Body',icon:'FBD', daysAgo:11, exs:[['Squat','legs','strength',[[215,8],[215,8]]],['Bench Press','chest','strength',[[175,8],[175,8]]],['Barbell Row','back','strength',[[175,8],[175,8]]],['Overhead Press','shoulders','strength',[[105,8],[105,8]]]] },
    { name:'Leg Day', icon:'LEG',  daysAgo:14, exs:[['Squat','legs','strength',[[220,8],[220,8],[200,10]]],['Leg Press','legs','strength',[[380,10],[380,10]]],['Romanian Deadlift','legs','strength',[[175,10],[175,10]]],['Lunges','legs','strength',[[50,12],[50,12]]]] },
    { name:'Cardio',  icon:'CDO',  daysAgo:15, exs:[['Cycling','cardio','cardio',[[45,12]]],['Rowing Machine','cardio','cardio',[[20,0]]]] },
    { name:'Push Day', icon:'PSH', daysAgo:16, exs:[['Bench Press','chest','strength',[[175,8],[175,8],[165,10]]],['Incline Bench Press','chest','strength',[[145,10],[145,10]]],['Cable Fly','chest','strength',[[40,12],[40,12]]],['Tricep Pushdown','arms','strength',[[55,15],[55,15]]]] },
  ];

  return sessions.map(s=>{
    const date=new Date(); date.setDate(date.getDate()-s.daysAgo);
    const dateStr=date.toISOString().slice(0,10);
    return {
      id:uuid(), name:s.name, date:dateStr, icon:s.icon,
      startTime:date.toISOString(), duration:(45+Math.random()*30)*60000,
      exercises:s.exs.map(([name,muscle,type,rawSets])=>({
        name, muscle, type,
        sets: type==='cardio'
          ? rawSets.map(([duration,distance])=>({duration,distance,done:true}))
          : rawSets.map(([weight,reps])=>({weight,reps,done:true}))
      }))
    };
  });
}

// ══════════════════════════════════════════
// AUTH STATE OBSERVER
// ══════════════════════════════════════════
onAuthStateChanged(auth, async user=>{
  if (user) {
    currentUser=user;
    $('fbLoading').classList.remove('hidden');
    $('authScreen').classList.add('hidden');
    $('appShell').classList.add('hidden');
    try {
      await loadProfile(user.uid);
      await loadWorkouts(user.uid);
      if (user.email==='demo@fitlog.app' && workouts.length===0) {
        const demos=buildDemoWorkouts();
        await Promise.all(demos.map(w=>saveWorkout(w)));
        workouts=demos;
      }
      boot();
    } catch(err) {
      console.error(err);
      $('fbLoading').classList.add('hidden');
      $('authScreen').classList.remove('hidden');
      toast('Failed to load data. Please try again.');
    }
  } else {
    $('fbLoading').classList.add('hidden');
    $('authScreen').classList.remove('hidden');
    $('appShell').classList.add('hidden');
  }
});
