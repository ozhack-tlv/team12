import { Logo } from "./Logo";
import { FeedbackForm } from "./FeedbackForm";
export function Footer() {
  return (
    <footer className="mt-12 border-t border-hair">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-10 sm:flex-row sm:items-start sm:justify-between">
        <Logo size={22} />
        <p className="max-w-md text-xs leading-relaxed text-mute">Before18 היא פלטפורמה לחינוך פיננסי בלבד. התכנים אינם ייעוץ פיננסי, מס או השקעות. נתוני הדגמה מסומנים בבירור. ההתקדמות נשמרת רק בדפדפן שלך, ואיננו אוספים פרטים מזהים.</p>
        <FeedbackForm />
      </div>
    </footer>
  );
}
