import { Link } from "@tanstack/react-router";
import { CalendarCheck, Gamepad2, GraduationCap, Home, MessageCircle, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { Mascot } from "@/components/Mentor";
import { UnreadBadge } from "@/components/AreaInbox";
import { supabase } from "@/integrations/supabase/client";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { PLAN_LABEL } from "@/lib/plans";

const items = [
  { to: "/", label: "Início", icon: Home, exact: true },
  { to: "/teacher-nano", label: "Teacher Nano", icon: GraduationCap, exact: false },
  { to: "/dialogos", label: "Diálogos", icon: MessageCircle, exact: false },
  { to: "/jogos", label: "Jogos", icon: Gamepad2, exact: false },
  { to: "/coisas", label: "Exercícios", icon: CalendarCheck, exact: false },
  { to: "/definicoes", label: "Definições", icon: Settings, exact: false },
] as const;

export function DesktopSidebar() {
  const access = useLessonAccess();
  const [name, setName] = useState("Estudante NanoLingo");
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session?.user) return;
      const { data: profile } = await supabase.from("profiles").select("name").eq("id", data.session.user.id).maybeSingle();
      if (active && profile?.name) setName(profile.name);
    });
    return () => { active = false; };
  }, []);
  const plan = access.data?.isAdmin ? "Administrador" : PLAN_LABEL[access.data?.paidPlan ?? "free"];
  return (
    <aside className="desktop-sidebar" aria-label="Navegação principal">
      <Link to="/" className="desktop-brand" aria-label="NanoLingo — Início">
        <Mascot crop="half" className="h-20 w-20" />
        <span><strong>NanoLingo</strong><small>Inglês para a vida real</small></span>
      </Link>
      <nav className="desktop-nav">
        {items.map(({ to, label, icon: Icon, exact }) => (
          <Link key={to} to={to} activeOptions={{ exact }} className="desktop-nav-link">
            <Icon aria-hidden="true" />
            <span>{label}</span>
            {label === "Definições" && <UnreadBadge area="partner" className="ml-auto" />}
          </Link>
        ))}
      </nav>
      <div className="desktop-account">
        <span className="desktop-account-avatar" aria-hidden="true">{name.trim().charAt(0).toUpperCase() || "N"}</span>
        <span className="min-w-0"><strong className="block truncate">{name}</strong><small>Plano {plan}</small></span>
      </div>
    </aside>
  );
}
