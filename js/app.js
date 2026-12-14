import * as DB from './database.js';
import { createCard, saveCard, deleteCard, readImageFile } from './flashcards.js';
import { scheduleReview, getDueCards, dateKey } from './spaced-repetition.js';
import { aggregateStats } from './statistics.js';
import { gameCatalog, createSequence, createNumberChallenge, createWordChallenge, shuffle } from './memory-games.js';
import { formatTime, secondsFor } from './focus.js';
import { extractConcepts, makeDraftCards } from './study-assistant.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const uid = () => crypto.randomUUID();
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
const locales = {
  ar: {
    menu:'مساحة التعلّم', home:'الرئيسية', cards:'البطاقات', assistant:'مساعد الدراسة', games:'تمارين الذاكرة', focus:'التركيز', quizzes:'الاختبارات', stats:'الإحصاءات', subjects:'المواد والدروس', achievements:'الإنجازات', settings:'الإعدادات', dayStreak:'أيام من التعلّم', yourSpace:'مساحتك', localProfile:'ملف محلي على جهازك',
    dashboard:'لوحة التعلّم', open:'فتح', greeting:'خطوة صغيرة اليوم تصنع فرقًا كبيرًا غدًا.', heroTitle:'أفكارك تستحق أن تبقى.', heroDesc:'استرجع ما تعلمته، خطوةً خطوة. جلسة قصيرة اليوم تقرّبك من هدفك.', startStudy:'ابدأ المراجعة', addFirstCard:'أنشئ أول بطاقة', quickStart:'ابدأ بخمس دقائق', cardsDue:'بطاقات للمراجعة', studiedToday:'تمت دراستها اليوم', totalCards:'إجمالي البطاقات', dueNow:'تنتظر مراجعتك', reviewToday:'مراجعة اليوم', reviewEmpty:'لا توجد بطاقات مستحقة الآن. أضف بطاقة جديدة أو استكشف موادك.', seeCards:'عرض البطاقات', yourProgress:'تقدمك هذا الأسبوع', weeklyHint:'دقائق التركيز المسجلة يوميًا', todayGoal:'هدف اليوم', goalHint:'من هدفك اليومي', studyMinutes:'دقيقة دراسة', completedSessions:'جلسات مكتملة', recentSubjects:'موادك النشطة', manageSubjects:'إدارة المواد', quickActions:'مساحتك، بطريقتك', createCard:'بطاقة جديدة', exploreGames:'تدريب الذاكرة', openAssistant:'رتّب درسًا', startQuiz:'اختبار قصير', evidenceTitle:'تعلّم مدعوم بممارسات مدروسة', evidenceText:'نستخدم الاسترجاع والمراجعة المتباعدة كأدوات تدريب. نتائج الجلسات لا تثبت وحدها الاحتفاظ طويل الأمد.',
    flashcards:'بطاقاتك التعليمية', cardsIntro:'أنشئ مجموعات بسيطة وراجع كل بطاقة بمحاولة تذكّر الإجابة أولًا.', newCard:'إنشاء بطاقة', searchCards:'ابحث في بطاقاتك…', allSubjects:'كل المواد', noCards:'لم تنشئ بطاقات بعد', noCardsHint:'ابدأ بسؤال واحد وإجابة قصيرة. سنحفظه على هذا الجهاز.', addCard:'أضف بطاقة', edit:'تعديل', delete:'حذف', prompt:'السؤال أو التلميح', answer:'الإجابة', subject:'المادة', chooseSubject:'اختر مادة', cardType:'نوع البطاقة', typeQA:'سؤال وجواب', typeMC:'اختيار من متعدد', typeCloze:'إكمال فراغ', options:'الخيارات', optionsHint:'افصل بين الخيارات بعلامة |', notes:'ملاحظة إضافية', image:'صورة اختيارية', save:'حفظ', cancel:'إلغاء', deleteConfirm:'هل تريد حذف هذه البطاقة؟', showing:'بطاقة', of:'من', due:'مستحقة', all:'الكل', startReview:'ابدأ المراجعة', nothingDue:'أحسنت — انتهيت من مراجعات اليوم', doneReview:'أكملت هذه الجلسة.', reveal:'أظهر الإجابة', tapReveal:'اضغط لإظهار الإجابة', howWell:'كيف كان تذكّرك؟', again:'لم أتذكر', hard:'بصعوبة', good:'جيد', easy:'سهل', nextDue:'المراجعة القادمة', sessionFinished:'انتهت الجلسة', sessionResult:'بطاقة تمت مراجعتها', backCards:'العودة للبطاقات',
    assistantTitle:'مساعد الدراسة', assistantIntro:'الصق جزءًا من درس وسنرتبه إلى مفاهيم ومسودات بطاقات محلية.', pasteLesson:'الصق نص الدرس هنا…', organize:'نظّم النص', localOnly:'توضيح: هذه نسخة محلية بقواعد بسيطة، وليست نموذج ذكاء اصطناعي متصلًا. راجع المسودات قبل حفظها.', concepts:'مفاهيم بارزة', draftCards:'مسودات بطاقات', saveDrafts:'حفظ البطاقات المقترحة', noText:'أضف نصًا أطول قليلًا لاستخراج مسودات مفيدة.',
    gamesTitle:'تمارين للذاكرة والانتباه', gamesIntro:'تدريبات قصيرة لمهارات محددة. لا تقيس الذكاء العام ولا تثبت تحسن الذاكرة خارج التمرين.', gameMatching:'مطابقة الأزواج', gameMatchingDesc:'تذكر أماكن أزواج الرموز.', gameSequence:'تسلسل بصري', gameSequenceDesc:'لاحظ الترتيب ثم أعده.', gameNumbers:'تذكر الأرقام', gameNumbersDesc:'انظر إلى سلسلة ثم اكتبها.', gameWords:'استدعاء الكلمات', gameWordsDesc:'تذكر الكلمات التي ظهرت.', gameVisual:'ذاكرة النمط', gameVisualDesc:'أعد بناء نمط الخلايا.', gameQuick:'استرجاع سريع', gameQuickDesc:'أجب بسرعة عن بطاقة من مجموعتك.', skillVisualAssociation:'مهارة المطابقة والانتباه البصري', skillSequence:'تذكر الترتيب البصري', skillDigitRecall:'استدعاء تسلسل الأرقام', skillVerbalRecall:'استدعاء الكلمات', skillVisualRecall:'الذاكرة البصرية للنمط', skillSpeedRecall:'سرعة الاسترجاع من البطاقات', chooseLevel:'اختر مستوى الصعوبة', level:'المستوى', begin:'ابدأ التمرين', tryAgain:'جرّب مجددًا', check:'تحقق', memoryHint:'حاول أن تتذكر دون تدوين.', correctResult:'إجابة صحيحة', notQuite:'ليست مطابقة هذه المرة', playAgain:'تمرين آخر',
    quizTitle:'اختبر ما تتذكره', quizIntro:'تدرّب على الاسترجاع من بطاقاتك. الملاحظات نتيجة هذه المحاولة فقط.', quizStart:'ابدأ اختبارًا', quizAll:'كل المواد', quizWrong:'البطاقات التي أخطأت فيها', noWrong:'لا توجد أخطاء مسجلة بعد', answerNow:'اختر إجابة', correct:'صحيح', incorrect:'حاول مرة أخرى', explanation:'الإجابة والتفسير', quizDone:'انتهى الاختبار', score:'النتيجة',
    focusTitle:'مساحة تركيز هادئة', focusIntro:'ابدأ جلسة واحدة، وخذ استراحة قصيرة عندما ينتهي الوقت.', pomodoro:'25 / 5', longMode:'50 / 10', customMode:'مخصص', work:'تركيز', break:'استراحة', start:'ابدأ', pause:'إيقاف مؤقت', resume:'استمرار', reset:'إعادة', workLength:'دقائق التركيز', breakLength:'دقائق الاستراحة', timerDone:'اكتملت جلسة التركيز. خذ استراحة لطيفة.',
    statsTitle:'نظرة على تقدمك', statsIntro:'ملخص للسجلات التي جمعتها MEMORA على هذا الجهاز.', accuracy:'صحة الإجابات المسجلة', weeklyMinutes:'دقائق هذا الأسبوع', reviewHistory:'سجل المراجعات', recentActivity:'النشاط الأسبوعي', bySubject:'حسب المادة', attempts:'محاولة', noData:'ستظهر مؤشراتك هنا بعد بدء الدراسة.', evidenceCaveat:'نسبة الإجابة الصحيحة تصف المحاولات المسجلة فقط. لا تبرهن بمفردها على الاحتفاظ طويل المدى.',
    subjectsTitle:'المواد والدروس', subjectsIntro:'نظّم البطاقات حسب المادة لتجدها بسهولة.', newSubject:'إضافة مادة', subjectName:'اسم المادة', addSubject:'إضافة', noSubjects:'أضف مادة لتنظيم بطاقاتك.', deleteSubject:'حذف المادة', subjectDeleteNote:'ستبقى البطاقات محفوظة دون اسم المادة.',
    achievementsTitle:'رحلتك وإنجازاتك', achievementsIntro:'احتفل بالتقدم الصغير. لا مشكلة في أخذ استراحة أو البدء من جديد.', xpPoints:'نقاط التعلّم', levelName:'المستوى', weeklyChallenge:'تحدي الأسبوع', weeklyChallengeHint:'راجع 20 بطاقة على مهل هذا الأسبوع.', badgeFirst:'بداية جميلة', badgeTen:'عشر محاولات', badgeFocus:'تركيز متواصل', badgeCards:'صانع البطاقات', badgeStreak:'ثلاثة أيام', badgeQuiz:'محاولة فضولية', badgeHintFirst:'أكمل أول مراجعة', badgeHintTen:'سجّل 10 إجابات', badgeHintFocus:'أكمل جلسة تركيز', badgeHintCards:'أنشئ 10 بطاقات', badgeHintStreak:'ادرس في 3 أيام مختلفة', badgeHintQuiz:'أكمل اختبارًا',
    settingsTitle:'الإعدادات', settingsIntro:'تحكم في تجربتك واحتفظ بنسخة من بياناتك المحلية.', appearance:'المظهر', darkMode:'الوضع الداكن', language:'لغة الواجهة', dailyTarget:'هدف الدراسة اليومي', minutes:'دقيقة', dataTitle:'بياناتك وخصوصيتك', exportData:'تصدير نسخة احتياطية', importData:'استيراد نسخة', importWarning:'سيستبدل الاستيراد البيانات الحالية على هذا الجهاز.', localStorage:'بياناتك محفوظة محليًا في المتصفح. لا يوجد حساب أو مزامنة أو API ذكاء اصطناعي.', resetData:'حذف كل بيانات التطبيق', resetConfirm:'سيؤدي ذلك إلى حذف البطاقات والجلسات والمواد من هذا الجهاز. لا يمكن التراجع إلا بوجود نسخة احتياطية. هل تريد المتابعة؟', about:'عن MEMORA', version:'نسخة أولية تعمل محليًا',
    saved:'تم الحفظ على هذا الجهاز', deleted:'تم الحذف', imported:'تم استيراد النسخة', exported:'تم تنزيل النسخة الاحتياطية', error:'حدث خطأ', dueLabel:'مستحقة الآن', cardsLabel:'بطاقات', subjectLabel:'مادة', emptyState:'—', newDeck:'مادة جديدة', noSession:'لم تبدأ جلسة بعد', dayNames:['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'], thisWeek:'هذا الأسبوع', more:'المزيد', noCardsForQuiz:'أضف بطاقات أولًا لإنشاء اختبار.', confirm:'تأكيد', noSubject:'بلا مادة', memoryDisclaim:'هذه لعبة تدريب لمهارة محددة فقط؛ لا تستنتج منها زيادة الذكاء العام.', resultSaved:'سُجّلت جلستك', useBackup:'اختر ملف JSON صادرًا من MEMORA.', install:'تثبيت التطبيق', installHint:'يمكنك تثبيت MEMORA من قائمة المتصفح عند توفر HTTPS.', offline:'أنت دون اتصال — المحتوى المحفوظ متاح.', online:'عاد الاتصال بالإنترنت.',
    today:'اليوم', yesterday:'أمس', newCards:'بطاقات جديدة', focusTime:'وقت التركيز', dueOf:'من', search:'بحث', noResults:'لا توجد نتائج مطابقة.', explain:'حاول تذكر الإجابة قبل كشفها.', card:'بطاقة', cardsPlural:'بطاقات', questions:'أسئلة', percentage:'٪', memorized:'مراجعة مسجلة', moreWays:'مسارات أخرى', lesson:'درس', close:'إغلاق', runNext:'التالي', allDone:'تم إنجاز مراجعات اليوم', week:'الأسبوع', dashboardTitle:'مساحة التعلّم', recentReviews:'آخر المراجعات', correctShort:'صحيحة', incorrectShort:'غير صحيحة', skillNote:'تدرّب على مهارة واحدة في كل جولة.'
  },
  en: {
    menu:'Your learning space', home:'Home', cards:'Flashcards', assistant:'Study assistant', games:'Memory practice', focus:'Focus', quizzes:'Quizzes', stats:'Statistics', subjects:'Subjects', achievements:'Achievements', settings:'Settings', dayStreak:'learning days', yourSpace:'Your space', localProfile:'A local profile on this device',
    dashboard:'Learning dashboard', open:'Open', greeting:'A small step today makes a difference tomorrow.', heroTitle:'Your ideas deserve to stay.', heroDesc:'Recall what you learned, one step at a time. A short session today moves you closer to your goal.', startStudy:'Start review', addFirstCard:'Create your first card', quickStart:'Start with five minutes', cardsDue:'Cards due', studiedToday:'Studied today', totalCards:'Total cards', dueNow:'Ready for a review', reviewToday:'Today’s review', reviewEmpty:'Nothing is due right now. Add a card or explore your subjects.', seeCards:'View cards', yourProgress:'Your week so far', weeklyHint:'Recorded focus minutes by day', todayGoal:'Today’s goal', goalHint:'of your daily goal', studyMinutes:'study minutes', completedSessions:'sessions completed', recentSubjects:'Your subjects', manageSubjects:'Manage subjects', quickActions:'Make this space yours', createCard:'New flashcard', exploreGames:'Memory practice', openAssistant:'Organize a lesson', startQuiz:'Quick quiz', evidenceTitle:'Learning practices, thoughtfully used', evidenceText:'We use retrieval and spaced reviews as practice tools. Session results alone do not prove long-term retention.',
    flashcards:'Your flashcards', cardsIntro:'Create simple decks and try to recall the answer before revealing it.', newCard:'Create flashcard', searchCards:'Search your cards…', allSubjects:'All subjects', noCards:'No cards yet', noCardsHint:'Start with one prompt and a short answer. It stays on this device.', addCard:'Add a card', edit:'Edit', delete:'Delete', prompt:'Prompt or question', answer:'Answer', subject:'Subject', chooseSubject:'Choose a subject', cardType:'Card type', typeQA:'Question & answer', typeMC:'Multiple choice', typeCloze:'Fill in the blank', options:'Options', optionsHint:'Separate options with |', notes:'Extra note', image:'Optional image', save:'Save', cancel:'Cancel', deleteConfirm:'Delete this flashcard?', delete:'Delete', showing:'Showing', of:'of', due:'due', all:'All', startReview:'Start review', nothingDue:'Nice work — no reviews due now', doneReview:'This study session is complete.', reveal:'Reveal answer', tapReveal:'Tap to reveal the answer', howWell:'How well did you recall it?', again:'Forgot', hard:'Hard', good:'Good', easy:'Easy', nextDue:'Next review', sessionFinished:'Session complete', sessionResult:'card reviewed', backCards:'Back to flashcards',
    assistantTitle:'Study assistant', assistantIntro:'Paste part of a lesson and organize it into concepts and draft flashcards.', pasteLesson:'Paste lesson text here…', organize:'Organize text', localOnly:'Note: this is a local rule-based helper, not a connected AI model. Review drafts before saving.', concepts:'Key concepts', draftCards:'Draft cards', saveDrafts:'Save suggested cards', noText:'Add a little more text to create useful drafts.',
    gamesTitle:'Memory & attention practice', gamesIntro:'Short exercises for specific skills. They do not measure general intelligence or prove memory gains beyond the exercise.', gameMatching:'Pair matching', gameMatchingDesc:'Remember where symbol pairs are.', gameSequence:'Visual sequence', gameSequenceDesc:'Watch the order, then repeat it.', gameNumbers:'Number recall', gameNumbersDesc:'View a sequence, then type it.', gameWords:'Word recall', gameWordsDesc:'Remember the words you saw.', gameVisual:'Pattern memory', gameVisualDesc:'Rebuild a pattern of cells.', gameQuick:'Quick recall', gameQuickDesc:'Answer one of your cards quickly.', skillVisualAssociation:'Matching and visual attention', skillSequence:'Visual sequence recall', skillDigitRecall:'Digit sequence recall', skillVerbalRecall:'Verbal recall', skillVisualRecall:'Visual pattern recall', skillSpeedRecall:'Speed of flashcard recall', chooseLevel:'Choose a difficulty', level:'Level', begin:'Start exercise', tryAgain:'Try again', check:'Check', memoryHint:'Try to remember without writing it down.', correctResult:'Correct', notQuite:'Not quite this time', playAgain:'Another exercise',
    quizTitle:'Test what you remember', quizIntro:'Practice retrieving from your cards. Scores reflect this attempt only.', quizStart:'Start a quiz', quizAll:'All subjects', quizWrong:'Cards I missed', noWrong:'No missed answers recorded yet', answerNow:'Choose an answer', correct:'Correct', incorrect:'Try again', explanation:'Answer & explanation', quizDone:'Quiz complete', score:'Score',
    focusTitle:'A quiet focus space', focusIntro:'Work in one session, then take a short break when the timer ends.', pomodoro:'25 / 5', longMode:'50 / 10', customMode:'Custom', work:'Focus', break:'Break', start:'Start', pause:'Pause', resume:'Resume', reset:'Reset', workLength:'Focus minutes', breakLength:'Break minutes', timerDone:'Focus session complete. Take a gentle break.',
    statsTitle:'A look at your progress', statsIntro:'A summary of study records stored on this device.', accuracy:'Recorded answer accuracy', weeklyMinutes:'Minutes this week', reviewHistory:'Review history', recentActivity:'Weekly activity', bySubject:'By subject', attempts:'attempts', noData:'Your activity will appear here as you study.', evidenceCaveat:'Correct-answer rate describes recorded attempts only. It does not by itself prove long-term retention.',
    subjectsTitle:'Subjects & lessons', subjectsIntro:'Organize cards by subject so they are easy to find.', newSubject:'Add subject', subjectName:'Subject name', addSubject:'Add', noSubjects:'Add a subject to organize your cards.', deleteSubject:'Delete subject', subjectDeleteNote:'Cards will stay saved without this subject name.',
    achievementsTitle:'Your learning journey', achievementsIntro:'Celebrate small progress. It is okay to take a break or start again.', xpPoints:'Learning points', levelName:'Level', weeklyChallenge:'Weekly challenge', weeklyChallengeHint:'Review 20 cards gently this week.', badgeFirst:'A good start', badgeTen:'Ten attempts', badgeFocus:'Focused session', badgeCards:'Card maker', badgeStreak:'Three days', badgeQuiz:'Curious learner', badgeHintFirst:'Complete your first review', badgeHintTen:'Record 10 answers', badgeHintFocus:'Complete a focus session', badgeHintCards:'Create 10 flashcards', badgeHintStreak:'Study on 3 different days', badgeHintQuiz:'Complete a quiz',
    settingsTitle:'Settings', settingsIntro:'Shape your experience and keep a copy of your local data.', appearance:'Appearance', darkMode:'Dark mode', language:'Interface language', dailyTarget:'Daily study goal', minutes:'minutes', dataTitle:'Your data & privacy', exportData:'Export backup', importData:'Import backup', importWarning:'Import replaces the current data on this device.', localStorage:'Your data stays in this browser. There is no account, sync, or connected AI API.', resetData:'Delete all app data', resetConfirm:'This deletes cards, sessions, and subjects from this device. Only a backup can undo it. Continue?', confirm:'Confirm', about:'About MEMORA', version:'A local-first early release',
    saved:'Saved on this device', deleted:'Deleted', imported:'Backup imported', exported:'Backup downloaded', error:'Something went wrong', dueLabel:'due now', cardsLabel:'cards', subjectLabel:'subjects', emptyState:'—', newDeck:'New subject', noSession:'No session started yet', dayNames:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], thisWeek:'This week', more:'More', noCardsForQuiz:'Add cards first to create a quiz.', memoryDisclaim:'This exercise trains a specific skill only; do not infer a boost in general intelligence.', resultSaved:'Session recorded', useBackup:'Choose a JSON backup exported from MEMORA.', install:'Install app', installHint:'Install MEMORA from your browser menu when served over HTTPS.', offline:'You are offline — saved content is available.', online:'You are back online.', today:'Today', yesterday:'Yesterday', newCards:'New cards', focusTime:'Focus time', dueOf:'of', search:'Search', noResults:'No matching results.', explain:'Try to recall before revealing.', card:'card', cardsPlural:'cards', questions:'questions', percentage:'%', memorized:'review recorded', moreWays:'Explore more', lesson:'Lesson', close:'Close', runNext:'Next', allDone:'Today’s reviews are complete', week:'Week', dashboardTitle:'Learning space', recentReviews:'Recent reviews', correctShort:'correct', incorrectShort:'incorrect', skillNote:'Practice one skill at a time.'
  }
};

