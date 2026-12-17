"use client";
import { useMemo, useState } from "react";
import { ils, ils2 } from "@/lib/learn/format";
import { Card, LineChart, Note, NumField, Range, Seg, Stat } from "./ui";

export function Inflation() {
  const [amount, setAmount] = useState(100); const [years, setYears] = useState(10); const [rate, setRate] = useState(3);
  const future = amount * Math.pow(1 + rate / 100, years);
  const power = amount / Math.pow(1 + rate / 100, years);
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">כמה שווה הכסף שלכם בעוד כמה שנים?</h3>
      <NumField label="סכום" value={amount} onChange={setAmount} suffix="₪" />
      <Range label="כמה שנים" value={years} min={1} max={30} onChange={setYears} format={(v) => `${v} שנים`} />
      <Range label="אינפלציה שנתית (מספר לדוגמה)" value={rate} min={0} max={10} step={0.5} onChange={setRate} format={(v) => `${v}%`} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label={`מה שעולה ${ils(amount)} היום יעלה בעוד ${years} שנים`} value={ils(future)} />
        <Stat label={`${ils(amount)} בעוד ${years} שנים יקנו כמו היום`} value={ils(power)} tone="text-clay" />
      </div>
      <Note>האחוז כאן הוא דוגמה לצורכי למידה. את האינפלציה בפועל מפרסמת הלמ״ס.</Note>
    </Card>
  );
}

const WAGE_PCT = [{ v: 0, l: "עד 15", p: 70 }, { v: 16, l: "16", p: 75 }, { v: 17, l: "17", p: 82 }, { v: 18, l: "18 ומעלה", p: 100 }];
export function Wage() {
  const [age, setAge] = useState<number | null>(null);
  const a = age ?? 16;
  const bucket = a >= 18 ? 18 : a === 17 ? 17 : a === 16 ? 16 : 0;
  const pct = WAGE_PCT.find((x) => x.v === bucket)!.p;
  const [base, setBase] = useState(30); const [hours, setHours] = useState(15);
  const hourly = (base * pct) / 100; const monthly = hourly * hours * 4.33;
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">כמה אמורים לשלם לי לשעה?</h3>
      <div><p className="mb-2 text-sm text-ink-2">הגיל שלכם</p><Seg value={bucket} onChange={setAge} options={WAGE_PCT.map((x) => ({ v: x.v, l: x.l }))} /></div>
      <NumField label="שכר המינימום המלא לשעה (לבדוק באתר משרד העבודה)" value={base} onChange={setBase} suffix="₪ לשעה" step={0.01} hint="הערך שמוצג הוא להדגמה בלבד. הכניסו את הערך העדכני מהאתר הרשמי." />
      <Range label="שעות עבודה בשבוע" value={hours} min={1} max={40} onChange={setHours} format={(v) => `${v} שעות`} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="אחוז משכר המינימום" value={`${pct}%`} />
        <Stat label="שכר מינימום לשעה לגילכם" value={ils2(hourly)} />
        <Stat label="ברוטו חודשי משוער" value={ils(monthly)} />
      </div>
      <Note>החישוב הוא הערכה לפני ניכויים (ברוטו). הסכום שיגיע לחשבון (נטו) יהיה בדרך כלל נמוך יותר. האחוזים לפי כל זכות ועשויים להתעדכן.</Note>
    </Card>
  );
}

