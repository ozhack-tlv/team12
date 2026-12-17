// Personal plans: every goal type asks its own questions and builds a different plan.
// Pure functions. Nothing here is financial advice, and no amounts are invented: everything comes from the user's own answers.
import { getLesson } from "./catalog";
import { addDays, localDate } from "./game";
import type { State } from "./store";

export type GoalType = "trip" | "device" | "study" | "emergency" | "custom" | "bank" | "job" | "payslip" | "invest" | "budget";
export type Field = { key: string; label: string; kind: "text" | "number" | "date" | "choice"; options?: string[]; placeholder?: string; optional?: boolean; hint?: string };
export type PlanData = { id: string; type: GoalType; answers: Record<string, string>; saved: number; steps: Record<string, 1>; created: string; history?: { at: number; amount: number; total: number }[] };
type Kind = "saving" | "guide" | "budget";
export type GoalDef = { label: string; short: string; kind: Kind; fields: Field[]; savedLabel?: string };

const INCOME = ["קבועה (משכורת או דמי כיס)", "מזדמנת (עבודות פה ושם)", "אין לי עדיין הכנסה"];
const savingFields = (what: string, ph: string, targetLabel: string): Field[] => [
  { key: "what", label: what, kind: "text", placeholder: ph },
  { key: "target", label: targetLabel, kind: "number", hint: "הסכום שאתם מעריכים, אפשר לעדכן אחר כך" },
  { key: "saved", label: "כמה כבר חסכתם?", kind: "number", optional: true },
  { key: "date", label: "עד מתי?", kind: "date" },
  { key: "income", label: "איזו הכנסה יש לכם?", kind: "choice", options: INCOME },
  { key: "capacity", label: "כמה בערך אפשר לשים בצד בכל חודש?", kind: "number", optional: true, hint: "אם לא בטוחים, אפשר להשאיר ריק" },
];

export const GOALS: Record<GoalType, GoalDef> = {
  trip: { label: "חיסכון לטיול", short: "טיול", kind: "saving", fields: [{ ...savingFields("", "", "")[0], label: "לאן מתכננים לטוס?", placeholder: "למשל: יוון עם חברים" }, ...savingFields("", "", "מה התקציב המשוער לטיול?").slice(1)] },
  device: { label: "קניית טלפון או מחשב", short: "מכשיר", kind: "saving", fields: savingFields("מה רוצים לקנות?", "למשל: מחשב נייד ללימודים", "כמה המכשיר עולה?") },
  study: { label: "חיסכון ללימודים", short: "לימודים", kind: "saving", fields: savingFields("לאיזה מסלול לימודים?", "למשל: שנה ראשונה באוניברסיטה", "כמה צפויות לעלות ההוצאות?") },
  emergency: { label: "יצירת קרן חירום", short: "קרן חירום", kind: "saving", fields: savingFields("מה הקרן מכסה?", "למשל: תיקונים והוצאות בלתי צפויות", "מה גודל הקרן שתרצו?") },
  custom: { label: "מטרה אישית", short: "מטרה אישית", kind: "saving", fields: savingFields("מהי המטרה?", "מה שתרצו", "כמה כסף היא דורשת?") },
  bank: { label: "פתיחת חשבון בנק ראשון", short: "חשבון בנק", kind: "guide", fields: [
    { key: "age", label: "באיזה גיל אתם?", kind: "choice", options: ["15–16", "17", "18 ומעלה"] },
    { key: "income", label: "יש לכם הכנסה שתיכנס לחשבון?", kind: "choice", options: ["כן, קבועה", "לפעמים", "עוד לא"] },
    { key: "use", label: "מה הכי חשוב לכם בחשבון?", kind: "choice", options: ["עלות נמוכה", "אפליקציה נוחה", "כרטיס לתשלומים", "חיסכון"] },
  ] },
  job: { label: "התחלת עבודה ראשונה", short: "עבודה ראשונה", kind: "guide", fields: [
    { key: "stage", label: "איפה אתם?", kind: "choice", options: ["מחפשים עבודה", "קיבלתי הצעה", "כבר התחלתי לעבוד"] },
    { key: "type", label: "איזו עבודה?", kind: "choice", options: ["שכיר/ה במקום עבודה", "מזדמנת (משמרות, שיעורים פרטיים)", "עוד לא יודעים"] },
    { key: "age", label: "באיזה גיל אתם?", kind: "choice", options: ["15–16", "17", "18 ומעלה"] },
  ] },
  payslip: { label: "הבנת תלוש משכורת", short: "תלוש", kind: "guide", fields: [
    { key: "have", label: "יש לכם תלוש ביד?", kind: "choice", options: ["כן", "עוד לא, אבל צפוי", "לא"] },
    { key: "confusing", label: "מה הכי מבלבל?", kind: "choice", options: ["ברוטו מול נטו", "הניכויים", "פנסיה וזכויות", "שעות ושכר"] },
  ] },
  invest: { label: "היכרות עם עולם ההשקעות", short: "השקעות", kind: "guide", fields: [
    { key: "level", label: "כמה אתם מכירים את התחום?", kind: "choice", options: ["כמעט לא", "שמעתי מושגים", "מבינים את הבסיס"] },
    { key: "why", label: "מה מעניין אתכם?", kind: "choice", options: ["להבין איך זה עובד", "שהכסף יצמח לאורך זמן", "למה מניות עולות ויורדות"] },
    { key: "buffer", label: "יש לכם כסף בצד לחירום?", kind: "choice", options: ["כן", "קצת", "לא"] },
  ] },
  budget: { label: "ניהול תקציב אישי", short: "תקציב", kind: "budget", savedLabel: "כמה הוצאתם החודש עד עכשיו?", fields: [
    { key: "income", label: "כמה כסף נכנס אליכם בחודש?", kind: "number" },
    { key: "fixed", label: "כמה ההוצאות הקבועות שלכם? (תחבורה, מנויים, טלפון)", kind: "number", optional: true },
    { key: "save", label: "כמה הייתם רוצים לשים בצד בחודש?", kind: "number", optional: true },
  ] },
};
export const GOAL_ORDER: GoalType[] = ["trip", "device", "study", "bank", "job", "payslip", "invest", "budget", "emergency", "custom"];