const state = {
  lang: localStorage.getItem('memora.lang') || 'ar',
  theme: localStorage.getItem('memora.theme') || 'light',
  goal: Number(localStorage.getItem('memora.goal')) || 25,
  section: 'home', cards: [], subjects: [], sessions: [], reviews: [], achievements: [],
  reviewQueue: [], reviewIndex: 0, reviewRevealed: false, reviewSessionStartedAt: null, quiz: null, assistantDrafts: [],
  game: null, focus: { mode:'pomodoro', phase:'work', remaining:1500, running:false, timer:null, customWork:30, customRest:5, startedAt:null }
};
const NAV = [
  { id:'home', icon:'⌂', key:'home' }, { id:'cards', icon:'▤', key:'cards' },
  { id:'assistant', icon:'✎', key:'assistant' }, { id:'games', icon:'▦', key:'games' },
  { id:'quizzes', icon:'✓', key:'quizzes' }, { id:'focus', icon:'◷', key:'focus' },
  { id:'stats', icon:'↗', key:'stats' }, { id:'subjects', icon:'◈', key:'subjects' },
  { id:'achievements', icon:'✧', key:'achievements' }, { id:'settings', icon:'⚙', key:'settings' }, { id:'more', icon:'•••', key:'more' }
];
const t = key => locales[state.lang][key] ?? locales.ar[key] ?? key;