export function Budget() {
  const [income, setIncome] = useState(1500); const [food, setFood] = useState(300); const [fun, setFun] = useState(400); const [transport, setTransport] = useState(150); const [subs, setSubs] = useState(60); const [save, setSave] = useState(200);
  const spend = food + fun + transport + subs + save; const left = income - spend;
  const rows = [["אוכל בחוץ", food, "#5f8a76"], ["בילויים וקניות", fun, "#c2724f"], ["תחבורה", transport, "#5b7fa6"], ["מנויים", subs, "#b89553"], ["חיסכון", save, "#1f2125"]] as const;
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">נסו תקציב חודשי</h3>
      <Range label="הכנסה חודשית" value={income} max={6000} step={50} onChange={setIncome} format={ils} />
      <Range label="אוכל בחוץ" value={food} max={2000} step={10} onChange={setFood} format={ils} />
      <Range label="בילויים וקניות" value={fun} max={2000} step={10} onChange={setFun} format={ils} />
      <Range label="תחבורה" value={transport} max={1000} step={10} onChange={setTransport} format={ils} />
      <Range label="מנויים" value={subs} max={400} step={5} onChange={setSubs} format={ils} />
      <Range label="חיסכון" value={save} max={2000} step={10} onChange={setSave} format={ils} />
      <div>
        <div className="flex h-3 overflow-hidden rounded-full bg-sand">{rows.map(([l, v, c]) => <div key={l} style={{ width: `${Math.max((v / Math.max(income, spend)) * 100, 0)}%`, background: c }} title={l} className="transition-all duration-500" />)}</div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">{rows.map(([l, , c]) => <span key={l} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: c }} />{l}</span>)}</div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2"><Stat label="נשאר בסוף החודש" value={ils(left)} tone={left < 0 ? "text-clay" : "text-sage"} /><Stat label="חיסכון שנתי בקצב הזה" value={ils(save * 12)} /></div>
      {left < 0 && <p role="alert" className="rounded-2xl bg-[#f7e7e0] p-4 text-sm text-[#7d3d24]">ההוצאות גבוהות מההכנסה ב-{ils(-left)}. כדאי להקטין סעיף אחד או שניים.</p>}
    </Card>
  );
}

export function Goal() {
  const [goal, setGoal] = useState(2500); const [have, setHave] = useState(300); const [months, setMonths] = useState(8);
  const need = Math.max(goal - have, 0); const monthly = need / months;
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">כמה צריך לחסוך בחודש?</h3>
      <Range label="יעד (למשל טיול)" value={goal} min={200} max={10000} step={100} onChange={setGoal} format={ils} />
      <Range label="כבר חסכתי" value={have} max={goal} step={50} onChange={setHave} format={ils} />
      <Range label="בעוד כמה חודשים" value={months} min={1} max={24} onChange={setMonths} format={(v) => `${v} חודשים`} />
      <div className="grid gap-3 sm:grid-cols-2"><Stat label="צריך לחסוך בחודש" value={ils(monthly)} /><Stat label="נשאר לחסוך" value={ils(need)} /></div>
    </Card>
  );
}

export function UnitPrice() {
  const [unit, setUnit] = useState<"g" | "ml" | "pcs">("g");
  const [pa, setPa] = useState(10); const [qa, setQa] = useState(500); const [pb, setPb] = useState(18); const [qb, setQb] = useState(1000);
  const per = (p: number, q: number) => (q > 0 ? (p / q) * (unit === "pcs" ? 1 : 100) : 0);
  const a = per(pa, qa), b = per(pb, qb); const label = unit === "pcs" ? "ליחידה" : unit === "g" ? "ל-100 גרם" : "ל-100 מ״ל";
  const win = a === b ? null : a < b ? "A" : "B";
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">איזה מוצר זול יותר באמת?</h3>
      <Seg value={unit} onChange={setUnit} options={[{ v: "g", l: "גרם" }, { v: "ml", l: "מ״ל" }, { v: "pcs", l: "יחידות" }]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-2xl bg-canvas p-4"><p className="text-sm font-medium">מוצר א׳</p><NumField label="מחיר" value={pa} onChange={setPa} suffix="₪" step={0.1} /><NumField label="כמות" value={qa} onChange={setQa} /></div>
        <div className="space-y-3 rounded-2xl bg-canvas p-4"><p className="text-sm font-medium">מוצר ב׳</p><NumField label="מחיר" value={pb} onChange={setPb} suffix="₪" step={0.1} /><NumField label="כמות" value={qb} onChange={setQb} /></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2"><Stat label={`מוצר א׳ ${label}`} value={ils2(a)} tone={win === "A" ? "text-sage" : ""} /><Stat label={`מוצר ב׳ ${label}`} value={ils2(b)} tone={win === "B" ? "text-sage" : ""} /></div>
      {win && <p role="status" className="text-sm text-ink-2">מוצר {win === "A" ? "א׳" : "ב׳"} זול יותר {label}. ההפרש הוא {ils2(Math.abs(a - b))}.</p>}
    </Card>
  );
}