export type PlanStep = { id: string; text: string; lesson?: string };
export type Computed = {
  title: string; kind: Kind; status: "ok" | "warn" | "info";
  metrics: { label: string; value: string }[]; progress?: { pct: number; label: string };
  notes: string[]; adjustments: string[]; steps: PlanStep[]; lessons: string[];
};

const num = (v: string | undefined) => { const n = parseFloat((v ?? "").replace(/[^\d.]/g, "")); return Number.isFinite(n) ? n : 0; };
const ils = (n: number) => `₪${Math.round(n).toLocaleString("he-IL")}`;
const monthsBetween = (from: string, to: string) => Math.max(0, (new Date(to).getTime() - new Date(from).getTime()) / (30.44 * 86_400_000));
const fmtDate = (d: string) => new Date(d).toLocaleDateString("he-IL", { month: "long", year: "numeric" });

const TIPS: Record<string, string[]> = {
  trip: ["קבעו הפקדה קבועה ביום שהכסף נכנס, לפני שמוציאים.", "שמרו כרית להוצאות שלא תכננתם בטיול, ואל תתכננו על הקצה.", "השוו מחירים של טיסה ולינה מוקדם. מחירים משתנים, ולכן כדאי לבדוק כמה פעמים."],
  device: ["בדקו אם באמת צריך את הדגם החדש ביותר: מה ההבדל בין דגם קודם לבין מה שאתם צריכים?", "המתינו לפחות 24 שעות לפני רכישה גדולה.", "בדקו תנאי אחריות והחזרה לפני שקונים, ולא אחרי."],
  study: ["בדקו מה כלול בעלות: שכר לימוד, חומרים, מגורים ותחבורה.", "בדקו אילו מלגות והטבות קיימות בגוף הרשמי של המוסד.", "תכננו לאורך שנים, גם סכום קטן קבוע מצטבר."],
  emergency: ["קרן חירום צריכה להיות זמינה ולא מושקעת בסיכון.", "שמרו אותה בנפרד מהכסף השוטף כדי שלא תיבלע.", "אחרי שימוש בקרן, חזרו להשלים אותה."],
  custom: ["הגדירו תאריך ברור. מטרה בלי תאריך נוטה להידחות.", "פצלו למטרות ביניים קטנות, כך רואים התקדמות."],
};
/** A short learning path per goal, in a sensible order. Existing lessons only. */
export const PATHS: Record<string, string[]> = {
  trip: ["budget", "saving-goal", "money-abroad", "cards-fees", "needs-wants"],
  device: ["needs-wants", "saving-goal", "smart-shopping", "online-shopping", "subscriptions"],
  study: ["income-expenses", "budget", "saving-goal", "interest", "credit-debt"],
  emergency: ["pension-emergency", "budget", "saving-goal", "interest", "inflation"],
  custom: ["saving-goal", "budget", "needs-wants"],
  budget: ["income-expenses", "budget", "needs-wants", "subscriptions"],
};