async function loadAll() {
  [state.cards, state.subjects, state.sessions, state.reviews, state.achievements] = await Promise.all([
    DB.getAll('cards'), DB.getAll('subjects'), DB.getAll('sessions'), DB.getAll('reviews'), DB.getAll('achievements')
  ]);
  state.cards.sort((a,b) => Date.parse(a.dueAt || a.createdAt) - Date.parse(b.dueAt || b.createdAt));
}

function setDocumentLanguage() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dataset.theme = state.theme;
  $('#languageToggle').textContent = state.lang === 'ar' ? 'EN' : 'عربي';
  $('#themeIcon').textContent = state.theme === 'dark' ? '☼' : '◐';
  const now = new Date();
  $('#todayLabel').textContent = new Intl.DateTimeFormat(state.lang === 'ar' ? 'ar' : 'en', { weekday:'short', month:'short', day:'numeric' }).format(now);
  $('#avatarInitial').textContent = state.lang === 'ar' ? 'م' : 'M';
  $('#openSettings').textContent = state.lang === 'ar' ? 'م' : 'M';
  $('#streakCount').textContent = `${studyDayCount()}`;
  document.querySelector('meta[name="theme-color"]').content = state.theme === 'dark' ? '#171d1b' : '#f6f5f1';
  renderNav();
}

function studyDayCount() {
  const days = new Set(state.sessions.map(s => dateKey(s.completedAt || s.startedAt)));
  let cursor = new Date();
  if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate()-1);
  let streak=0;
  while(days.has(dateKey(cursor))){streak++;cursor.setDate(cursor.getDate()-1);}
  return streak;
}
function renderNav() {
  const navHtml = NAV.map(item => `<button class="nav-link ${state.section===item.id?'active':''}" data-nav="${item.id}" aria-current="${state.section===item.id?'page':'false'}"><span class="nav-icon">${item.icon}</span><span>${safe(t(item.key))}</span>${item.id==='cards'&&getDueCards(state.cards).length?`<span class="nav-badge">${getDueCards(state.cards).length}</span>`:''}</button>`).join('');
  $('#sideNav').innerHTML = navHtml;
  const mobileIds = ['home','cards','games','quizzes','focus','more'];
  $('#mobileNav').innerHTML = mobileIds.map(id => { const item = NAV.find(n=>n.id===id); return `<button class="nav-link ${state.section===id?'active':''}" data-nav="${id}"><span class="nav-icon">${item.icon}</span><span>${safe(t(item.key))}</span></button>`; }).join('');
  const labels = {home:t('dashboardTitle'),cards:t('flashcards'),assistant:t('assistantTitle'),games:t('gamesTitle'),quizzes:t('quizTitle'),focus:t('focusTitle'),stats:t('statsTitle'),subjects:t('subjectsTitle'),achievements:t('achievementsTitle'),settings:t('settingsTitle')};
  $('#pageCrumb').innerHTML = `${safe(t('menu'))} <span>/</span> <b>${safe(labels[state.section]||t('home'))}</b>`;
}

function pageHeader(title, subtitle, button='') {
  return `<div class="page-header"><div><p class="eyebrow">MEMORA · ${safe(t('dashboard'))}</p><h1 class="page-title">${safe(title)}</h1><p class="page-subtitle">${safe(subtitle)}</p></div>${button}</div>`;
}
function metricCard(label, value, note, icon) {
  return `<article class="card metric-card"><div class="metric-top"><span>${safe(label)}</span><span class="metric-icon">${icon}</span></div><div class="metric-value"><strong>${safe(value)}</strong></div><div class="metric-note">${safe(note)}</div></article>`;
}
function todayReviews() { return state.reviews.filter(r => dateKey(r.reviewedAt) === dateKey()).length; }
function todaySessions() { return state.sessions.filter(s => dateKey(s.completedAt || s.startedAt) === dateKey()); }
function getWeekTotals() {
  return Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=dateKey(d);return {key,label:t('dayNames')[d.getDay()],minutes:state.sessions.filter(s=>dateKey(s.completedAt||s.startedAt)===key).reduce((sum,s)=>sum+(Number(s.minutes)||0),0),today:key===dateKey()};});
}
function renderHome() {
  const due = getDueCards(state.cards);
  const todayDone = todayReviews();
  const goalDone = todaySessions().reduce((sum,session)=>sum+(Number(session.minutes)||0),0);
  const progress = Math.min(100, Math.round((goalDone / Math.max(1,state.goal)) * 100));
  const week = getWeekTotals(); const max = Math.max(1,...week.map(d=>d.minutes));
  const subjectRows = state.subjects.slice(0,5).map((s,i)=>`<div class="subject-row"><span class="subject-dot" style="--dot:${safe(s.color||['#477c69','#eabf68','#7598bc','#ed866c'][i%4])}"></span><span class="subject-copy"><strong>${safe(s.name)}</strong><small>${state.cards.filter(c=>c.subject===s.name).length} ${safe(t('cardsLabel'))}</small></span><span class="subject-count">›</span></div>`).join('');
  const reviewText = due.length ? `${due.length} ${t('dueLabel')} · ${t('explain')}` : t('reviewEmpty');
  return `<div class="dashboard-grid"><section class="left-column"><article class="card welcome-banner"><div class="banner-content"><p class="eyebrow">${safe(t('greeting'))}</p><h1>${safe(t('heroTitle'))}</h1><p>${safe(t('heroDesc'))}</p><div class="banner-actions"><button class="btn banner-btn" data-action="${due.length?'start-review':'new-card'}">${safe(due.length?t('startStudy'):t('addFirstCard'))} <span>←</span></button><span class="banner-hint">${safe(t('quickStart'))}</span></div></div></article><div class="grid stats-row">${metricCard(t('cardsDue'),due.length,t('dueNow'),'↻')}${metricCard(t('studiedToday'),todayDone,t('memorized'),'✓')}${metricCard(t('totalCards'),state.cards.length,t('cardsLabel'),'▤')}</div><div class="section-heading"><div><h2>${safe(t('reviewToday'))}</h2><p>${safe(t('reviewEmpty'))}</p></div><button class="text-link" data-nav="cards">${safe(t('seeCards'))} ↗</button></div><div class="review-hero"><span class="review-circle">${due.length}</span><div class="review-copy"><strong>${safe(due.length?t('cardsDue'):t('allDone'))}</strong><p>${safe(reviewText)}</p></div><button class="btn small" data-action="start-review" ${!due.length?'disabled':''}>${safe(t('startStudy'))}</button></div><div class="section-heading"><div><h2>${safe(t('quickActions'))}</h2></div></div><div class="toolbar"><button class="btn secondary" data-action="new-card">＋ ${safe(t('createCard'))}</button><button class="btn secondary" data-nav="assistant">✎ ${safe(t('openAssistant'))}</button><button class="btn secondary" data-nav="games">▦ ${safe(t('exploreGames'))}</button><button class="btn secondary" data-nav="quizzes">✓ ${safe(t('startQuiz'))}</button></div></section><aside class="right-column"><div class="section-heading"><div><h2>${safe(t('todayGoal'))}</h2><p>${safe(t('goalHint'))}</p></div></div><article class="card progress-card"><div class="progress-head"><div><h3>${safe(t('todayGoal'))}</h3><p>${goalDone} / ${state.goal} ${safe(t('minutes'))}</p></div><span class="progress-percent">${progress}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div><div class="progress-legend"><span>${safe(t('studiedToday'))}</span><span>${safe(t('today'))}</span></div></article><div class="section-heading"><div><h2>${safe(t('yourProgress'))}</h2><p>${safe(t('weeklyHint'))}</p></div></div><article class="card"><div class="week-bars">${week.map(day=>`<div class="week-day"><div class="week-bar-wrap"><div class="week-bar ${day.today?'today':day.minutes?'active-day':''}" style="height:${Math.max(5,day.minutes/max*75)}px"></div></div><span>${safe(day.label)}</span></div>`).join('')}</div></article><div class="section-heading"><div><h2>${safe(t('recentSubjects'))}</h2></div><button class="text-link" data-nav="subjects">${safe(t('manageSubjects'))}</button></div><article class="card"><div class="subject-list">${subjectRows||`<div class="empty-state" style="padding:17px 4px"><p>${safe(t('noSubjects'))}</p><button class="btn small secondary" data-nav="subjects">${safe(t('newSubject'))}</button></div>`}</div></article><div class="evidence-note">${safe(t('evidenceText'))}</div></aside></div>`;
}