export function Subs() {
  const [items, setItems] = useState([{ n: "סטרימינג", p: 40, on: true }, { n: "מוזיקה", p: 20, on: true }, { n: "אפליקציה", p: 15, on: true }]);
  const total = items.filter((i) => i.on).reduce((a, i) => a + i.p, 0);
  return (
    <Card className="space-y-4">
      <h3 className="font-medium">כמה המנויים שלכם עולים בשנה?</h3>
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-3">
          <input type="checkbox" checked={it.on} onChange={() => setItems((s) => s.map((x, k) => (k === i ? { ...x, on: !x.on } : x)))} aria-label={`פעיל: ${it.n}`} className="h-5 w-5 accent-black" />
          <input value={it.n} onChange={(e) => setItems((s) => s.map((x, k) => (k === i ? { ...x, n: e.target.value } : x)))} aria-label="שם" className="min-w-0 flex-1 rounded-xl border border-hair bg-white/80 px-3 py-2 text-sm outline-none focus:border-graphite" />
          <div className="flex w-28 items-center gap-1 rounded-xl border border-hair bg-white/80 px-3"><input type="number" min={0} value={it.p} onChange={(e) => setItems((s) => s.map((x, k) => (k === i ? { ...x, p: +e.target.value || 0 } : x)))} aria-label="מחיר" className="w-full bg-transparent py-2 text-sm outline-none" /><span className="text-xs text-mute">₪</span></div>
        </div>
      ))}
      <button type="button" onClick={() => setItems((s) => [...s, { n: "מנוי חדש", p: 20, on: true }])} className="text-sm underline underline-offset-4">הוספת מנוי</button>
      <div className="grid gap-3 sm:grid-cols-2"><Stat label="בחודש" value={ils(total)} /><Stat label="בשנה" value={ils(total * 12)} tone="text-clay" /></div>
    </Card>
  );
}

export function Compound() {
  const [start, setStart] = useState(1000); const [monthly, setMonthly] = useState(100); const [rate, setRate] = useState(4); const [years, setYears] = useState(10);
  const data = useMemo(() => {
    const r = rate / 100 / 12; const comp: number[] = [start]; const simple: number[] = [start]; const dep: number[] = [start];
    let c = start, simpleInterest = 0, d = start;
    for (let m = 1; m <= years * 12; m++) {
      c = c * (1 + r) + monthly; d += monthly; simpleInterest += r * d; // interest on deposits only, never on past interest
      if (m % 12 === 0) { comp.push(c); simple.push(d + simpleInterest); dep.push(d); }
    }
    return { comp, simple, dep };
  }, [start, monthly, rate, years]);
  const last = (a: number[]) => a[a.length - 1];
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">סימולטור ריבית דריבית</h3>
      <div className="grid gap-4 sm:grid-cols-2"><NumField label="סכום התחלתי" value={start} onChange={setStart} suffix="₪" /><NumField label="הפקדה חודשית" value={monthly} onChange={setMonthly} suffix="₪" /></div>
      <Range label="ריבית שנתית (מספר לדוגמה, לא תחזית)" value={rate} max={12} step={0.5} onChange={setRate} format={(v) => `${v}%`} />
      <Range label="כמה שנים" value={years} min={1} max={40} onChange={setYears} format={(v) => `${v} שנים`} />
      <LineChart series={[{ values: data.comp, color: "#1f2125", label: "ריבית דריבית" }, { values: data.simple, color: "#b89553", label: "ריבית פשוטה" }, { values: data.dep, color: "#c9c2b3", label: "רק מה שהפקדתם" }]} />
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="הפקדתם" value={ils(last(data.dep))} /><Stat label="עם ריבית פשוטה" value={ils(last(data.simple))} /><Stat label="עם ריבית דריבית" value={ils(last(data.comp))} tone="text-sage" /></div>
      <Note>תחשיב מפושט, ללא מסים ועמלות. ריבית אמיתית משתנה, ובהשקעות התשואה אינה קבועה ואינה מובטחת.</Note>
    </Card>
  );
}

