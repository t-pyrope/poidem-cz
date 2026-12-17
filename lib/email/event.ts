import { getCity } from "@/lib/cities";
import { FROM_EMAIL, getResendClient } from "@/lib/email/client";
import { User } from "@/app/types";
import { EventFormValues } from "@/lib/validation";

const escapeHtml = (value: string = "") =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );

export async function sendNewEventEmail(event: EventFormValues, user: User) {
  const resend = getResendClient();

  await resend.emails.send({
    from: FROM_EMAIL,
    to: process.env.TO_EMAIL ?? "",
    subject: "Заявление на добавление мероприятия",
    html: `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#f9fafb; padding:40px 20px;">
    <div style="max-width:480px; margin:0 auto; background:#ffffff; padding:32px; border-radius:16px; border:1px solid #e5e7eb;">
      
      <h2 style="margin:0 0 16px; font-size:20px; font-weight:600; color:#111827;">
        Мероприятие
      </h2>

      <p>Пользователь ${user.email} хочет добавить мероприятие</p>
      <p>Название: ${event.title}</p>
      <p>Ссылка: ${event.link}</p>
      <p>Дата: ${event.date}</p>
      <p>Тэги: ${event.tags.join(", ")}</p>
      <p>Организация: ${event.organization}</p>
      <p>Организатор: ${event.organizer}</p>
      <p>Город: ${getCity(event.city).name}</p>
      <p>Валюта: ${getCity(event.city).currency}</p>
      <p>Адрес: ${event.address}</p>
      <p>Язык: ${event.lang}</p>
      <p>Краткое описание: ${escapeHtml(event.summary)}</p>
      <p>О мероприятии: ${escapeHtml(event.description)}</p>
      <p>Участие и запись: ${escapeHtml(event.participationInfo)}</p>
      <p>Минимальная цена: ${event.minPrice ?? "Неизвестна"}</p>
      <p>Максимальная цена: ${event.maxPrice ?? "Неизвестна"}</p>
  </div>
`,
  });
}