function renderCards() {
  const query = $('#cardSearch')?.value?.toLowerCase() || '';
  const subjectFilter = $('#subjectFilter')?.value || '';
  const filtered = state.cards.filter(c => (!subjectFilter || c.subject===subjectFilter) && (!query || `${c.question} ${c.answer} ${c.subject} ${c.note}`.toLowerCase().includes(query)));
  const subjects = [...new Set(state.cards.map(c=>c.subject).filter(Boolean))];
  const cardsHtml = filtered.map(card=>`<article class="card deck-card"><span class="deck-icon">${card.type==='multiple'?'☷':card.type==='cloze'?'▤':'▧'}</span><div class="deck-info"><strong>${safe(card.question)}</strong><small>${safe(card.subject||t('noSubject'))} · ${safe(card.type==='multiple'?t('typeMC'):card.type==='cloze'?t('typeCloze'):t('typeQA'))} · ${safe(getDueCards([card]).length?t('dueLabel'):t('nextDue'))}</small></div><div class="deck-actions"><button class="mini-icon" data-action="edit-card" data-id="${safe(card.id)}" aria-label="${safe(t('edit'))}">✎</button><button class="mini-icon" data-action="delete-card" data-id="${safe(card.id)}" aria-label="${safe(t('delete'))}">×</button></div></article>`).join('');
  const button = `<button class="btn" data-action="new-card">＋ ${safe(t('newCard'))}</button>`;
  return `${pageHeader(t('flashcards'),t('cardsIntro'),button)}<div class="toolbar" style="margin-bottom:16px"><label class="search-box"><span class="search-symbol">⌕</span><input class="input" id="cardSearch" type="search" placeholder="${safe(t('searchCards'))}" value="${safe(query)}"></label><select class="select filter-select" id="subjectFilter"><option value="">${safe(t('allSubjects'))}</option>${subjects.map(s=>`<option value="${safe(s)}" ${subjectFilter===s?'selected':''}>${safe(s)}</option>`).join('')}</select><span class="pill">${filtered.length} ${safe(t('cardsLabel'))}</span><button class="btn secondary small" data-action="start-review" ${getDueCards(state.cards).length?'':'disabled'}>${safe(t('startReview'))} · ${getDueCards(state.cards).length}</button></div>${cardsHtml?`<div class="deck-list">${cardsHtml}</div>`:`<article class="card empty-state"><div class="empty-illustration">▤</div><h3>${safe(query||subjectFilter?t('noResults'):t('noCards'))}</h3><p>${safe(query||subjectFilter?t('noResults'):t('noCardsHint'))}</p>${!state.cards.length?`<button class="btn" data-action="new-card">＋ ${safe(t('addCard'))}</button>`:''}</article>`}`;
}

function openModal(content) {
  $('#modalContent').innerHTML = content;
  const dialog = $('#modal');
  if (!dialog.open) dialog.showModal();
}
function closeModal() { const dialog=$('#modal'); if(dialog.open)dialog.close(); }
function renderCardForm(card = null) {
  const subjectOptions = state.subjects.map(s=>`<option value="${safe(s.name)}" ${card?.subject===s.name?'selected':''}>${safe(s.name)}</option>`).join('');
  openModal(`<div class="modal-head"><div><h2>${safe(card?t('edit'):t('newCard'))}</h2><p>${safe(t('explain'))}</p></div><button class="modal-close" data-action="close-modal" aria-label="${safe(t('close'))}">×</button></div><form id="cardForm"><div class="modal-body"><div class="form-grid"><div class="field full"><label for="cardQuestion">${safe(t('prompt'))}</label><textarea class="textarea" id="cardQuestion" required maxlength="800" placeholder="${safe(t('prompt'))}">${safe(card?.question||'')}</textarea></div><div class="field full"><label for="cardAnswer">${safe(t('answer'))}</label><textarea class="textarea" id="cardAnswer" required maxlength="1200" placeholder="${safe(t('answer'))}">${safe(card?.answer||'')}</textarea></div><div class="field"><label for="cardSubject">${safe(t('subject'))}</label><select class="select" id="cardSubject"><option value="">${safe(t('chooseSubject'))}</option>${subjectOptions}<option value="__new__">＋ ${safe(t('newSubject'))}</option></select></div><div class="field"><label for="cardType">${safe(t('cardType'))}</label><select class="select" id="cardType"><option value="qa" ${card?.type==='qa'?'selected':''}>${safe(t('typeQA'))}</option><option value="multiple" ${card?.type==='multiple'?'selected':''}>${safe(t('typeMC'))}</option><option value="cloze" ${card?.type==='cloze'?'selected':''}>${safe(t('typeCloze'))}</option></select></div><div class="field full" id="optionsField" style="${card?.type==='multiple'?'':'display:none'}"><label for="cardOptions">${safe(t('options'))} — ${safe(t('optionsHint'))}</label><input class="input" id="cardOptions" value="${safe((card?.options||[]).join(' | '))}" placeholder="خيار أول | خيار ثانٍ | الإجابة الصحيحة"></div><div class="field full"><label for="cardNote">${safe(t('notes'))}</label><input class="input" id="cardNote" value="${safe(card?.note||'')}"></div><div class="field full"><label for="cardImage">${safe(t('image'))}</label><input class="input" id="cardImage" type="file" accept="image/*"></div></div><div class="form-actions"><button type="button" class="btn secondary" data-action="close-modal">${safe(t('cancel'))}</button><button class="btn" type="submit">${safe(t('save'))}</button></div></div></form>`);
  $('#cardType').addEventListener('change',e=>$('#optionsField').style.display=e.target.value==='multiple'?'grid':'none');
  $('#cardSubject').addEventListener('change',e=>{if(e.target.value==='__new__'){const name=prompt(t('subjectName'));if(name?.trim())e.target.value=name.trim();else e.target.value='';}});
  $('#cardForm').addEventListener('submit',async event=>{
    event.preventDefault();
    try{
      let image=card?.image||'';const file=$('#cardImage').files[0];if(file)image=await readImageFile(file);
      const subject=$('#cardSubject').value==='__new__'?'':$('#cardSubject').value;
      const opts=$('#cardOptions').value.split('|').map(x=>x.trim()).filter(Boolean);
      const saved=await saveCard({...card,id:card?.id,question:$('#cardQuestion').value,answer:$('#cardAnswer').value,subject,type:$('#cardType').value,options:opts,note:$('#cardNote').value,image});
      if(subject&&!state.subjects.some(s=>s.name===subject)){const newSubject={id:uid(),name:subject,color:'#477c69',createdAt:new Date().toISOString()};await DB.put('subjects',newSubject);}
      await loadAll();closeModal();toast(t('saved'));render();
    }catch(error){toast(error.message||t('error'),'error');}
  });
}

