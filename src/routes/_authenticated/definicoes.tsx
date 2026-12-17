import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { UnreadBadge } from "@/components/AreaInbox";
import { useEffect, useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { countryOf } from "@/lib/account";
import { flushAndForget } from "@/lib/cloud-sync";
import { Shell } from "@/components/Shell";
import { MicCheck } from "@/components/MicCheck";
import { T, type Locale } from "@/lib/content";
import { useProgress, update } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { guidanceVoiceOn } from "@/lib/guidance";
import { checkoutQuery } from "@/lib/checkout-query";
import { WhatsAppContact } from "@/components/WhatsAppContact";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { NotificationSettings } from "@/components/NotificationSettings";
import { PLAN_LABEL } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/definicoes")({
  head: () => ({ meta: [
    { title: "Definições — NanoLingo" },
    { name: "description", content: "O teu perfil, plano, notificações, idioma de apoio e preferências de voz no NanoLingo." },
    { property: "og:title", content: "Definições — NanoLingo" },
    { property: "og:description", content: "Gere o teu perfil, plano, notificações, idioma de apoio e voz do NanoLingo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  loader: ({ context }) => context.queryClient.ensureQueryData(checkoutQuery),
  pendingComponent: () => <Shell><p role="status" className="p-8 text-center text-muted-foreground">A carregar definições…</p></Shell>,
  errorComponent: ({ error }) => <Shell><p role="alert" className="p-8 text-center">{error instanceof Error ? error.message : "Não foi possível abrir as definições."}</p></Shell>,
  component: Settings,
});

function Account({ part }: { part: "profile" | "exit" }) {
  const nav = useNavigate();
  const queryClient = useQueryClient();
  const [me, setMe] = useState<{ name: string; country: string; contact: string } | null>(null);
  const [exitError, setExitError] = useState("");
  const [leaving, setLeaving] = useState(false);
  useEffect(() => { void (async () => {
    const { data } = await supabase.auth.getSession();
    const u = data.session?.user; if (!u) return;
    const { data: prof } = await supabase.from("profiles").select("name, country, contact_method").eq("id", u.id).maybeSingle();
    const email = u.email ?? "";
    setMe({ name: prof?.name ?? "", country: prof?.country ?? "MZ", contact: prof?.contact_method === "phone" || email.endsWith("@telefone.nanolingo.app") ? "+" + email.split("@")[0] : email });
  })(); }, []);
  async function signOut() {
    if (!confirm("Sair da conta neste aparelho?")) return;
    setLeaving(true); setExitError("");
    try {
      await flushAndForget();
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw new Error("Não consegui terminar a sessão. Tenta novamente.");
      await nav({ to: "/auth", replace: true });
    } catch (error) { setExitError(error instanceof Error ? error.message : "Não consegui sair. Tenta novamente."); }
    finally { setLeaving(false); }
  }
  const c = me ? countryOf(me.country) : null;
  if (part === "exit") return (
    <section className="settings-card settings-signout" aria-label="Sair da conta">
      <Button variant="outline" disabled={leaving} onClick={() => void signOut()} className="w-full font-bold text-destructive">{leaving ? "A guardar e sair…" : "Sair da conta"}</Button>
      {exitError && <p role="alert" className="mt-2 text-sm text-destructive">{exitError}</p>}
    </section>
  );
  return (
    <div className="settings-profile-line">
      <span className="settings-avatar">{(me?.name || "?").trim().charAt(0).toUpperCase()}</span>
      <div className="min-w-0">
        <p className="truncate font-display text-xl font-bold">{me?.name || "…"}</p>
        <p className="break-all text-sm text-muted-foreground">{me?.contact}</p>
        <p className="text-xs text-muted-foreground">{c ? `${c.flag} ${c.name} · Progresso guardado na nuvem` : ""}</p>
      </div>
    </div>
  );
}

function VoiceControl({ title, description, enabled, onChange }: {
  title: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <div className="settings-toggle-row">
      <div><h3>{title}</h3><p>{description}</p><p role="status" className="settings-toggle-state">{enabled ? "Ativada" : "Desativada"}</p></div>
      <Switch aria-label={title} checked={enabled} onCheckedChange={onChange} />
    </div>
  );
}

function Settings() {
  const p = useProgress();
  const { data } = useSuspenseQuery(checkoutQuery);
  const admin = useLessonAccess().data?.isAdmin === true;
  return (
    <Shell>
      <header className="settings-heading"><h1>Definições</h1><p>Ajusta o NanoLingo ao teu jeito de aprender.</p></header>
      <div className="settings-grid">
        <section className="settings-card settings-profile" aria-labelledby="settings-profile">
          <h2 id="settings-profile" className="settings-group-title">Perfil</h2>
          <Account part="profile" />
          <Link to="/planos" search={{}} className="settings-link-row"><span><strong>Plano atual</strong><small>{admin ? "Administrador · acesso completo" : `NanoLingo ${PLAN_LABEL[data.plan]}`}</small></span><span className="settings-link-action">Ver planos<ChevronRight /></span></Link>
        </section>

        <section className="settings-card" aria-labelledby="settings-sound">
          <h2 id="settings-sound" className="settings-group-title">Som e voz</h2>
          <VoiceControl title="Voz do NanoLingo" description="Falas do mascote; os áudios das lições continuam." enabled={p.mentorVoice !== false} onChange={enabled => update(q => ({ ...q, mentorVoice: enabled }))} />
          <VoiceControl title="Orientações faladas" description="Explicações faladas que orientam o aluno." enabled={guidanceVoiceOn(p)} onChange={enabled => update(q => ({ ...q, guidanceVoice: enabled }))} />
          <VoiceControl title="Não posso falar agora" description="Ouve e toca na resposta, sem microfone." enabled={p.noMic === true} onChange={enabled => update(q => ({ ...q, noMic: enabled }))} />
          <div className="settings-compact-choice"><div><h3>Ritmo da fala</h3><p>Velocidade das vozes em português e inglês.</p></div><div className="settings-segmented">{([["calm", "Calmo"], ["normal", "Normal"]] as const).map(([pace, label]) => <button key={pace} aria-pressed={(p.speechPace ?? "normal") === pace} onClick={() => update(q => ({ ...q, speechPace: pace }))}>{label}</button>)}</div></div>
        </section>

        <NotificationSettings />

        <section className="settings-card" aria-labelledby="support-language">
          <h2 id="support-language" className="settings-group-title">Idioma de apoio</h2>
          <p className="settings-description">A língua usada para explicar e orientar as tuas aulas.</p>
          <div className="settings-language-options">
            {(["mz", "br"] as Locale[]).map(locale => (
              <button key={locale} aria-pressed={p.locale === locale} onClick={() => update(q => ({ ...q, locale }))}>{locale === "mz" ? "🇲🇿" : "🇧🇷"}<span>{T[locale].settingsLang}</span></button>
            ))}
          </div>
        </section>

        <section className="settings-card settings-more" aria-labelledby="settings-more">
          <h2 id="settings-more" className="settings-group-title">Mais</h2>
          <Link to="/convidar" className="settings-link-row"><span><strong>Convidar amigos</strong><small>Partilha o teu código pessoal.</small></span><UnreadBadge area="partner" /><ChevronRight /></Link>
          <Link to="/voz" className="settings-link-row"><span><strong>Cápsula da Minha Voz</strong><small>Compara a primeira tentativa com a voz de agora.</small></span><ChevronRight /></Link>
          <MicCheck lang="en-US" />
          <details className="settings-disclosure"><summary><span>O teu WhatsApp</span><ChevronRight /></summary><div className="settings-disclosure-content"><WhatsAppContact /></div></details>
        </section>

        <Account part="exit" />
      </div>
    </Shell>
  );
}
