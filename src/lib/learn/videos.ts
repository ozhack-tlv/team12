// "דקה של כסף": short animated explainers (original, built with HTML/CSS/SVG, with Hebrew captions, no audio required).
// Every number is an illustration computed here, and is labelled as such on screen.
import { growth, realValue } from "@/lib/ai/finance";
import type { Interest } from "./types";

export type Tone = "sage" | "clay" | "gold" | "sky";
export type Visual =
  | { v: "stat"; big: string; small: string }
  | { v: "bars"; items: { label: string; value: number; show?: string; tone?: Tone }[] }
  | { v: "line"; series: { label: string; pts: number[]; tone: Tone }[] }
  | { v: "flow"; nodes: string[] }
  | { v: "vs"; left: { title: string; lines: string[] }; right: { title: string; lines: string[] } };
export type Scene = { sec: number; caption: string; visual: Visual };
export type Video = {
  id: string; title: string; lesson: string; interests: Interest[]; concepts: string[]; keywords: string[];
  scenes: Scene[]; example?: boolean;
  q: { prompt: string; options: string[]; answer: number; explain: string };
  sources: { title: string; publisher: string; url: string }[];
};
export const videoSeconds = (v: Video) => v.scenes.reduce((a, s) => a + s.sec, 0);

const BOI = { title: "בנק ישראל: אתר הבית", publisher: "בנק ישראל", url: "https://www.boi.org.il" };
const CBS = { title: "הלשכה המרכזית לסטטיסטיקה: מדד המחירים לצרכן", publisher: "הלמ״ס", url: "https://www.cbs.gov.il" };
const ISA = { title: "רשות ניירות ערך: אתר הבית", publisher: "רשות ניירות ערך", url: "https://www.isa.gov.il" };
const GOV = { title: "gov.il: שירותי ממשלה וזכויות צרכן", publisher: "ממשלת ישראל", url: "https://www.gov.il" };

const infl = (y: number) => Math.round(realValue(100, 4, y));
const dep = (y: number) => Math.round(realValue(100 * Math.pow(1.02, y), 4, y));
const start = growth({ initial: 0, monthly: 200, years: 30 }, { name: "a", rate: 5 }).final;
const late = growth({ initial: 0, monthly: 200, years: 20 }, { name: "b", rate: 5 }).final;
const g = (years: number) => growth({ initial: 0, monthly: 200, years }, { name: "x", rate: 5 }).points.map(Math.round);
const everyThird = <T,>(a: T[]) => a.filter((_, i) => i % 3 === 0);
const earlyPts = everyThird(g(30));
const latePts = everyThird([...Array(10).fill(0), ...g(20)]);
const one = -50; const five = Math.round((one + 4 * 5) / 5);

