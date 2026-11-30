import { createFileRoute, Link } from '@tanstack/react-router';
import { useDayLog } from '../lib/store';
import { paradiseCounts, paradiseStage } from "@/components/paradise";
import { Button } from "@/components/ui/button";
import { Flame, Plus } from "lucide-react";

export const Route = createFileRoute('/jannah')({
  head: () => ({ meta: [
    { title: "جنتي — مشهد النعيم التراكمي الرمزي" },
    { name: "description", content: "مشهد جنة رمزي لمتابعة المداومة على الأعمال، دون احتساب الأجر أو الحكم على القبول." },
    { property: "og:title", content: "جنتي — مشهد النعيم التراكمي الرمزي" },
    { property: "og:description", content: "تقدّم شخصي تحفيزي مرتبط بسجلك، لا وعد ديني ولا تقدير للأجر." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Jannah,
});

function Jannah() {
  const { lifetimeTotal } = useDayLog();
  const stage = paradiseStage(lifetimeTotal);
  const counts = paradiseCounts(lifetimeTotal);

  return (
    <div className="space-y-4 pb-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">الجنة ونعيمها</h1>
        <p className="mt-1 text-sm text-muted-foreground">«سَلَامٌ عَلَيْكُمْ بِمَا صَبَرْتُمْ فَنِعْمَ عُقْبَى الدَّارِ» · الرعد: ٢٤</p>
      </div>
      <div className="-mx-4">
        <img src={stage.image} alt={stage.hint} width={1920} height={1088} className="block h-auto w-full" fetchPriority="high" />
      </div>
      <div className="space-y-2 border-b border-border pb-4 text-center">
        <h2 className="text-xl font-bold text-primary">{stage.label}</h2>
        <p className="text-sm text-muted-foreground">{stage.hint}</p>
        <p className="text-sm">🌴 {counts.palms} · 🌸 {counts.flowers} · 🏰 {counts.palaces} · 💧 {counts.rivers}</p>
        <p className="text-lg font-bold text-primary">{lifetimeTotal} تسجيل تراكمي للأعمال</p>
        <p className="text-xs text-muted-foreground">{stage.next ? `المشهد التالي عند ${stage.next} تسجيلاً` : "المشهد الأوسع مفتوح، وتستمر تسجيلاتك"}</p>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">مشهد تحفيزي رمزي، وليس تصويراً للجنة الحقيقية أو حساباً للأجر الإلهي؛ وسجلّ مراجعات النار منفصل عنه.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild className="h-11"><Link to="/deeds"><Plus />سجّل عملاً</Link></Button>
        <Button asChild variant="outline" className="h-11"><Link to="/nar"><Flame />النار وباب الرجوع</Link></Button>
      </div>
    </div>
  );
}
