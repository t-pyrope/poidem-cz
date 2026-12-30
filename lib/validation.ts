import { z } from "zod";

const optionalPrice = z.preprocess(
  (value) =>
    value == null || (typeof value === "string" && value.trim() === "")
      ? undefined
      : value,
  z.coerce.number().min(0).max(9999999999.99).multipleOf(0.01).optional(),
);

export const eventSchema = z
  .object({
    city: z.enum(["prague", "brno", "bratislava", "warsaw"]).default("prague"),
    title: z
      .string()
      .min(4, "Минимум 4 символа ")
      .max(90, "Максимум 90 символов"),
    link: z.string().min(10, "Link is required"),
    date: z.string().min(1, "Date is required"),
    tags: z.array(z.string()),
    filmId: z.string().uuid().nullish(),
    organization: z.string(),
    organizer: z.string(),
    address: z.string().min(1, "Address is required"),
    lang: z.string().min(1, "Language is required"),
    summary: z.string().max(600).optional(),
    description: z.string().max(20000).optional(),
    participationInfo: z.string().max(5000).optional(),
    minPrice: optionalPrice,
    maxPrice: optionalPrice,
  })
  .refine(
    (value) =>
      value.minPrice === undefined ||
      value.maxPrice === undefined ||
      value.minPrice <= value.maxPrice,
    {
      path: ["maxPrice"],
      message: "Максимальная цена должна быть не меньше минимальной",
    },
  )
  .refine((value) => !value.organization.trim() || !value.organizer.trim(), {
    path: ["organizer"],
    message: "Укажите организацию или организатора",
  });

export type EventFormValues = z.infer<typeof eventSchema>;
