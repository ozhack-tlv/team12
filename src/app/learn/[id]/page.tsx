import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/Skeleton";
import { LessonView } from "@/components/learn/LessonView";
import { LESSONS, getLesson } from "@/lib/learn/catalog";

export function generateStaticParams() { return LESSONS.map((l) => ({ id: l.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const l = getLesson((await params).id);
  return { title: l ? `${l.title} | Before18` : "Before18" };
}
async function Lesson({ params }: { params: Promise<{ id: string }> }) {
  const lesson = getLesson((await params).id);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageSkeleton />}><Lesson params={params} /></Suspense>;
}