function startReview() {
  state.reviewQueue = getDueCards(state.cards).slice(); state.reviewIndex=0;state.reviewRevealed=false;state.reviewSessionStartedAt=Date.now();
  if(!state.reviewQueue.length){toast(t('nothingDue'));return;}
  state.reviewStartedAt=Date.now();render();
}
async function rateReview(rating) {
  const card=state.reviewQueue[state.reviewIndex];if(!card)return;
  const next=scheduleReview(card,rating);
  if(rating==='again')next.incorrectCount=(Number(card.incorrectCount)||0)+1;else next.correctCount=(Number(card.correctCount)||0)+1;
  await DB.put('cards',next);
  const review={id:uid(),cardId:card.id,subject:card.subject||'',rating,correct:rating!=='again',reviewedAt:new Date().toISOString(),elapsedMs:state.reviewStartedAt?Date.now()-state.reviewStartedAt:0};
  await DB.put('reviews',review);
  state.reviews.push(review);state.cards[state.cards.findIndex(c=>c.id===card.id)]=next;
  state.reviewIndex++;state.reviewRevealed=false;
  await updateBadges();
  if(state.reviewIndex>=state.reviewQueue.length){const started=state.reviewSessionStartedAt||Date.now();const minutes=Math.max(1,Math.round((Date.now()-started)/60000));await DB.put('sessions',{id:uid(),type:'review',startedAt:new Date(started).toISOString(),completedAt:new Date().toISOString(),minutes,cards:state.reviewQueue.length});await loadAll();toast(t('sessionFinished'));}
  render();
}
function renderReview() {
  const card=state.reviewQueue[state.reviewIndex];
  if(!card)return `<div class="page-header"><div><p class="eyebrow">MEMORA · ${safe(t('flashcards'))}</p><h1 class="page-title">${safe(t('sessionFinished'))}</h1><p class="page-subtitle">${safe(t('doneReview'))}</p></div><button class="btn secondary" data-nav="cards">${safe(t('backCards'))}</button></div><article class="card empty-state"><div class="empty-illustration">✓</div><h3>${safe(t('nothingDue'))}</h3><p>${safe(t('evidenceCaveat'))}</p><button class="btn" data-nav="home">${safe(t('home'))}</button></article>`;
  const progress=((state.reviewIndex)/state.reviewQueue.length)*100;
  return `<div class="page-header"><div><p class="eyebrow">MEMORA · ${safe(t('reviewToday'))}</p><h1 class="page-title">${safe(t('startStudy'))}</h1><p class="page-subtitle">${safe(card.subject||t('noSubject'))} · ${state.reviewIndex+1} ${safe(t('of'))} ${state.reviewQueue.length}</p></div><button class="btn secondary" data-nav="cards">${safe(t('close'))} ×</button></div><div class="study-progress"><span>${safe(t('card'))} ${state.reviewIndex+1}</span><span>${state.reviewQueue.length} ${safe(t('cardsLabel'))}</span></div><div class="progress-track" style="max-width:620px;margin:0 auto 15px"><div class="progress-fill" style="width:${progress}%"></div></div><article class="card flashcard ${state.reviewRevealed?'flipped':''}" data-action="flip-card" role="button" tabindex="0"><div class="flashcard-inner"><div class="flash-face front"><span class="flash-label">${safe(t('prompt'))}</span><div class="flash-text">${safe(card.question).replaceAll('\n','<br>')}</div>${card.image?`<img src="${safe(card.image)}" alt="" style="max-height:100px;max-width:180px;border-radius:10px;object-fit:contain">`:''}<span class="flash-note">${safe(t('tapReveal'))}</span></div><div class="flash-face back"><span class="flash-label">${safe(t('answer'))}</span><div class="flash-text">${safe(card.answer).replaceAll('\n','<br>')}</div>${card.note?`<span class="flash-note">${safe(card.note)}</span>`:''}</div></div></article>${state.reviewRevealed?`<p style="text-align:center;font-size:11px;color:var(--muted)">${safe(t('howWell'))}</p><div class="review-rating">${[['again','again','again'],['hard','hard','hard'],['good','good','good'],['easy','easy','easy']].map(([key,label,cls])=>`<button class="rating-btn ${cls}" data-action="rate" data-rating="${key}"><strong>${safe(t(label))}</strong><small>${key==='again'?'10 min':key==='hard'?'~1 d':key==='good'?'1–3 d':'3+ d'}</small></button>`).join('')}</div>`:`<div style="text-align:center;margin:15px"><button class="btn" data-action="reveal">${safe(t('reveal'))}</button></div>`}<div class="evidence-note" style="max-width:620px;margin:17px auto 0">${safe(t('evidenceCaveat'))}</div>`;
}

function renderAssistant() {
  const concepts=state.assistantDrafts.map((draft,i)=>`<div class="concept-item"><strong>${safe(t('card'))} ${i+1}</strong>${safe(draft.question)}<br><small>${safe(draft.answer)}</small></div>`).join('');
  return `${pageHeader(t('assistantTitle'),t('assistantIntro'))}<div class="assistant-layout"><article class="card"><div class="field"><label for="lessonText">${safe(t('pasteLesson'))}</label><textarea class="textarea assistant-input" id="lessonText" placeholder="${safe(t('pasteLesson'))}"></textarea></div><button class="btn" id="organizeLesson" style="margin-top:12px">✦ ${safe(t('organize'))}</button><div class="assistant-note" style="margin-top:16px">${safe(t('localOnly'))}</div></article><div class="assistant-output"><article class="card"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('concepts'))}</h2></div></div><div class="concept-list">${concepts||`<p style="font-size:10px;color:var(--muted)">${safe(t('noText'))}</p>`}</div>${state.assistantDrafts.length?`<button class="btn small" data-action="save-drafts" style="margin-top:13px">＋ ${safe(t('saveDrafts'))}</button>`:''}</article><div class="evidence-note">${safe(t('evidenceCaveat'))}</div></div></div>`;
}