export const VIDEOS: Video[] = [
  {
    id: "inflation-bank", title: "למה כסף שמונח בבנק יכול לאבד מערכו?", lesson: "inflation", interests: ["save"], concepts: ["inflation"], example: true,
    keywords: ["אינפלציה", "כסף בבנק", "פיקדון", "ריבית ריאלית", "אובדן ערך"],
    scenes: [
      { sec: 8, caption: "יש לכם 100 ₪ בפיקדון. אחרי שנה יש לכם יותר. אז למה זה לא תמיד ״ריווחתם״?", visual: { v: "stat", big: "100 ₪ → 102 ₪", small: "פיקדון עם ריבית של 2% בשנה (דוגמה)" } },
      { sec: 10, caption: "באותה שנה המחירים עלו ב-4%. מה שעלה 100 ₪ עולה עכשיו 104 ₪.", visual: { v: "vs", left: { title: "הכסף שלכם", lines: ["102 ₪"] }, right: { title: "אותו סל קניות", lines: ["104 ₪"] } } },
      { sec: 12, caption: "הכסף גדל במספרים (נומינלי), אבל הוא קונה פחות (ריאלי). כך הערך שלו יורד עם השנים.", visual: { v: "line", series: [{ label: "ערך ריאלי בפיקדון 2%", pts: [0, 1, 2, 3, 4, 5].map(dep), tone: "sage" }, { label: "ערך ריאלי בלי ריבית", pts: [0, 1, 2, 3, 4, 5].map(infl), tone: "clay" }] } },
      { sec: 10, caption: `אחרי 5 שנים, בדוגמה הזו, כוח הקנייה של ה-100 ₪ יורד לכ-${dep(5)} ₪. ריבית נמוכה מהאינפלציה אומרת הפסד ריאלי.`, visual: { v: "bars", items: [{ label: "בלי ריבית", value: infl(5), tone: "clay" }, { label: "ריבית 2%", value: dep(5), tone: "sage" }, { label: "ההתחלה", value: 100, tone: "sky" }] } },
      { sec: 8, caption: "למחשבה: מתי חיסכון בטוח עדיין הגיוני, גם אם הריבית נמוכה מהאינפלציה?", visual: { v: "stat", big: "?", small: "כסף שצריך בקרוב, קרן חירום" } },
    ],
    q: { prompt: "פיקדון עם ריבית של 2% בשנה, בזמן שהמחירים עולים ב-4%. מה קרה לכוח הקנייה?", options: ["הוא עלה, כי היתרה גדלה", "הוא ירד, כי המחירים עלו מהר מהריבית", "לא השתנה, כי הריבית מכסה הכול"], answer: 1, explain: "היתרה גדלה במספרים, אבל המחירים עלו יותר, ולכן הכסף קונה פחות." },
    sources: [CBS, BOI],
  },
  {
    id: "bank-profit", title: "איך בנקים באמת מרוויחים כסף?", lesson: "first-bank", interests: ["bank"], concepts: ["fees", "interest"], example: true,
    keywords: ["איך בנקים מרוויחים", "ריבית", "עמלות", "מרווח", "בנק"],
    scenes: [
      { sec: 8, caption: "הבנק לא ״שומר״ את הכסף שלכם בכספת. אז איך הוא מרוויח?", visual: { v: "stat", big: "?", small: "מאיפה מגיע הרווח של בנק" } },
      { sec: 11, caption: "אנשים מפקידים כסף ומקבלים ריבית נמוכה. הבנק מלווה אותו לאחרים בריבית גבוהה יותר.", visual: { v: "flow", nodes: ["מפקידים", "הבנק", "לווים"] } },
      { sec: 11, caption: "ההפרש בין הריבית שגובים על הלוואות לריבית שמשלמים על פיקדונות הוא המרווח. זה מקור הרווח המרכזי.", visual: { v: "bars", items: [{ label: "ריבית על פיקדון", value: 2, show: "נמוכה", tone: "sage" }, { label: "ריבית על הלוואה", value: 7, show: "גבוהה", tone: "clay" }] } },
      { sec: 9, caption: "יש גם עמלות על פעולות, וגם עמלה שחנויות משלמות כשמשלמים בכרטיס. המספרים בגרף הם להמחשה בלבד.", visual: { v: "flow", nodes: ["עמלות פעולה", "עמלות כרטיסים", "מרווח ריבית"] } },
      { sec: 8, caption: "למחשבה: איך הידיעה הזו משנה את הדרך שבה אתם בוחרים חשבון?", visual: { v: "stat", big: "?", small: "בודקים עמלות וריבית, לא רק פרסום" } },
    ],
    q: { prompt: "למה ריבית ההלוואה בבנק גבוהה מריבית הפיקדון?", options: ["כי כך הבנק מכסה עלויות, סיכון ורווח מהפער ביניהן", "כי החוק מחייב שהן יהיו שונות", "כי הלוואות פחות מסוכנות מפיקדונות"], answer: 0, explain: "הפער מממן את פעילות הבנק, מכסה סיכון של לווים שלא יחזירו, ויוצר רווח." },
    sources: [BOI],
  },
  {
    id: "stock-falls", title: "למה מניה יכולה לרדת גם כשהחברה מצליחה?", lesson: "stocks-bonds", interests: ["invest"], concepts: ["stocks"],
    keywords: ["מניה יורדת", "ציפיות", "דוח רווחים", "למה מניה יורדת", "מחיר מניה"],
    scenes: [
      { sec: 8, caption: "חברה מפרסמת רווחים שיא. והמניה? יורדת.", visual: { v: "stat", big: "רווחים ↑  מחיר ↓", small: "זה קורה, ויש לזה הסבר" } },
      { sec: 11, caption: "מחיר מניה משקף מה שמשקיעים מצפים לעתיד, לא רק מה שקרה. הציפיות כבר ״בתוך המחיר״.", visual: { v: "bars", items: [{ label: "ציפייה", value: 100, tone: "gold" }, { label: "בפועל", value: 85, tone: "sage" }] } },
      { sec: 11, caption: "אם התוצאות טובות אבל פחות ממה שציפו, זו אכזבה. אז המחיר יכול לרדת.", visual: { v: "vs", left: { title: "צפו ל-100", lines: ["קיבלו 85", "אכזבה"] }, right: { title: "צפו ל-70", lines: ["קיבלו 85", "הפתעה"] } } },
      { sec: 9, caption: "וזו הסיבה ש״חברה מצליחה״ אינה בהכרח ״השקעה מוצלחת״: גם המחיר ששילמתם קובע.", visual: { v: "flow", nodes: ["חברה טובה", "מחיר גבוה מדי", "תשואה חלשה"] } },
      { sec: 8, caption: "למחשבה: מה עוד, חוץ מדוחות, משפיע על ציפיות משקיעים?", visual: { v: "stat", big: "?", small: "ריבית, תחרות, חדשות" } },
    ],
    q: { prompt: "הרווחים של חברה עלו, והמניה ירדה. ההסבר הסביר ביותר:", options: ["הרווחים היו נמוכים מהציפיות של המשקיעים", "מחיר מניה לא קשור לרווחים", "חייבת להיות טעות בדוח"], answer: 0, explain: "המחיר משקף ציפיות. אכזבה ביחס אליהן יכולה להוריד אותו גם ברווחים טובים." },
    sources: [ISA],
  },
  {
    id: "deal-1plus1", title: "למה מבצע של 1+1 לא תמיד משתלם?", lesson: "smart-shopping", interests: ["shop"], concepts: ["deals"],
    keywords: ["מבצע", "1+1", "מבצעים", "הנחה", "קנייה חכמה"],
    scenes: [
      { sec: 8, caption: "״קנו אחד וקבלו אחד חינם!״ נשמע כמו הצלחה. אבל מה באמת קורה?", visual: { v: "stat", big: "1+1", small: "מבצע קלאסי" } },
      { sec: 11, caption: "מבצע חוסך כסף רק אם הייתם קונים את שני המוצרים בכל מקרה.", visual: { v: "vs", left: { title: "צריכים 2", lines: ["המבצע חוסך"] }, right: { title: "צריכים 1", lines: ["מוציאים על מה שלא צריך"] } } },
      { sec: 11, caption: "מה שחשוב הוא כמה כסף יצא מהכיס בסך הכול, לא כמה ״הנחה״ הוצגה.", visual: { v: "bars", items: [{ label: "בלי מבצע, קונים רק מה שצריך", value: 40, tone: "sage" }, { label: "מבצע, קונים כפול", value: 60, tone: "clay" }] } },
      { sec: 9, caption: "לפני שקונים: צריך את זה בכל מקרה? מה המחיר ליחידה? האם יתקלקל לפני שנשתמש?", visual: { v: "flow", nodes: ["צורך אמיתי?", "מחיר ליחידה", "ישמש בזמן?"] } },
      { sec: 8, caption: "למחשבה: מתי מבצע כן משתלם לכם?", visual: { v: "stat", big: "?", small: "כשזה כבר ברשימה" } },
    ],
    q: { prompt: "מבצע 1+1 על מוצר שאתם צריכים רק ממנו אחד. איך כדאי לבדוק אם משתלם?", options: ["לבדוק את סך ההוצאה ואם צריך את היחידה השנייה", "לקנות, כי אי אפשר לפספס הנחה", "להשוות רק את אחוז ההנחה בשלט"], answer: 0, explain: "המבצע משתלם כשהוא חוסך כסף על משהו שהייתם קונים בכל מקרה." },
    sources: [GOV],
  },
  {
    id: "compound-time", title: "איך ריבית דריבית עובדת לאורך זמן?", lesson: "long-term", interests: ["save", "invest"], concepts: ["compound", "long-term"], example: true,
    keywords: ["ריבית דריבית", "להתחיל מוקדם", "זמן", "חיסכון לטווח ארוך"],
    scenes: [
      { sec: 8, caption: "שני חברים חוסכים אותו סכום בחודש. אחד מתחיל 10 שנים לפני השני. מי יגיע רחוק יותר?", visual: { v: "stat", big: "200 ₪ בחודש", small: "אותו סכום, זמן שונה" } },
      { sec: 11, caption: "בריבית דריבית, גם הרווח עצמו מרוויח. ככל שיש יותר שנים, האפקט גדל.", visual: { v: "line", series: [{ label: "30 שנה", pts: earlyPts, tone: "sage" }, { label: "20 שנה (התחלה אחרי 10 שנים)", pts: latePts, tone: "gold" }] } },
      { sec: 12, caption: `בדוגמה (5% בשנה, להמחשה בלבד): ${Math.round(start).toLocaleString("he-IL")} ₪ לעומת ${Math.round(late).toLocaleString("he-IL")} ₪. העשר שנים הראשונות עושות את ההבדל.`, visual: { v: "bars", items: [{ label: "30 שנה", value: Math.round(start), tone: "sage" }, { label: "20 שנה", value: Math.round(late), tone: "gold" }] } },
      { sec: 9, caption: "בפועל התשואות משתנות משנה לשנה ואינן מובטחות. העיקרון הוא זמן והתמדה, לא ודאות.", visual: { v: "flow", nodes: ["להתחיל מוקדם", "להתמיד", "תשואה לא מובטחת"] } },
      { sec: 8, caption: "למחשבה: מה אפשר להתחיל לחסוך כבר עכשיו, גם בסכום קטן?", visual: { v: "stat", big: "?", small: "הרגל חשוב מסכום" } },
    ],
    q: { prompt: "מה ההסבר המרכזי לכך שמי שהתחיל מוקדם מגיע לסכום גבוה בהרבה?", options: ["יותר זמן לצמיחה שמצטברת על צמיחה קודמת", "הוא קיבל ריבית גבוהה יותר", "הוא הפקיד סכום חודשי גדול יותר"], answer: 0, explain: "בריבית דריבית הזמן הוא הגורם המכפיל." },
    sources: [BOI],
  },
  {
    id: "diversify", title: "למה פיזור השקעות חשוב?", lesson: "diversification", interests: ["invest"], concepts: ["diversification"], example: true,
    keywords: ["פיזור", "פיזור השקעות", "לא לשים הכל בסל אחד", "סיכון"],
    scenes: [
      { sec: 8, caption: "אתם משקיעים בחברה אחת שאתם אוהבים. מה יקרה אם היא נכשלת?", visual: { v: "stat", big: "-50%", small: "החברה היחידה נופלת (דוגמה)" } },
      { sec: 11, caption: "עכשיו אותו סכום מחולק בין 5 חברות. אחת נופלת ב-50%, והאחרות עולות ב-5% (דוגמה).", visual: { v: "flow", nodes: ["חברה 1: -50%", "חברות 2–5: +5%", "התיק כולו"] } },
      { sec: 11, caption: `התוצאה בדוגמה: ירידה של ${Math.abs(five)}% בתיק המפוזר, לעומת 50% בחברה בודדת.`, visual: { v: "bars", items: [{ label: "חברה אחת", value: Math.abs(one), show: `${one}%`, tone: "clay" }, { label: "5 חברות", value: Math.abs(five), show: `${five}%`, tone: "sage" }] } },
      { sec: 9, caption: "פיזור מקטין את התלות בחברה אחת, אבל לא מבטל את הסיכון כשכל השוק יורד.", visual: { v: "vs", left: { title: "מה פיזור עושה", lines: ["מקטין תלות בחברה אחת"] }, right: { title: "מה הוא לא עושה", lines: ["לא מבטיח רווח", "לא מבטל סיכון שוק"] } } },
      { sec: 8, caption: "למחשבה: האם שלוש חברות מאותו ענף הן באמת פיזור?", visual: { v: "stat", big: "?", small: "גורמי סיכון משותפים" } },
    ],
    q: { prompt: "מה פיזור השקעות לא יכול לעשות?", options: ["לבטל את הסיכון שכל השוק יירד", "להקטין תלות בחברה אחת", "לצמצם את השפעת כישלון של חברה בודדת"], answer: 0, explain: "פיזור מקטין סיכון ספציפי, לא סיכון שוק כללי." },
    sources: [ISA],
  },
  {
    id: "credit-card", title: "מה באמת קורה כשמשלמים באשראי?", lesson: "cards-fees", interests: ["bank"], concepts: ["debit-credit"],
    keywords: ["אשראי", "כרטיס אשראי", "תשלום באשראי", "דביט", "חיוב"],
    scenes: [
      { sec: 8, caption: "מעבירים כרטיס בחנות והמוצר שלכם. אבל הכסף לא עבר עדיין. אז מה קרה?", visual: { v: "stat", big: "הכסף עוד לא זז", small: "אבל כבר נוצר חוב" } },
      { sec: 11, caption: "הגוף שהנפיק את הכרטיס משלם לחנות עכשיו, ואתם חייבים לו. החוב נגבה בחיוב הבא.", visual: { v: "flow", nodes: ["אתם מעבירים כרטיס", "חברת האשראי משלמת לחנות", "אתם משלמים בתאריך החיוב"] } },
      { sec: 11, caption: "אם משלמים את החיוב במלואו, בדרך כלל לא משלמים ריבית. אם לא, נוצרת ריבית על החוב.", visual: { v: "vs", left: { title: "משלמים הכול", lines: ["בלי ריבית על החוב"] }, right: { title: "משלמים חלק", lines: ["החוב נשאר", "ריבית נוספת"] } } },
      { sec: 9, caption: "כרטיס חיוב מיידי (דביט) מוריד את הכסף מהחשבון מיד. אשראי דוחה את התשלום, ולכן קל להוציא יותר.", visual: { v: "vs", left: { title: "דביט", lines: ["יורד מיד", "קל לעקוב"] }, right: { title: "אשראי", lines: ["נדחה", "דורש משמעת"] } } },
      { sec: 8, caption: "למחשבה: איך תעקבו אחרי ההוצאות שעוד לא חויבו?", visual: { v: "stat", big: "?", small: "" } },
    ],
    q: { prompt: "מה הסיכון המרכזי בתשלום באשראי?", options: ["קל להוציא יותר ממה שיש, ולצבור חוב עם ריבית", "אי אפשר לבטל עסקה", "הכרטיס לא מתקבל בחנויות"], answer: 0, explain: "הדחייה מקשה לראות את ההוצאה האמיתית, וחוב שלא משולם במלואו צובר ריבית." },
    sources: [BOI],
  },
  {
    id: "rich-vs-look", title: "מה ההבדל בין להיות עשיר לבין להיראות עשיר?", lesson: "needs-wants", interests: ["save", "shop"], concepts: ["needs-wants"],
    keywords: ["עשיר", "להיראות עשיר", "צרכנות", "סטטוס", "קניות מיותרות"],
    scenes: [
      { sec: 8, caption: "מכונית חדשה, בגדי מותג, חופשות. נראה כמו עושר. אבל מה זה באמת?", visual: { v: "stat", big: "נראה ≠ יש", small: "" } },
      { sec: 11, caption: "עושר הוא מה שנשאר אחרי ההוצאות: חיסכון, נכסים ויכולת לבחור. להיראות עשיר זה הוצאה.", visual: { v: "vs", left: { title: "נראה עשיר", lines: ["הוצאות גבוהות", "מעט חיסכון"] }, right: { title: "עשיר באמת", lines: ["חיסכון שגדל", "חופש לבחור"] } } },
      { sec: 11, caption: "כסף שהוצאתם על להרשים כבר לא עובד בשבילכם. כסף שנשאר ונחסך ממשיך לצמוח.", visual: { v: "bars", items: [{ label: "הוצאה על מראה", value: 20, tone: "clay" }, { label: "כסף שנחסך", value: 80, tone: "sage" }] } },
      { sec: 9, caption: "זה לא אומר לוותר על הכול, אלא לשאול: אני קונה בשביל עצמי או בשביל התגובה של אחרים?", visual: { v: "flow", nodes: ["צורך", "רצון", "הרשמת אחרים"] } },
      { sec: 8, caption: "למחשבה: מה הייתם בוחרים להרוויח, חופש או מראה?", visual: { v: "stat", big: "?", small: "" } },
    ],
    q: { prompt: "מה מבדיל בין עושר אמיתי למראה של עושר?", options: ["עושר הוא מה שנשאר ונצבר, מראה הוא מה שהוצא", "עושר נמדד בכמות הרכישות", "אין הבדל"], answer: 0, explain: "מראה הוא הוצאה. עושר הוא נכסים וחיסכון שנשארים." },
    sources: [],
  },
  {
    id: "first-salary", title: "מה עושים כשמקבלים משכורת ראשונה?", lesson: "payslip", interests: ["work"], concepts: ["gross-net", "payslip"],
    keywords: ["משכורת ראשונה", "תלוש", "ברוטו נטו", "עבודה ראשונה"],
    scenes: [
      { sec: 8, caption: "המשכורת הראשונה נכנסת. והסכום קטן ממה שחישבתם. מה קרה?", visual: { v: "stat", big: "ברוטו ≠ נטו", small: "" } },
      { sec: 11, caption: "ברוטו הוא הסכום שנקבע לפני ניכויים. נטו הוא מה שמגיע לחשבון אחרי ניכויים כמו מס וביטוח.", visual: { v: "flow", nodes: ["ברוטו", "ניכויים", "נטו בחשבון"] } },
      { sec: 11, caption: "בנוער רבים מהניכויים נמוכים או אפסיים, אבל חשוב לקרוא את התלוש ולבדוק כל שורה.", visual: { v: "flow", nodes: ["בדקו שעות", "בדקו שכר לשעה", "בדקו ניכויים"] } },
      { sec: 9, caption: "אחרי שהכסף נכנס: מפרידים חלק לחיסכון, חלק להוצאות ידועות וחלק לשימוש חופשי.", visual: { v: "bars", items: [{ label: "חיסכון", value: 30, tone: "sage" }, { label: "הוצאות ידועות", value: 40, tone: "sky" }, { label: "חופשי", value: 30, tone: "gold" }] } },
      { sec: 8, caption: "למחשבה: איזה חלוקה מתאימה לכם? (הגרף הוא דוגמה להמחשה)", visual: { v: "stat", big: "?", small: "" } },
    ],
    q: { prompt: "קיבלתם תלוש והסכום בבנק נמוך מהברוטו. מה הצעד הנכון?", options: ["לבדוק בתלוש מה הניכויים ושעות העבודה", "להניח שיש טעות ולדרוש את ההפרש", "להתעלם, כי התלוש לא חשוב"], answer: 0, explain: "הפער בין ברוטו לנטו נובע בדרך כלל מניכויים, והתלוש מסביר אותם." },
    sources: [GOV],
  },
  {
    id: "buy-triggers", title: "איך חברות גורמות לנו לקנות דברים שאנחנו לא צריכים?", lesson: "online-shopping", interests: ["shop"], concepts: ["deals", "consumer-rights"],
    keywords: ["פרסום", "שיווק", "קניות מיותרות", "לחץ למכור", "נותרו רק"],
    scenes: [
      { sec: 8, caption: "״נשארו רק 2 במלאי!״. פתאום הכול דחוף. האם באמת?", visual: { v: "stat", big: "רק היום!", small: "" } },
      { sec: 11, caption: "חברות משתמשות בלחץ זמן, מחסור, ״כולם קונים״ ומחיר מעוגן שגורם למחיר האמיתי להיראות זול.", visual: { v: "flow", nodes: ["מחסור", "לחץ זמן", "כולם קונים"] } },
      { sec: 11, caption: "הטריקים האלה עובדים כי הם מפעילים רגש. ההחלטה נקבעת לפני שחשבנו.", visual: { v: "vs", left: { title: "החלטה מרגש", lines: ["מהר", "מתחרטים"] }, right: { title: "החלטה מחושבת", lines: ["מחכים", "בודקים צורך"] } } },
      { sec: 9, caption: "כלי פשוט: מחכים 24 שעות. אם עדיין רוצים וצריכים, קונים.", visual: { v: "flow", nodes: ["רואים", "מחכים 24 שעות", "מחליטים"] } },
      { sec: 8, caption: "למחשבה: איזה טריק זיהיתם לאחרונה בקנייה שלכם?", visual: { v: "stat", big: "?", small: "" } },
    ],
    q: { prompt: "מה המטרה של הודעות כמו ״נשארו רק 2 במלאי״?", options: ["ליצור דחיפות שתמנע מכם לחשוב", "לעדכן על מלאי אמיתי בלבד", "לעזור להשוות מחירים"], answer: 0, explain: "לחץ וחוסר מעודדים החלטה מהירה ורגשית." },
    sources: [GOV],
  },
];

export const getVideo = (id: string) => VIDEOS.find((v) => v.id === id);
export const videosOfLesson = (lessonId: string) => VIDEOS.filter((v) => v.lesson === lessonId);
