import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { Check, Flame, Plus, ShieldCheck, TreePalm } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Note, PageTitle } from "@/components/bits";
import { supabase } from "@/integrations/supabase/client";
import { narQuery } from "@/lib/nar-query";
import { localDay, reflectionTotals } from "@/lib/nar-model";

const NarScene = lazy(() => import("@/components/nar-scene"));

export const Route = createFileRoute("/_authenticated/nar")({
  head: () => ({ meta: [
    { title: "النار — سبع طبقات رمزية للمراجعة والرجوع" },
    { name: "description", content: "سجل خاص يومي وتراكمي للمراجعة وخطوات الإصلاح، مع سبع طبقات فنية وباب رجاء مفتوح؛ لا حساب للعذاب ولا حكم على المصير." },
    { property: "og:title", content: "النار — مراجعة النفس وباب الرجاء" },
    { property: "og:description", content: "مساحة خاصة لمراجعة الزلات وتسجيل خطوات الإصلاح، دون تقدير ديني للأجر أو العذاب." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(narQuery(context.user.id)),
  component: NarPage,
});

function NarPage() {
  const { user } = Route.useRouteContext();
  const client = useQueryClient();
  const query = narQuery(user.id);
  const { data: entries } = useSuspenseQuery(query);
  const day = localDay();
  const totals = reflectionTotals(entries, day);
  const mutation = useMutation({
    mutationFn: async ({ layer, repair }: { layer: number; repair: boolean }) => {
      if (repair) {
        const pending = entries.find((entry) => entry.layer === layer && !entry.repaired);
        if (!pending) return;
        const { error } = await supabase.from("nar_reflections").update({ repaired: true })
          .eq("id", pending.id).eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("nar_reflections").insert({ user_id: user.id, layer, day });
        if (error) throw error;
      }
    },
    onSuccess: async (_, variables) => {
      await client.invalidateQueries({ queryKey: query.queryKey });
      toast.success(variables.repair ? "حُفظت خطوة الإصلاح؛ قبول التوبة عند الله وحده" : "حُفظت المراجعة في حسابك الخاص");
    },
    onError: () => toast.error("لم يُحفظ التسجيل؛ جرّب مرة أخرى عند اتصالك بالإنترنت"),
  });

  return <div className="space-y-5">
    <PageTitle emoji="🔥" title="النار وباب الرجوع" sub="مراجعة برفق، واستغفار بصدق، ورجاء لا ينقطع." />
    <Note>﴿لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ﴾ · الزمر: ٥٣. هذه الطبقات تنظيم شخصي رمزي، لا أسماء أو ترتيب لطبقات النار في الشرع، ولا حكم على مصيرك.</Note>
    <div className="-mx-4">
      <Suspense fallback={<div className="flex h-[28rem] items-center justify-center bg-scene-night text-scene-ink">جارٍ فتح المشهد…</div>}>
        <NarScene counts={totals.layers.map((layer) => layer.pending)} />
      </Suspense>
    </div>
    <div className="grid grid-cols-3 gap-2 border-y border-border py-4 text-center" aria-live="polite">
      <div><p className="text-2xl font-bold tabular-nums" data-testid="nar-today">{totals.today}</p><p className="text-xs text-muted-foreground">مراجعات اليوم</p></div>
      <div><p className="text-2xl font-bold tabular-nums" data-testid="nar-lifetime">{totals.lifetime}</p><p className="text-xs text-muted-foreground">تراكمي محفوظ</p></div>
      <div><p className="text-2xl font-bold tabular-nums text-primary" data-testid="nar-repaired">{totals.repaired}</p><p className="text-xs text-muted-foreground">خطوات إصلاح</p></div>
    </div>
    <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />خاص بحسابك؛ لا يظهر للعائلة أو الأصدقاء، ولا يُضاف إلى عدّاد حسناتك.</p>
    <section aria-labelledby="layers-title">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 id="layers-title" className="text-xl font-bold">الطبقات السبع</h2><p className="text-sm text-muted-foreground">{totals.pending} مراجعة تنتظر خطوة</p></div>
      <div className="grid gap-3 sm:grid-cols-2">
        {totals.layers.map((layer) => <article key={layer.id} className="rounded-lg border border-border bg-card p-4" aria-label={`الطبقة ${layer.id}`}>
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-lg font-bold text-destructive">{layer.id}</span>
            <div className="min-w-0"><h3 className="text-lg font-bold">{layer.prompt}</h3><p className="text-xs leading-relaxed text-muted-foreground">{layer.action}</p></div>
          </div>
          <p className="my-3 text-xs text-muted-foreground">اليوم {layer.today} · التراكمي {layer.lifetime} · للمراجعة {layer.pending}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="h-11" disabled={mutation.isPending} aria-label={`تسجيل مراجعة للطبقة ${layer.id}`} onClick={() => mutation.mutate({ layer: layer.id, repair: false })}><Plus />تسجيل مراجعة</Button>
            <Button variant="secondary" className="h-11" disabled={mutation.isPending || layer.pending === 0} aria-label={`خطوة إصلاح للطبقة ${layer.id}`} onClick={() => mutation.mutate({ layer: layer.id, repair: true })}><Check />خطوة إصلاح</Button>
          </div>
        </article>)}
      </div>
    </section>
    <section className="border-t border-border pt-4">
      <h2 className="mb-2 text-xl font-bold">سجلّ الأيام</h2>
      {entries.length === 0 ? <p className="text-sm text-muted-foreground">لا توجد مراجعات مسجّلة؛ باب الخير مفتوح دائماً.</p> : <ul className="divide-y divide-border">{entries.slice(0, 14).map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span>{entry.day} · الطبقة {entry.layer}</span><span className={entry.repaired ? "text-primary" : "text-muted-foreground"}>{entry.repaired ? "سُجّلت خطوة إصلاح" : "بانتظار خطوة"}</span></li>)}</ul>}
    </section>
    <div className="flex flex-wrap gap-2">
      <Button asChild className="h-11"><Link to="/jannah"><TreePalm />إلى الجنة الواسعة</Link></Button>
      <Button asChild variant="outline" className="h-11"><Link to="/tawbah"><Flame />التوبة وردّ الحقوق</Link></Button>
    </div>
    <p className="text-xs leading-relaxed text-muted-foreground">تسجيل خطوة إصلاح لا يعني الجزم بالمغفرة؛ التوبة الصادقة وردّ الحقوق ليست مجرد ضغطة زر.</p>
  </div>;
}