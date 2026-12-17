import { Suspense } from "react";
import { PageSkeleton } from "@/components/Skeleton";
import { Assistant } from "@/components/assistant/Assistant";
export const metadata = { title: "Before AI | Before18" };
export default function Page() { return <Suspense fallback={<PageSkeleton />}><Assistant /></Suspense>; }
