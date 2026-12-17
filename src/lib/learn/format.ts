export const ils = (n: number) => `${n < 0 ? "-" : ""}₪${Math.abs(Math.round(n)).toLocaleString("he-IL")}`;
export const ils2 = (n: number) => `₪${n.toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