function savingPlan(p: PlanData, def: GoalDef, today: string): Computed {
  const a = p.answers; const target = num(a.target); const saved = p.saved; const cap = num(a.capacity);
  const left = Math.max(0, target - saved); const months = a.date ? monthsBetween(today, a.date) : 0;
  const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  const notes: string[] = []; const adj: string[] = []; let status: Computed["status"] = "ok";
  const need = months >= 1 ? left / Math.ceil(months) : left;
  const metrics = [{ label: "יעד", value: ils(target) }, { label: "נחסך", value: ils(saved) }, { label: "נשאר לחסוך", value: ils(left) }];
  if (left <= 0 && target > 0) { notes.push("הגעתם ליעד. כל הכבוד על ההתמדה. אפשר לעדכן יעד חדש או להשתמש בכסף למטרה שלשמה חסכתם."); }
  else if (!a.date || a.date < today || months < 1) {
    status = "warn"; notes.push("תאריך היעד קרוב מדי או כבר עבר, ולכן אי אפשר לפרוס את הסכום. כדאי לקבוע תאריך חדש.");
    adj.push(cap > 0 ? `עם ${ils(cap)} בחודש תגיעו ליעד בערך ב-${fmtDate(addDays(today, Math.ceil((left / cap) * 30.44)))}.` : "עדכנו תאריך מאוחר יותר ונחשב מחדש.");
  } else {
    metrics.push({ label: "יעד חיסכון חודשי", value: ils(need) }, { label: "תאריך יעד", value: fmtDate(a.date) });
    if (a.income?.startsWith("אין") && cap <= 0) { status = "warn"; notes.push("כרגע אין הכנסה, ולכן התוכנית תלויה בהכנסה עתידית. עבודה ראשונה או דמי כיס קבועים יהפכו אותה לריאלית."); adj.push("כדאי לעבור על שיעור העבודה הראשונה ולבדוק זכויות לפני שמתחילים."); }
    else if (cap > 0 && need > cap) {
      status = "warn"; notes.push(`היעד החודשי (${ils(need)}) גבוה ממה שציינתם שאפשר לחסוך (${ils(cap)}). כך התוכנית אינה ריאלית כרגע.`);
      adj.push(`להאריך את התאריך: עם ${ils(cap)} בחודש תגיעו ל-${fmtDate(addDays(today, Math.ceil((left / cap) * 30.44)))}.`);
      adj.push(`להקטין את היעד: עד תאריך היעד אפשר להגיע לכ-${ils(saved + cap * Math.floor(months))}.`);
      adj.push("להגדיל הכנסה או להקטין הוצאה אחת קבועה, ולבדוק את זה בתקציב.");
    } else if (cap > 0) notes.push(`היעד החודשי נמצא בתוך מה שציינתם (${ils(cap)}). אפשר להתחיל.`);
    if (a.income?.startsWith("מזדמנת")) adj.push("בהכנסה לא קבועה, עדיף להפריש אחוז קבוע מכל הכנסה שנכנסת במקום סכום קבוע בחודש.");
  }
  const tips = TIPS[p.type] ?? [];
  const lessons = PATHS[p.type] ?? [];
  return { title: a.what?.trim() || def.label, kind: "saving", status, metrics, progress: { pct, label: `${ils(saved)} מתוך ${ils(target)}` }, notes, adjustments: adj, steps: tips.map((t, i) => ({ id: `t${i}`, text: t })), lessons };
}

