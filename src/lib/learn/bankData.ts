// ILLUSTRATIVE DATA ONLY. These are fictional banks with made-up terms so the comparison tool can be shown.
// Replace with verified data from official bank websites (and update `updated`) before real use.
export const BANK_DATA_IS_DEMO = true;
export const BANK_DATA_UPDATED = "נתוני הדגמה (לא מעודכן)";
export const BANK_OFFICIAL_LINK = "https://www.boi.org.il";

export type BankOffer = {
  id: string; name: string; minAge: number; parentRequired: boolean; monthlyFee: number | null;
  debitCard: boolean; savingsRate: number | null; digital: boolean; perks: string[]; limits: string;
};
export const BANKS: BankOffer[] = [
  { id: "a", name: "בנק לדוגמה א׳", minAge: 14, parentRequired: true, monthlyFee: 0, debitCard: true, savingsRate: 1.5, digital: true, perks: ["אפליקציה פשוטה", "ללא עמלת ניהול"], limits: "משיכה יומית מוגבלת" },
  { id: "b", name: "בנק לדוגמה ב׳", minAge: 16, parentRequired: true, monthlyFee: 5, debitCard: true, savingsRate: 2.0, digital: true, perks: ["ריבית גבוהה יותר", "פתיחה דיגיטלית"], limits: "העברות מוגבלות לקטינים" },
  { id: "c", name: "בנק לדוגמה ג׳", minAge: 15, parentRequired: false, monthlyFee: 0, debitCard: true, savingsRate: null, digital: false, perks: ["סניפים בכל הארץ"], limits: "פתיחה בסניף בלבד" },
];