function renderGames() {
  if(state.game)return renderGameSession();
  return `${pageHeader(t('gamesTitle'),t('gamesIntro'))}<div class="grid game-grid">${gameCatalog.map(g=>`<button class="card game-tile" data-action="launch-game" data-game="${g.id}"><span class="game-emoji">${g.icon}</span><span><h3>${safe(t(g.titleKey))}</h3><p>${safe(t(g.descKey))}</p></span><span class="pill">${safe(t(g.skillKey))}</span></button>`).join('')}</div><p class="evidence-note" style="margin-top:16px">${safe(t('memoryDisclaim'))}</p>`;
}
function renderGameSession() {
  const g=state.game;if(!g)return '';
  const head=`<div class="page-header"><div><p class="eyebrow">MEMORA · ${safe(t(g.catalog?.titleKey||'gamesTitle'))}</p><h1 class="page-title">${safe(t(g.catalog?.titleKey||'gamesTitle'))}</h1><p class="page-subtitle">${safe(t(g.catalog?.skillKey||'skillNote'))} · ${safe(t('level'))} ${g.level}</p></div><button class="btn secondary" data-action="exit-game">${safe(t('close'))} ×</button></div>`;
  let body='';
  if(g.type==='matching') body=`<p class="page-subtitle" style="text-align:center">${safe(t('memoryHint'))}</p><div class="match-grid">${g.tiles.map((tile,i)=>`<button class="match-tile ${tile.open?'open':''} ${tile.matched?'matched':''}" data-action="match-tile" data-index="${i}" ${tile.matched?'disabled':''}>${tile.open||tile.matched?tile.symbol:'?'}</button>`).join('')}</div><p style="text-align:center;font-size:10px;color:var(--muted)">${safe(t('attempts'))}: ${g.moves}</p>${g.done?gameOutcome(true):''}`;
  if(g.type==='sequence') body=`<div class="sequence-row">${g.sequence.map((symbol,i)=>`<span class="sequence-dot ${g.showing&&g.active===i?'show':''}">${g.showing&&g.active===i?symbol:g.showing?'·':i+1}</span>`).join('')}</div>${g.showing?`<p style="text-align:center;color:var(--muted);font-size:11px">${safe(t('memoryHint'))}</p>`:`<form id="sequenceForm" class="game-input"><label class="field"><span>${safe(t('answerNow'))} — ${safe(t('optionsHint'))}</span><input class="input" id="sequenceAnswer" autocomplete="off" placeholder="● ◆ ▲ …"></label><button class="btn" style="margin-top:11px">${safe(t('check'))}</button></form>${g.result!==undefined?gameOutcome(g.result):''}`}`;
  if(g.type==='number'||g.type==='words') body=`<div class="card game-area" style="display:grid;place-items:center;text-align:center"><div><p class="eyebrow">${safe(t('memoryHint'))}</p><div class="flash-text" style="direction:ltr;letter-spacing:5px">${g.showing?safe(Array.isArray(g.items)?g.items.join(' · '):g.items):'••••••'}</div><p class="page-subtitle">${g.showing?safe(t('memoryHint')):safe(t('answerNow'))}</p></div></div>${!g.showing?`<form id="recallForm" class="game-input" style="margin-top:15px"><input class="input" id="recallAnswer" autocomplete="off" placeholder="${safe(t('answerNow'))}"><button class="btn" style="margin-top:10px">${safe(t('check'))}</button></form>`:''}${g.result!==undefined?gameOutcome(g.result):''}`;
  if(g.type==='visual') body=`<div class="game-area"><div class="match-grid" style="grid-template-columns:repeat(4,1fr)">${g.cells.map((on,i)=>`<button class="match-tile ${on?'open':''}" data-action="visual-tile" data-index="${i}" aria-label="${safe(t('card'))} ${i+1}">${g.showing&&on?'●':g.showing?'':g.user[i]?'●':''}</button>`).join('')}</div>${g.showing?`<p style="text-align:center;font-size:10px;color:var(--muted)">${safe(t('memoryHint'))}</p>`:`<button class="btn" style="display:flex;margin:auto" data-action="check-visual">${safe(t('check'))}</button>`}${g.result!==undefined?gameOutcome(g.result):''}</div>`;
  if(g.type==='quick') body=`<div class="card game-area" style="display:grid;place-items:center;text-align:center"><div><span class="flash-label">${safe(t('prompt'))}</span><div class="flash-text">${safe(g.card?.question||'')}</div></div></div><form id="quickForm" class="game-input" style="margin-top:15px"><input class="input" id="quickAnswer" autocomplete="off" placeholder="${safe(t('answerNow'))}"><button class="btn" style="margin-top:10px">${safe(t('check'))}</button></form>${g.result!==undefined?`<div class="quiz-feedback"><b>${safe(t(g.result?'correct':'incorrect'))}</b><p>${safe(g.card?.answer||'')}</p>${gameOutcome(g.result)}</div>`:''}`;
  return `${head}<article class="card">${body}</article><p class="evidence-note" style="margin-top:14px">${safe(t('memoryDisclaim'))}</p>`;
}
function gameOutcome(win) { return `<div class="game-result"><strong>${safe(t(win?'correctResult':'notQuite'))}</strong><div style="margin-top:10px"><button class="btn small secondary" data-action="retry-game">${safe(t('tryAgain'))}</button></div></div>`; }
function setupLevel(gameId) {
  const game=gameCatalog.find(g=>g.id===gameId);if(!game)return;
  openModal(`<div class="modal-head"><div><h2>${safe(t(game.titleKey))}</h2><p>${safe(t(game.skillKey))}</p></div><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><label class="field"><span>${safe(t('chooseLevel'))}</span><select class="select" id="gameLevel">${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===1?'selected':''}>${safe(t('level'))} ${n}</option>`).join('')}</select></label><p class="evidence-note" style="margin-top:12px">${safe(t('skillNote'))}</p><div class="form-actions"><button class="btn secondary" data-action="close-modal">${safe(t('cancel'))}</button><button class="btn" data-action="begin-game" data-game="${gameId}">${safe(t('begin'))}</button></div></div>`);
}
function beginGame(type, level) {
  closeModal();const catalog=gameCatalog.find(g=>g.id===type);const n=Math.max(1,Math.min(5,Number(level)||1));
  if(type==='matching'){
    const symbols=['●','◆','▲','■','✦','⬟','✿','☾','☼','❖'];const pairs=shuffle(symbols).slice(0,Math.min(8,3+n));state.game={type,level:n,catalog,moves:0,lock:false,tiles:shuffle([...pairs,...pairs]).map((symbol,id)=>({symbol,id,open:false,matched:false}))};
  } else if(type==='sequence') {
    state.game={type,level:n,catalog,sequence:createSequence(n),showing:true,active:0};
    let i=0;const timer=setInterval(()=>{if(!state.game||state.game.type!=='sequence'){clearInterval(timer);return;}i++;state.game.active=i;if(i>=state.game.sequence.length){clearInterval(timer);setTimeout(()=>{if(state.game?.type==='sequence'){state.game.showing=false;render();}},350);}else render();},650);
  } else if(type==='number'||type==='words') {
    const items=type==='number'?createNumberChallenge(n):createWordChallenge(n);state.game={type,level:n,catalog,items,showing:true};setTimeout(()=>{if(state.game?.type===type){state.game.showing=false;render();}},type==='number'?2500:3500);
  } else if(type==='visual') {
    const indices=shuffle(Array.from({length:16},(_,i)=>i)).slice(0,Math.min(3+n,8));const cells=Array.from({length:16},(_,i)=>indices.includes(i));state.game={type,level:n,catalog,cells,user:Array(16).fill(false),showing:true};setTimeout(()=>{if(state.game?.type==='visual'){state.game.showing=false;render();}},2300);
  } else if(type==='quick') {
    const card=shuffle(state.cards)[0];if(!card){toast(t('noCardsForQuiz'));return;}state.game={type,level:n,catalog,card,result:undefined};
  }
  state.section='games';render();
}
function submitGameAnswer(answer) {
  const g=state.game;if(!g)return;
  if(g.type==='sequence')g.result=answer.split(/[,\s]+/).filter(Boolean).join('')===g.sequence.join('');
  if(g.type==='number')g.result=answer.replace(/\s/g,'')===g.items;
  if(g.type==='words'){const expected=g.items.map(x=>x.toLowerCase()).sort();const given=answer.split(/[,،\s]+/).map(x=>x.trim().toLowerCase()).filter(Boolean).sort();g.result=expected.join('|')===given.join('|');}
  if(g.type==='quick')g.result=answer.trim().toLocaleLowerCase()===g.card.answer.trim().toLocaleLowerCase();
  render();
}
function renderQuizzes() {
  if(state.quiz)return renderQuizSession();
  const wrong=state.reviews.filter(r=>!r.correct).length;
  return `${pageHeader(t('quizTitle'),t('quizIntro'))}<div class="grid game-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="card game-tile" data-action="start-quiz" data-quiz="all"><span class="game-emoji">✓</span><span><h3>${safe(t('quizAll'))}</h3><p>${safe(t('quizIntro'))}</p></span><span class="pill">${state.cards.length} ${safe(t('cardsLabel'))}</span></button><button class="card game-tile" data-action="start-quiz" data-quiz="wrong"><span class="game-emoji">↻</span><span><h3>${safe(t('quizWrong'))}</h3><p>${safe(t('reviewToday'))}</p></span><span class="pill">${wrong}</span></button></div>`;
}
function startQuiz(which='all') {
  const source=which==='wrong'?state.cards.filter(c=>c.incorrectCount>0):state.cards;
  if(!source.length){toast(which==='wrong'?t('noWrong'):t('noCardsForQuiz'));return;}
  state.quiz={cards:shuffle(source).slice(0,Math.min(10,source.length)),index:0,correct:0,answered:false,selected:null};render();
}
function renderQuizSession() {
  const quiz=state.quiz;const card=quiz.cards[quiz.index];
  if(!card)return `${pageHeader(t('quizDone'),t('quizIntro'))}<article class="card empty-state"><div class="empty-illustration">✓</div><h2>${safe(t('quizDone'))}</h2><p>${safe(t('score'))}: ${quiz.correct} / ${quiz.cards.length}</p><p class="evidence-note">${safe(t('evidenceCaveat'))}</p><button class="btn" data-action="finish-quiz">${safe(t('home'))}</button></article>`;
  let options=card.type==='multiple'&&card.options?.length?card.options:shuffle([card.answer,...shuffle(state.cards.filter(c=>c.id!==card.id).map(c=>c.answer)).slice(0,3)]);
  return `${pageHeader(t('quizTitle'),`${quiz.index+1} ${safe(t('of'))} ${quiz.cards.length}`)}<article class="card"><div class="study-progress"><span>${safe(card.subject||t('noSubject'))}</span><span>${quiz.index+1}/${quiz.cards.length}</span></div><div class="progress-track"><div class="progress-fill" style="width:${quiz.index/quiz.cards.length*100}%"></div></div><div style="text-align:center;padding:22px 0"><span class="flash-label">${safe(t('prompt'))}</span><div class="flash-text">${safe(card.question).replaceAll('\n','<br>')}</div></div>${card.type==='multiple'?`<div class="quiz-options">${options.map((o,i)=>`<button class="quiz-option ${quiz.answered&&o===card.answer?'correct':''} ${quiz.answered&&o===quiz.selected&&o!==card.answer?'incorrect':''}" data-action="quiz-answer" data-answer="${safe(o)}" ${quiz.answered?'disabled':''}>${safe(o)}</button>`).join('')}</div>`:`<form id="quizTextForm" class="game-input"><input class="input" id="quizTextAnswer" placeholder="${safe(t('answerNow'))}" ${quiz.answered?'disabled':''}><button class="btn" style="margin-top:10px" ${quiz.answered?'disabled':''}>${safe(t('check'))}</button></form>`}${quiz.answered?`<div class="quiz-feedback"><strong>${safe(quiz.lastCorrect?t('correct'):t('incorrect'))}</strong><p>${safe(t('explanation'))}: ${safe(card.answer)}</p>${card.note?`<small>${safe(card.note)}</small>`:''}<button class="btn small" style="display:flex;margin-top:10px" data-action="next-quiz">${safe(quiz.index+1>=quiz.cards.length?t('quizDone'):t('runNext'))} →</button></div>`:''}</article>`;
}
async function answerQuiz(answer) {
  const q=state.quiz;if(!q||q.answered)return;const card=q.cards[q.index];const normalized=value=>String(value).trim().toLocaleLowerCase();const correct=normalized(answer)===normalized(card.answer);
  q.selected=answer;q.answered=true;q.lastCorrect=correct;if(correct)q.correct++;
  if(correct)card.correctCount=(Number(card.correctCount)||0)+1;else card.incorrectCount=(Number(card.incorrectCount)||0)+1;
  await DB.put('cards',card);
  const review={id:uid(),cardId:card.id,subject:card.subject||'',rating:correct?'good':'again',correct,reviewedAt:new Date().toISOString(),source:'quiz'};
  await DB.put('reviews',review);state.reviews.push(review);await updateBadges();render();
}

function renderFocus() {
  const f=state.focus;const remaining=f.running?f.remaining:Math.max(0,f.remaining);
  const presets=[['pomodoro',t('pomodoro')],['long',t('longMode')],['custom',t('customMode')]];
  const sessions=state.sessions.filter(s=>s.type==='focus');const mins=sessions.reduce((sum,s)=>sum+(Number(s.minutes)||0),0);
  return `${pageHeader(t('focusTitle'),t('focusIntro'))}<div class="focus-layout"><article class="card timer-card"><div class="timer-mode">${presets.map(([id,label])=>`<button data-action="timer-mode" data-mode="${id}" class="${f.mode===id?'selected':''}">${safe(label)}</button>`).join('')}</div><div class="timer-display" id="timerDisplay">${formatTime(remaining)}</div><p class="timer-caption" id="timerCaption">${safe(t(f.phase==='work'?'work':'break'))}</p><div class="timer-actions"><button class="btn" data-action="timer-toggle">${safe(f.running?t('pause'):f.paused?t('resume'):t('start'))}</button><button class="btn secondary" data-action="timer-reset">${safe(t('reset'))}</button></div><div class="timer-settings"><label>${safe(t('workLength'))}<input class="input" type="number" min="1" max="180" value="${f.customWork}" data-focus-setting="customWork"></label><label>${safe(t('breakLength'))}<input class="input" type="number" min="1" max="60" value="${f.customRest}" data-focus-setting="customRest"></label></div></article><aside><article class="card"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('todayGoal'))}</h2></div></div><div class="metric-value"><strong>${todaySessions().reduce((s,x)=>s+(Number(x.minutes)||0),0)}</strong><small>${safe(t('minutes'))}</small></div><div class="progress-track"><div class="progress-fill" style="width:${Math.min(100,todaySessions().reduce((s,x)=>s+(Number(x.minutes)||0),0)/state.goal*100)}%"></div></div><p class="page-subtitle">${sessions.length} ${safe(t('completedSessions'))} · ${mins} ${safe(t('minutes'))}</p></article><div class="evidence-note" style="margin-top:13px">${safe(t('focusIntro'))}</div></aside></div>`;
}
function chooseFocusMode(mode) {
  if(state.focus.running)stopTimer(false);const f=state.focus;f.mode=mode;f.phase='work';f.remaining=secondsFor(mode,'work',f.customWork,f.customRest);f.paused=false;render();
}
function toggleTimer() {
  const f=state.focus;
  if(f.running){clearInterval(f.timer);f.running=false;f.paused=true;render();return;}
  if(f.remaining<=0)f.remaining=secondsFor(f.mode,f.phase,f.customWork,f.customRest);
  if(f.phase==='work'&&!f.startedAt)f.startedAt=Date.now();
  f.running=true;f.paused=false;
  f.timer=setInterval(async()=>{
    f.remaining--;
    const display=$('#timerDisplay');if(display)display.textContent=formatTime(f.remaining);
    if(f.remaining<=0){clearInterval(f.timer);f.running=false;
      if(f.phase==='work'){
        const minutes=f.mode==='custom'?f.customWork:(f.mode==='pomodoro'?25:50);
        const session={id:uid(),type:'focus',startedAt:new Date((f.startedAt||Date.now())-minutes*60000).toISOString(),completedAt:new Date().toISOString(),minutes};
        await DB.put('sessions',session);state.sessions.push(session);f.phase='break';f.remaining=secondsFor(f.mode,'break',f.customWork,f.customRest);f.startedAt=null;toast(t('timerDone'));updateBadges();
      }else{f.phase='work';f.remaining=secondsFor(f.mode,'work',f.customWork,f.customRest);toast(t('startStudy'));}
      f.paused=false;render();
    }
  },1000);render();
}
function stopTimer(reset=true) {
  clearInterval(state.focus.timer);state.focus.running=false;state.focus.paused=false;
  if(reset){state.focus.phase='work';state.focus.remaining=secondsFor(state.focus.mode,'work',state.focus.customWork,state.focus.customRest);state.focus.startedAt=null;render();}
}