function guideSteps(p: PlanData): { steps: PlanStep[]; notes: string[]; status: Computed["status"] } {
  const a = p.answers; const steps: PlanStep[] = []; const notes: string[] = [];
  if (p.type === "bank") {
    if (a.age !== "18 ומעלה") notes.push("לקטינים יש לרוב תנאים מיוחדים, כמו הסכמת הורה. בדקו את התנאים בבנק עצמו לפני שמגיעים.");
    steps.push({ id: "s1", text: "הבינו מה חשבון בנק נותן ומה הוא עולה", lesson: "first-bank" }, { id: "s2", text: "ההבדל בין חיוב מיידי לאשראי, ומה עמלות", lesson: "cards-fees" });
    steps.push({ id: "s3", text: a.use === "עלות נמוכה" ? "השוו עמלות בין בנקים (בנתוני הדוגמה) לפני שבוחרים" : "בדקו איזה שירות חשוב לכם ובאיזה בנק הוא קיים" });
    steps.push({ id: "s4", text: "הכינו מסמכים: תעודה מזהה ואישור הורה אם צריך. בדקו בבנק מה נדרש." }, { id: "s5", text: "למדו להעביר כסף ולבדוק תנועות", lesson: "transfers" });
    if (a.income !== "עוד לא") steps.push({ id: "s6", text: "הבינו מה מגיע לחשבון מהמשכורת", lesson: "payslip" });
  } else if (p.type === "job") {
    if (a.age === "15–16") notes.push("לבני נוער מתחת ל-16 יש מגבלות על עבודה. בדקו בגוף רשמי אם והיכן מותר לכם לעבוד, ובאילו שעות.");
    const stage = a.stage ?? "";
    steps.push({ id: "j1", text: "הכירו את הזכויות שלכם כעובדים צעירים", lesson: "first-job" });
    if (!stage.startsWith("כבר")) steps.push({ id: "j2", text: "לפני שחותמים: בקשו הסכם או הודעה בכתב על תנאי העבודה, ובדקו שכר לשעה ושעות." });
    steps.push({ id: "j3", text: "למדו מה זה טופס 101 ומתי ממלאים אותו", lesson: "form-101" }, { id: "j4", text: "למדו לקרוא תלוש משכורת", lesson: "payslip" });
    if (a.type?.startsWith("מזדמנת")) steps.push({ id: "j5", text: "בעבודה מזדמנת, בקשו תלוש או אישור על התשלום ושמרו תיעוד של השעות." });
    steps.push({ id: "j6", text: "הבינו מיסים ותיאום מס", lesson: "taxes" }, { id: "j7", text: "הבינו מה זו פנסיה וקרן חירום", lesson: "pension-emergency" });
  } else if (p.type === "payslip") {
    const c = a.confusing;
    steps.push({ id: "p1", text: "ההבדל בין ברוטו לנטו, והשורות בתלוש", lesson: "payslip" });
    if (c === "הניכויים") steps.push({ id: "p2", text: "מיסים, ביטוח לאומי ובריאות: מה כל ניכוי אומר", lesson: "taxes" });
    if (c === "פנסיה וזכויות") steps.push({ id: "p2", text: "פנסיה, הפרשות וקרן חירום", lesson: "pension-emergency" });
    if (c === "שעות ושכר") steps.push({ id: "p2", text: "בדקו שעות, שכר שעתי וזכויות נוער", lesson: "first-job" });
    steps.push({ id: "p3", text: "תרגלו בתלוש לדוגמה והחיפוש אחר טעויות בו (בשיעור על התלוש)" }, { id: "p4", text: "תרגלו מילוי טופס 101 עם נתונים בדויים", lesson: "form-101" });
    if (a.have === "לא") notes.push("אם עובדים ואין תלוש, כדאי לבדוק זכויות ולשאול את המעסיק. מי שמקבל תשלום מסודר בדרך כלל מקבל תלוש.");
  } else if (p.type === "invest") {
    if (a.buffer === "לא") notes.push("לפני השקעה, חשוב שיהיה כסף נגיש לחירום. כדאי להתחיל מקרן חירום קטנה.");
    notes.push("השקעה היא סיכון, וגם קטינים כפופים למגבלות. כאן לומדים להבין, לא מקבלים המלצה על נייר ערך.");
    steps.push({ id: "i1", text: "חיסכון מול השקעה: מה ההבדל", lesson: "save-vs-invest" });
    if (a.level !== "מבינים את הבסיס") steps.push({ id: "i2", text: "ריבית ואינפלציה: למה כסף מאבד ערך", lesson: "inflation" });
    steps.push({ id: "i3", text: "מניות ואג״ח, ולמה מחירים משתנים", lesson: "stocks-bonds" }, { id: "i4", text: "סיכון ותנודתיות, כולל הפסדים", lesson: "risk-return" }, { id: "i5", text: "פיזור, עמלות ומיסים", lesson: "diversification" });
    if (a.why === "למה מניות עולות ויורדות") steps.push({ id: "i6", text: "שאלו את Before AI למה מחיר מניה זז, וקבלו מקורות" });
  }
  return { steps, notes, status: notes.length && p.type === "invest" && p.answers.buffer === "לא" ? "warn" : "info" };
}