export function Loan() {
  const [amount, setAmount] = useState(3000); const [rate, setRate] = useState(8); const [months, setMonths] = useState(12);
  const r = rate / 100 / 12; const pay = r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months)); const total = pay * months;
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">מה המחיר האמיתי של תשלומים?</h3>
      <Range label="סכום ההלוואה" value={amount} min={500} max={20000} step={100} onChange={setAmount} format={ils} />
      <Range label="ריבית שנתית (קחו מההצעה האמיתית)" value={rate} max={30} step={0.5} onChange={setRate} format={(v) => `${v}%`} />
      <Range label="מספר תשלומים" value={months} min={2} max={60} onChange={setMonths} format={(v) => `${v}`} />
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="תשלום חודשי" value={ils(pay)} /><Stat label="סך הכול תחזירו" value={ils(total)} /><Stat label="עלות הריבית" value={ils(total - amount)} tone="text-clay" /></div>
      <Note>חישוב משוער של החזר חודשי קבוע. בהצעה אמיתית ייתכנו עמלות נוספות, ולכן חשוב לקרוא את התנאים.</Note>
    </Card>
  );
}

const SCEN = [{ l: "שנה טובה", r: 0.12 }, { l: "שנה שטוחה", r: 0 }, { l: "שנה רעה", r: -0.25 }, { l: "משבר חד", r: -0.4 }, { l: "התאוששות", r: 0.3 }];
export function Invest() {
  const [stake, setStake] = useState(1000); const [stocks, setStocks] = useState(60);
  const [hist, setHist] = useState<{ v: number; l: string }[]>([]);
  const start = stake; const cur = hist.length ? hist[hist.length - 1].v : start;
  const apply = (r: number, l: string) => setHist((h) => { const base = h.length ? h[h.length - 1].v : start; const next = base * (stocks / 100) * (1 + r) + base * (1 - stocks / 100); return [...h, { v: next, l }]; });
  const series = [start, ...hist.map((h) => h.v)]; const peak = Math.max(...series); const worst = Math.min(...series.map((v, i) => v / Math.max(...series.slice(0, i + 1)))); 
  return (
    <Card className="space-y-5">
      <h3 className="font-medium">סימולטור השקעות: כסף מדומה בלבד</h3>
      <div className="grid gap-4 sm:grid-cols-2"><Range label="סכום התחלתי (מדומה)" value={stake} min={100} max={10000} step={100} onChange={(v) => { setStake(v); setHist([]); }} format={ils} /><Range label="כמה במניות (השאר במזומן)" value={stocks} max={100} step={10} onChange={(v) => { setStocks(v); setHist([]); }} format={(v) => `${v}%`} /></div>
      <div><p className="mb-2 text-sm text-ink-2">בחרו מה קורה השנה:</p><div className="flex flex-wrap gap-2">{SCEN.map((s) => <button key={s.l} type="button" onClick={() => apply(s.r, s.l)} className="rounded-full border border-hair bg-white/70 px-4 py-2 text-sm transition hover:border-graphite">{s.l} ({s.r > 0 ? "+" : ""}{Math.round(s.r * 100)}%)</button>)}
        <button type="button" onClick={() => { const s = SCEN[Math.floor(Math.random() * SCEN.length)]; apply(s.r, s.l); }} className="rounded-full bg-graphite px-4 py-2 text-sm text-canvas">שנה אקראית</button>
        <button type="button" onClick={() => setHist([])} className="px-3 py-2 text-sm text-mute underline underline-offset-4">איפוס</button></div></div>
      <LineChart series={[{ values: series.length > 1 ? series : [start, start], color: "#1f2125", label: "שווי ההשקעה" }]} />
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="שווי עכשיו" value={ils(cur)} tone={cur < start ? "text-clay" : "text-sage"} /><Stat label="שינוי מההתחלה" value={`${Math.round((cur / start - 1) * 100)}%`} tone={cur < start ? "text-clay" : "text-sage"} /><Stat label="הירידה הגדולה מהשיא" value={`${Math.round((1 - worst) * 100)}%`} /></div>
      {hist.length > 0 && <p className="text-xs text-mute">שנים שעברו: {hist.map((h) => h.l).join(" ← ")}. שיא: {ils(peak)}.</p>}
      <Note>התרחישים לדוגמה בלבד, לא תחזית ולא המלצת השקעה. נסו 100% מניות מול 20% והשוו איך נראית שנה רעה.</Note>
    </Card>
  );
}
