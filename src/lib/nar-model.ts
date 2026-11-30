export const NAR_LAYERS = [
  { id: 1, prompt: "غفلة أريد تداركها", action: "أعود إلى ذكر الله" },
  { id: 2, prompt: "كلمة أريد مراجعتها", action: "أستغفر وأصلح أثر كلمتي" },
  { id: 3, prompt: "تقصير في واجب", action: "أبدأ بأداء ما وجب عليّ" },
  { id: 4, prompt: "حقّ يحتاج ردّاً", action: "أردّ الحقّ وأطلب المسامحة" },
  { id: 5, prompt: "عادة أريد تركها", action: "أبتعد عن سبب الزلّة" },
  { id: 6, prompt: "أذى أريد إصلاحه", action: "أرفع الأذى بقدر استطاعتي" },
  { id: 7, prompt: "أمر خاص أراجعه", action: "أتوب وأستعين بأهل العلم عند الحاجة" },
] as const;

export type NarEntry = { id: string; layer: number; day: string; repaired: boolean };
export function reflectionTotals(entries: NarEntry[], day: string) {
  return {
    today: entries.filter((entry) => entry.day === day).length,
    lifetime: entries.length,
    repaired: entries.filter((entry) => entry.repaired).length,
    pending: entries.filter((entry) => !entry.repaired).length,
    layers: NAR_LAYERS.map((layer) => ({
      ...layer,
      today: entries.filter((entry) => entry.layer === layer.id && entry.day === day).length,
      lifetime: entries.filter((entry) => entry.layer === layer.id).length,
      pending: entries.filter((entry) => entry.layer === layer.id && !entry.repaired).length,
    })),
  };
}

export function localDay() {
  const day = new Date();
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
}