function renderStats() {
  const stats=aggregateStats(state.cards,state.sessions,state.reviews);
  const week=stats.weekly;const max=Math.max(1,...week.map(d=>d.minutes));
  const bars=week.map(d=>`<div class="chart-col"><i class="${d.minutes?'':'low'}" style="height:${Math.max(3,d.minutes/max*130)}px"></i><span>${safe(d.label)}</span></div>`).join('');
  const subjects=stats.subjects.map(s=>`<div class="table-row"><span>${safe(s.subject)}</span><small>${s.cards} ${safe(t('cardsLabel'))}</small><span class="pill">${s.attempts?Math.round(s.correct/s.attempts*100):0}%</span></div>`).join('');
  const recent=state.reviews.slice().sort((a,b)=>Date.parse(b.reviewedAt)-Date.parse(a.reviewedAt)).slice(0,8).map(r=>{const card=state.cards.find(c=>c.id===r.cardId);return `<div class="table-row"><span>${safe(card?.question||t('card'))}</span><small>${new Intl.DateTimeFormat(state.lang==='ar'?'ar':'en',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(r.reviewedAt))}</small><span class="pill" style="${r.correct?'':'background:#fbe9e5;color:#a74e40'}">${safe(r.correct?t('correctShort'):t('incorrectShort'))}</span></div>`;}).join('');
  return `${pageHeader(t('statsTitle'),t('statsIntro'))}<div class="grid stat-cards">${metricCard(t('totalCards'),stats.totalCards,t('cardsLabel'),'▤')}${metricCard(t('cardsDue'),stats.due,t('dueLabel'),'↻')}${metricCard(t('accuracy'),`${stats.accuracy}%`,`${stats.answered} ${t('attempts')}`,'✓')}${metricCard(t('focusTime'),`${week.reduce((s,d)=>s+d.minutes,0)}`,t('minutes'),'◷')}</div><div class="grid" style="grid-template-columns:1.2fr .8fr;margin-top:16px"><article class="card chart-card"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('recentActivity'))}</h2><p>${safe(t('weeklyHint'))}</p></div></div><div class="chart-bars">${bars}</div></article><article class="card"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('bySubject'))}</h2></div></div><div class="table-list">${subjects||`<p class="page-subtitle">${safe(t('noData'))}</p>`}</div></article></div><article class="card" style="margin-top:16px"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('reviewHistory'))}</h2></div></div><div class="table-list">${recent||`<p class="page-subtitle">${safe(t('noData'))}</p>`}</div></article><p class="evidence-note" style="margin-top:15px">${safe(t('evidenceCaveat'))}</p>`;
}

async function addSubject() {
  const name=$('#subjectName')?.value.trim();if(!name)return;
  if(state.subjects.some(s=>s.name.toLowerCase()===name.toLowerCase())){toast(t('noResults'),'error');return;}
  const colors=['#477c69','#eabf68','#7598bc','#ed866c','#8878aa'];const subject={id:uid(),name,color:colors[state.subjects.length%colors.length],createdAt:new Date().toISOString()};await DB.put('subjects',subject);state.subjects.push(subject);render();toast(t('saved'));
}
function renderSubjects() {
  const rows=state.subjects.map(s=>{const count=state.cards.filter(c=>c.subject===s.name).length;return `<article class="card deck-card"><span class="subject-color" style="--dot:${safe(s.color)}">◈</span><div class="deck-info"><strong>${safe(s.name)}</strong><small>${count} ${safe(t('cardsLabel'))}</small></div><button class="mini-icon" data-action="delete-subject" data-id="${safe(s.id)}" aria-label="${safe(t('deleteSubject'))}">×</button></article>`;}).join('');
  return `${pageHeader(t('subjectsTitle'),t('subjectsIntro'))}<article class="card" style="margin-bottom:16px"><form id="subjectForm" class="inline-form"><input class="input" id="subjectName" required maxlength="70" placeholder="${safe(t('subjectName'))}"><button class="btn">＋ ${safe(t('addSubject'))}</button></form></article><div class="deck-list">${rows||`<article class="card empty-state" style="grid-column:1/-1"><div class="empty-illustration">◈</div><h3>${safe(t('noSubjects'))}</h3><p>${safe(t('subjectsIntro'))}</p></article>`}</div>`;
}
function earnedBadges() {
  const days=new Set(state.sessions.map(s=>dateKey(s.completedAt||s.startedAt)));
  const focusSessions=state.sessions.filter(s=>s.type==='focus').length;
  const quizzes=state.reviews.some(r=>r.source==='quiz');
  return [state.reviews.length>=1,state.reviews.length>=10,focusSessions>=1,state.cards.length>=10,days.size>=3,quizzes];
}
async function updateBadges() {
  const earned=earnedBadges();const ids=['first','ten','focus','cards','streak','quiz'];
  for(let i=0;i<earned.length;i++)if(earned[i]&&!state.achievements.some(a=>a.id===ids[i])){const badge={id:ids[i],unlockedAt:new Date().toISOString()};await DB.put('achievements',badge);state.achievements.push(badge);}
}
function renderAchievements() {
  const badges=[['first','✦','badgeFirst','badgeHintFirst'],['ten','10','badgeTen','badgeHintTen'],['focus','◷','badgeFocus','badgeHintFocus'],['cards','▤','badgeCards','badgeHintCards'],['streak','↗','badgeStreak','badgeHintStreak'],['quiz','✓','badgeQuiz','badgeHintQuiz']];
  const earned=earnedBadges();const xp=state.reviews.length*5+state.sessions.length*15+state.cards.length*2;const level=Math.max(1,Math.floor(xp/100)+1);const weeklyDone=state.reviews.filter(r=>Date.now()-Date.parse(r.reviewedAt)<7*86400000).length;
  return `${pageHeader(t('achievementsTitle'),t('achievementsIntro'))}<div class="grid stat-cards">${metricCard(t('xpPoints'),xp,t('levelName')+` ${level}`,'✦')}${metricCard(t('weeklyChallenge'),`${Math.min(weeklyDone,20)} / 20`,t('weeklyChallengeHint'),'◎')}</div><div class="section-heading"><div><h2>${safe(t('achievementsTitle'))}</h2></div></div><div class="grid achievement-grid">${badges.map((b,i)=>`<article class="card achievement ${earned[i]?'unlocked':''}"><span class="achievement-icon">${b[1]}</span><strong>${safe(t(b[2]))}</strong><small>${safe(t(b[3]))}</small>${earned[i]?`<span class="pill">✓</span>`:''}</article>`).join('')}</div><p class="page-subtitle" style="margin-top:14px">${safe(t('achievementsIntro'))}</p>`;
}
function renderMore() {
  const ids=['assistant','subjects','achievements','stats','settings'];
  return `${pageHeader(t('moreWays'),t('assistantIntro'))}<div class="grid game-grid">${ids.map(id=>{const item=NAV.find(n=>n.id===id);return `<button class="card game-tile" data-nav="${id}"><span class="game-emoji">${item.icon}</span><span><h3>${safe(t(item.key))}</h3><p>${safe(id==='assistant'?t('assistantIntro'):id==='subjects'?t('subjectsIntro'):id==='settings'?t('settingsIntro'):t('statsIntro'))}</p></span><span class="pill">${safe(t('open'))}</span></button>`;}).join('')}</div>`;
}

function renderSettings() {
  return `${pageHeader(t('settingsTitle'),t('settingsIntro'))}<div class="grid settings-grid"><article class="card"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('appearance'))}</h2></div></div><div class="setting-row"><div class="setting-copy"><strong>${safe(t('darkMode'))}</strong><small>${state.theme==='dark'?'On':'Off'}</small></div><button class="switch" role="switch" aria-checked="${state.theme==='dark'}" data-action="toggle-theme"></button></div><div class="setting-row"><div class="setting-copy"><strong>${safe(t('language'))}</strong><small>${state.lang==='ar'?'العربية':'English'}</small></div><button class="btn secondary small" data-action="toggle-language">${state.lang==='ar'?'EN':'عربي'}</button></div><div class="setting-row"><div class="setting-copy"><strong>${safe(t('dailyTarget'))}</strong><small>${state.goal} ${safe(t('minutes'))}</small></div><input class="input" id="goalInput" type="number" min="5" max="600" value="${state.goal}" style="width:82px"></div></article><article class="card"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('dataTitle'))}</h2></div></div><p class="page-subtitle">${safe(t('localStorage'))}</p><button class="btn secondary" data-action="export">↓ ${safe(t('exportData'))}</button><button class="btn secondary" data-action="pick-import" style="margin-inline-start:6px">↑ ${safe(t('importData'))}</button><input id="importFile" type="file" accept="application/json,.json" hidden><p class="page-subtitle">${safe(t('importWarning'))}</p><div class="divider"></div><button class="btn danger small" data-action="reset-data">${safe(t('resetData'))}</button></article><article class="card" style="grid-column:1/-1"><div class="section-heading" style="margin-top:0"><div><h2>${safe(t('about'))}</h2></div></div><p class="page-subtitle">MEMORA · Learn Smarter. Remember Longer. — ${safe(t('version'))}</p><div class="evidence-note">${safe(t('evidenceCaveat'))}</div><p class="page-subtitle" style="margin-top:12px">${safe(navigator.onLine?t('installHint'):t('offline'))}</p></article></div>`;
}

