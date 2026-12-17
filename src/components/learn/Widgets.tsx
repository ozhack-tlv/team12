"use client";
import type { WidgetId } from "@/lib/learn/types";
import { Banks } from "./Banks";
import { Budget, Compound, Goal, Inflation, Invest, Loan, Subs, UnitPrice, Wage } from "./Calculators";
import { Form101 } from "./Form101";
import { Payslip, PayslipError } from "./Payslip";

const MAP: Record<WidgetId, () => React.JSX.Element> = {
  inflation: Inflation, wage: Wage, budget: Budget, goal: Goal, unitprice: UnitPrice, subs: Subs, compound: Compound, loan: Loan, invest: Invest,
  payslip: Payslip, payslipError: PayslipError, form101: Form101, banks: Banks,
};
export function Widget({ id }: { id: WidgetId }) { const C = MAP[id]; return <C />; }
