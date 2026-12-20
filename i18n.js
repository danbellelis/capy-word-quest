// Capy's Word Quest - interface language (Hebrew / English).
// Values are strings or functions; Hebrew ones use g(boy, girl) for gendered forms.
// The learning content itself (English words, Hebrew translations) does not change with the language.

const LANGS = { he: { name: 'עברית', dir: 'rtl' }, en: { name: 'English', dir: 'ltr' } };

const PRED_EN = { leopard: 'the snow leopard', jaguar: 'the jaguar', anaconda: 'the anaconda', dogs: 'the dog pack',
  alien: 'the alien hunter', shark: 'the shark', robot: 'the robot guard', bull: 'the bull', mole: 'the mole' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const STR = {
  he: {
    hi: 'היי! אני קאפי',
    setupEdit: 'עדכון פרטי השחקן',
    setupIntro: 'עזרו לי לשרוד בשמונה עולמות בעזרת אנגלית. איך קוראים לך?',
    nameLbl: 'שם', namePh: 'השם שלך', genderLbl: 'בן או בת', boy: 'בן', girl: 'בת', go: 'יוצאים לדרך',
    language: 'שפה',
    level: n => `רמה ${n}`, wardrobe: 'ארון התלבושות', settings: 'הגדרות',
    ready: name => `${g('מוכן', 'מוכנה')} להרפתקה, ${name}?`, play: () => g('שחק', 'שחקי'),
    backHome: 'חזרה למסך הבית', backMap: 'חזרה למפה',
    chooseWorld: () => `${g('בחר', 'בחרי')} עולם`, locked: ', נעול',
    finishToOpen: w => `${g('סיים', 'סיימי')} את ${w} כדי לפתוח`, finishFirst: w => `קודם צריך לסיים את ${w}`,
    predHere: 'הטורף בעולם הזה', stage: n => `שלב ${n}`, boss: 'בוס', bossStage: ', שלב בוס',
    pause: 'השהיה', hearts: 'לבבות', listen: 'השמעה', erase: 'מחיקה',
    kVisual: 'מה רואים בתמונה?', kEnHe: 'מה התרגום לעברית?', kHeEn: 'איך אומרים באנגלית?',
    kSpell: () => `${g('סדר', 'סדרי')} את האותיות`, kGrammar: () => `${g('השלם', 'השלימי')} את המשפט`,
    timeUp: 'נגמר הזמן! ', answer: 'התשובה: ',
    beat: p => `${g('ניצחת', 'ניצחת')} את ${p}!`, ran: (p, plural) => `${p} ${plural ? 'ברחו' : 'ברח'}!`,
    worldDone: (w, next) => `סיימת את ${w}${next ? ` ועכשיו נפתח ${next}` : '. סיימת את כל העולמות!'}`,
    stagePassed: n => `שלב ${n} עבר בהצלחה`, levelUp: n => `רמה ${n}!`, newSkin: s => `תלבושת חדשה נפתחה: ${s}`,
    nextStage: 'לשלב הבא', toWorld: w => `ל${w}`, again: 'עוד פעם', toPath: 'למסלול',
    caught: (p, plural) => `אוי! ${p} ${plural ? 'תפסו' : 'תפס'} את קאפי`, bossNoMistakes: 'בשלב בוס אין מקום לטעויות. ',
    canRetry: () => `${g('אתה יכול', 'את יכולה')} לנסות שוב.`, gotXp: x => ` קיבלת <span class="ltr">${x} XP</span> על הניסיון.`,
    retry: () => `${g('נסה', 'נסי')} שוב`,
    unlockAt: n => `נפתח ברמה ${n}`,
    sounds: 'צלילים', music: 'מוזיקה', player: n => `שחקן: ${n}`, change: 'שינוי',
    unlockAll: 'פתיחת כל העולמות (להורים)', reset: 'התחלה מחדש', resetBtn: 'איפוס',
    allOpen: 'כל העולמות פתוחים', relocked: 'העולמות ננעלו לפי ההתקדמות', confirmReset: n => `למחוק את כל ההתקדמות של ${n}?`,
    gateT: 'שאלה להורים', gateP: 'כדי להמשיך, פתרו את התרגיל', gateA: 'התשובה', ok: 'אישור', cancel: 'ביטול', wrongAns: 'תשובה לא נכונה',
    paused: 'הפסקה', pausedP: 'הטורף מחכה בסבלנות...', resume: () => g('המשך', 'המשיכי'), restart: 'התחלת השלב מחדש', leave: 'יציאה למסלול'
  },
  en: {
    hi: "Hi! I'm Capy",
    setupEdit: 'Update player details',
    setupIntro: 'Help me survive eight worlds with English. What is your name?',
    nameLbl: 'Name', namePh: 'Your name', genderLbl: 'Boy or girl', boy: 'Boy', girl: 'Girl', go: "Let's go",
    language: 'Language',
    level: n => `Level ${n}`, wardrobe: 'Wardrobe', settings: 'Settings',
    ready: name => `Ready for an adventure, ${name}?`, play: 'Play',
    backHome: 'Back to home', backMap: 'Back to map',
    chooseWorld: 'Choose a world', locked: ', locked',
    finishToOpen: w => `Finish ${w} to unlock`, finishFirst: w => `First finish ${w}`,
    predHere: 'The predator here', stage: n => `Stage ${n}`, boss: 'Boss', bossStage: ', boss stage',
    pause: 'Pause', hearts: 'Hearts', listen: 'Listen', erase: 'Delete',
    kVisual: 'What is in the picture?', kEnHe: 'What is it in Hebrew?', kHeEn: 'How do you say it in English?',
    kSpell: 'Put the letters in order', kGrammar: 'Complete the sentence',
    timeUp: "Time's up! ", answer: 'The answer: ',
    beat: p => `You beat ${p}!`, ran: p => `${cap(p)} ran away!`,
    worldDone: (w, next) => `You finished ${w}${next ? ` and ${next} is now open` : '. You finished all the worlds!'}`,
    stagePassed: n => `Stage ${n} complete`, levelUp: n => `Level ${n}!`, newSkin: s => `New outfit unlocked: ${s}`,
    nextStage: 'Next stage', toWorld: w => `Go to ${w}`, again: 'Play again', toPath: 'Back to the trail',
    caught: p => `Oh no! ${cap(p)} caught Capy`, bossNoMistakes: 'Boss stages allow no mistakes. ',
    canRetry: 'You can try again.', gotXp: x => ` You got <span class="ltr">${x} XP</span> for trying.`,
    retry: 'Try again',
    unlockAt: n => `Unlocks at level ${n}`,
    sounds: 'Sound effects', music: 'Music', player: n => `Player: ${n}`, change: 'Change',
    unlockAll: 'Unlock all worlds (parents)', reset: 'Start over', resetBtn: 'Reset',
    allOpen: 'All worlds are unlocked', relocked: 'Worlds follow progress again', confirmReset: n => `Delete all of ${n}'s progress?`,
    gateT: 'Parents only', gateP: 'Solve this to continue', gateA: 'Answer', ok: 'OK', cancel: 'Cancel', wrongAns: 'Wrong answer',
    paused: 'Paused', pausedP: 'The predator is waiting patiently...', resume: 'Resume', restart: 'Restart stage', leave: 'Back to the trail'
  }
};

function t(key, ...args) {
  const v = (STR[S.lang] || STR.he)[key];
  return typeof v === 'function' ? v(...args) : v;
}
const isEn = () => S.lang === 'en';
const worldName = b => isEn() ? b.en : b.he;
const worldAlt = b => isEn() ? b.he : b.en;
const predName = b => isEn() ? PRED_EN[b.pred] : b.predHe;
const skinName = s => isEn() ? s.en : s.name;
const skinAlt = s => isEn() ? s.name : s.en;
function applyLang() {
  const L = LANGS[S.lang] || LANGS.he;
  document.documentElement.lang = S.lang;
  document.documentElement.dir = L.dir;
}
function langSwitch(id) {
  return `<div class="seg lang" role="group" aria-label="${t('language')}" id="${id}">
    ${Object.entries(LANGS).map(([k, v]) => `<button data-lang="${k}" aria-pressed="${S.lang === k}" lang="${k}">${v.name}</button>`).join('')}
  </div>`;
}