function render() {
  renderNav();
  const view=$('#view');
  const pages={home:renderHome,cards:renderCards,assistant:renderAssistant,games:renderGames,quizzes:renderQuizzes,focus:renderFocus,stats:renderStats,subjects:renderSubjects,achievements:renderAchievements,settings:renderSettings,review:renderReview,more:renderMore};
  view.innerHTML=(pages[state.section]||renderHome)();
  document.title=`${({home:t('home'),cards:t('cards'),assistant:t('assistant'),games:t('games'),quizzes:t('quizzes'),focus:t('focus'),stats:t('stats'),subjects:t('subjects'),achievements:t('achievements'),settings:t('settings')})[state.section]||'MEMORA'} — MEMORA`;
  if(state.section==='subjects')$('#subjectForm')?.addEventListener('submit',e=>{e.preventDefault();addSubject();});
  if(state.section==='assistant')$('#organizeLesson')?.addEventListener('click',()=>{
    const text=$('#lessonText').value.trim();if(text.length<25){toast(t('noText'),'error');return;}
    state.assistantDrafts=makeDraftCards(text);render();
  });
  if(state.section==='quiz'&&state.quiz&&!state.quiz.answered)$('#quizTextForm')?.addEventListener('submit',e=>{e.preventDefault();answerQuiz($('#quizTextAnswer').value);});
  if(state.section==='games'&&state.game?.type==='sequence'&&!state.game.showing)$('#sequenceForm')?.addEventListener('submit',e=>{e.preventDefault();submitGameAnswer($('#sequenceAnswer').value);});
  if(state.section==='games'&&(state.game?.type==='number'||state.game?.type==='words')&&!state.game.showing)$('#recallForm')?.addEventListener('submit',e=>{e.preventDefault();submitGameAnswer($('#recallAnswer').value);});
  if(state.section==='games'&&state.game?.type==='quick'&&state.game.result===undefined)$('#quickForm')?.addEventListener('submit',e=>{e.preventDefault();submitGameAnswer($('#quickAnswer').value);});
  $('#importFile')?.addEventListener('change',handleImportFile);
}

function toast(message,kind='') {
  const node=document.createElement('div');node.className=`toast ${kind}`;node.textContent=message;$('#toastRegion').append(node);setTimeout(()=>node.remove(),3000);
}
function go(section) {
  if(section==='home'&&state.section==='review')state.reviewQueue=[];
  state.section=section;render();window.scrollTo({top:0,behavior:'smooth'});
}
async function deleteSubject(id) {
  const subject=state.subjects.find(s=>s.id===id);if(!subject)return;
  await DB.remove('subjects',id);state.subjects=state.subjects.filter(s=>s.id!==id);
  for(const card of state.cards.filter(c=>c.subject===subject.name)){card.subject='';await DB.put('cards',card);}
  await loadAll();render();toast(t('deleted'));
}
async function handleImportFile(event) {
  const file=event.target.files?.[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(!confirm(t('importWarning')))return;await DB.importAll(data);await loadAll();closeModal();toast(t('imported'));go('home');}
  catch(error){toast(error.message||t('useBackup'),'error');}
  finally{event.target.value='';}
}
async function exportBackup() {
  try{const backup=await DB.exportAll();const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`memora-backup-${dateKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(t('exported'));}
  catch(error){toast(error.message||t('error'),'error');}
}
function saveAssistantDrafts() {
  if(!state.assistantDrafts.length)return;
  const subject='';const now=new Date();
  Promise.all(state.assistantDrafts.map(d=>DB.put('cards',createCard({...d,subject,type:'qa'},now)))).then(async()=>{state.assistantDrafts=[];await loadAll();toast(t('saved'));go('cards');}).catch(e=>toast(e.message,'error'));
}

$('#sideNav').addEventListener('click',event=>{const button=event.target.closest('[data-nav]');if(button)go(button.dataset.nav);});
$('#mobileNav').addEventListener('click',event=>{const button=event.target.closest('[data-nav]');if(button)go(button.dataset.nav);});
$('#view').addEventListener('click',async event=>{
  const nav=event.target.closest('[data-nav]');if(nav){go(nav.dataset.nav);return;}
  const el=event.target.closest('[data-action]');if(!el)return;
  const {action,id,rating,game,quiz,mode,index,answer}=el.dataset;
  if(action==='new-card')renderCardForm();
  else if(action==='edit-card'){const card=state.cards.find(c=>c.id===id);if(card)renderCardForm(card);}
  else if(action==='delete-card'){if(confirm(t('deleteConfirm'))){await deleteCard(id);await loadAll();render();toast(t('deleted'));}}
  else if(action==='start-review'){startReview();if(state.reviewQueue.length)go('review');}
  else if(action==='flip-card'||action==='reveal'){state.reviewRevealed=true;render();}
  else if(action==='rate'){await rateReview(rating);}
  else if(action==='launch-game')setupLevel(game);
  else if(action==='begin-game')beginGame(game,$('#gameLevel')?.value);
  else if(action==='exit-game'){state.game=null;render();}
  else if(action==='retry-game'){const old=state.game;beginGame(old.type,old.level);}
  else if(action==='match-tile'){
    const g=state.game;if(!g||g.lock)return;const tile=g.tiles[Number(index)];if(!tile||tile.matched||tile.open)return;tile.open=true;
    const opened=g.tiles.filter(t=>t.open&&!t.matched);if(opened.length===2){g.moves++;if(opened[0].symbol===opened[1].symbol){opened.forEach(t=>{t.matched=true;t.open=false;});if(g.tiles.every(t=>t.matched))g.done=true;}else{g.lock=true;setTimeout(()=>{opened.forEach(t=>t.open=false);g.lock=false;render();},700);}}
    render();
  } else if(action==='visual-tile'){const g=state.game;if(g&&!g.showing){const i=Number(index);g.user[i]=!g.user[i];render();}}
  else if(action==='check-visual'){const g=state.game;g.result=g.cells.every((v,i)=>v===g.user[i]);render();}
  else if(action==='start-quiz')startQuiz(quiz)
  else if(action==='quiz-answer')answerQuiz(answer)
  else if(action==='next-quiz'){state.quiz.index++;state.quiz.answered=false;state.quiz.selected=null;render();}
  else if(action==='finish-quiz'){state.quiz=null;state.section='quizzes';render();}
  else if(action==='timer-mode')chooseFocusMode(mode)
  else if(action==='timer-toggle')toggleTimer()
  else if(action==='timer-reset')stopTimer(true)
  else if(action==='delete-subject')deleteSubject(id)
  else if(action==='toggle-theme'){state.theme=state.theme==='dark'?'light':'dark';localStorage.setItem('memora.theme',state.theme);setDocumentLanguage();render();}
  else if(action==='toggle-language'){state.lang=state.lang==='ar'?'en':'ar';localStorage.setItem('memora.lang',state.lang);setDocumentLanguage();render();}
  else if(action==='export')exportBackup()
  else if(action==='pick-import')$('#importFile')?.click()
  else if(action==='reset-data'){if(confirm(t('resetConfirm'))){for(const name of DB.storeNames)await DB.clearStore(name);state.cards=[];state.subjects=[];state.sessions=[];state.reviews=[];state.achievements=[];render();toast(t('deleted'));}}
  else if(action==='save-drafts')saveAssistantDrafts()
  else if(action==='close-modal')closeModal();
});
$('#view').addEventListener('submit',event=>{
  if(event.target.id==='quizTextForm'){event.preventDefault();answerQuiz($('#quizTextAnswer').value);}
  if(event.target.id==='sequenceForm'){event.preventDefault();submitGameAnswer($('#sequenceAnswer').value);}
  if(event.target.id==='recallForm'){event.preventDefault();submitGameAnswer($('#recallAnswer').value);}
  if(event.target.id==='quickForm'){event.preventDefault();submitGameAnswer($('#quickAnswer').value);}
});
$('#view').addEventListener('input',event=>{
  if(event.target.id==='cardSearch'||event.target.id==='subjectFilter'){const selection=event.target.selectionStart;render();const fresh=event.target.id==='cardSearch'?$('#cardSearch'):$('#subjectFilter');if(fresh){fresh.focus();if(selection!==null&&fresh.setSelectionRange)fresh.setSelectionRange(selection,selection);}}
  if(event.target.id==='goalInput'){const value=Math.max(5,Math.min(600,Number(event.target.value)||25));state.goal=value;localStorage.setItem('memora.goal',String(value));}
  if(event.target.dataset.focusSetting){state.focus[event.target.dataset.focusSetting]=Math.max(1,Number(event.target.value)||1);if(state.focus.mode==='custom'&&!state.focus.running){state.focus.remaining=secondsFor('custom','work',state.focus.customWork,state.focus.customRest);}}
});
$('#languageToggle').addEventListener('click',()=>{$('[data-action="toggle-language"]')?document.querySelector('[data-action="toggle-language"]').click():(state.lang=state.lang==='ar'?'en':'ar',localStorage.setItem('memora.lang',state.lang),setDocumentLanguage(),render());});
$('#themeToggle').addEventListener('click',()=>{state.theme=state.theme==='dark'?'light':'dark';localStorage.setItem('memora.theme',state.theme);setDocumentLanguage();render();});
$('#openSettings').addEventListener('click',()=>go('settings'));
$('#modal').addEventListener('click',event=>{if(event.target===$('#modal')){closeModal();return;}const action=event.target.closest('[data-action]');if(!action)return;if(action.dataset.action==='close-modal')closeModal();if(action.dataset.action==='begin-game')beginGame(action.dataset.game,$('#gameLevel')?.value);});
window.addEventListener('online',()=>toast(t('online')));
window.addEventListener('offline',()=>toast(t('offline')));
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();window.deferredInstallPrompt=event;});

async function init() {
  try {
    await loadAll();await updateBadges();setDocumentLanguage();render();
    if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('/sw.js').catch(error=>console.warn('Service worker registration failed',error));
  } catch(error) {
    console.error('MEMORA initialization failed',error);
    $('#view').innerHTML=`<article class="card empty-state"><div class="empty-illustration">!</div><h1>${safe(t('error'))}</h1><p>${safe(error.message)}</p></article>`;
  }
}
init();