function budgetPlan(p: PlanData): Computed {
  const income = num(p.answers.income), fixed = num(p.answers.fixed), save = num(p.answers.save), spent = p.saved;
  const free = income - fixed - save;
  const notes: string[] = []; const adj: string[] = []; let status: Computed["status"] = "ok";
  if (free < 0) { status = "warn"; notes.push("ההוצאות הקבועות ועוד החיסכון שרציתם גדולים מההכנסה. כרגע התקציב אינו מאוזן."); adj.push("להקטין את סכום החיסכון החודשי בשלב ראשון."); adj.push("לבדוק הוצאה קבועה אחת שאפשר לצמצם, כמו מנוי שלא משתמשים בו."); adj.push("לבדוק אם אפשר להגדיל הכנסה."); }
  else notes.push(`אחרי הוצאות קבועות וחיסכון נשאר לכם סכום לשימוש חופשי בחודש. כלל אצבע נפוץ הוא לחלק בין צרכים, רצונות וחיסכון, אבל כל אחד מתאים אותו לעצמו.`);
  const pctSpent = free > 0 ? Math.min(100, Math.round((spent / free) * 100)) : 0;
  if (free > 0 && spent > free) { status = "warn"; adj.push("הוצאתם החודש יותר מהסכום החופשי. הבינו מה גרם לזה ובדקו אם אפשר להקטין בשבוע הקרוב."); }
  return { title: "תקציב חודשי", kind: "budget", status, metrics: [{ label: "הכנסה", value: ils(income) }, { label: "פנוי לשימוש חופשי", value: ils(Math.max(0, free)) }, { label: "חיסכון חודשי", value: ils(save) }],
    progress: free > 0 ? { pct: pctSpent, label: `${ils(spent)} הוצאו מתוך ${ils(free)}` } : undefined, notes, adjustments: adj,
    steps: [{ id: "b1", text: "עברו על ההוצאות של החודש שעבר וסווגו צורך או רצון" }, { id: "b2", text: "הפרישו את החיסכון ביום שהכסף נכנס" }, { id: "b3", text: "בדקו מנויים והוצאות קטנות שחוזרות" }], lessons: PATHS.budget };
}

export function computePlan(p: PlanData, now: number): Computed {
  const def = GOALS[p.type]; const today = localDate(now);
  if (def.kind === "saving") return savingPlan(p, def, today);
  if (def.kind === "budget") return budgetPlan(p);
  const g = guideSteps(p);
  const lessons = g.steps.map((s) => s.lesson).filter((x): x is string => !!x);
  return { title: def.label, kind: "guide", status: g.status, metrics: [], notes: g.notes, adjustments: [], steps: g.steps, lessons: [...new Set(lessons)] };
}

/** Plan-level progress for guide plans: a step counts when its lesson is finished or the user ticked it. */
export function stepDone(s: State, p: PlanData, st: PlanStep) { return !!p.steps[st.id] || (!!st.lesson && !!s.done[st.lesson]); }
export function planPct(s: State, p: PlanData, c: Computed) {
  if (c.progress) return c.progress.pct;
  if (!c.steps.length) return 0;
  return Math.round((c.steps.filter((st) => stepDone(s, p, st)).length / c.steps.length) * 100);
}
export const lessonTitle = (id: string) => getLesson(id)?.title ?? id;

export function validate(type: GoalType, a: Record<string, string>): string | null {
  for (const f of GOALS[type].fields) {
    if (f.optional) continue;
    const v = (a[f.key] ?? "").trim();
    if (!v) return `חסר: ${f.label.replace(/\?$/, "")}`;
    if (f.kind === "number" && !(num(v) > 0)) return `הזינו סכום חיובי: ${f.label.replace(/\?$/, "")}`;
    if (f.kind === "date" && v < localDate()) return "תאריך היעד חייב להיות בעתיד";
  }
  return null;
}
