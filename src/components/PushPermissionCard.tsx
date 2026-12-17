import { useEffect, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accountKey, localAccountId } from "@/lib/local-account";
import { useProgress } from "@/lib/progress";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { enablePushNotifications, isIPhoneWithoutInstalledApp, pushPreviewRefused } from "@/lib/push-client";

export function PushPermissionCard({ eligible: forced = false }: { eligible?: boolean }) {
  const progress = useProgress();
  const access = useLessonAccess();
  const [dismissed, setDismissed] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const allowed = "Notification" in window && Notification.permission === "granted" && !pushPreviewRefused();
    const refused = "Notification" in window && Notification.permission === "denied";
    setDismissed(allowed || refused || localStorage.getItem(accountKey("nanolingo:push-card", localAccountId())) === "dismissed");
  }, []);
  const eligible = forced || !!progress.profile || progress.topicsDone.length > 0 || !!access.data?.trial;
  if (!eligible || dismissed) return null;

  const dismiss = () => {
    localStorage.setItem(accountKey("nanolingo:push-card", localAccountId()), "dismissed");
    setDismissed(true);
    setOpen(false);
  };
  const enable = async () => {
    setBusy(true);
    setMessage("");
    try {
      const result = await enablePushNotifications(navigator.userAgent);
      if (result === "enabled") dismiss();
      else if (result === "denied") dismiss();
      else if (result === "unsupported") setMessage("Este navegador não suporta notificações em segundo plano.");
      else if (result === "error") setMessage("Não foi possível ativar agora. Tenta novamente nas Definições.");
    } catch {
      setMessage("Não foi possível ativar agora. O teu estudo continua disponível.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="push-permission-float">
      {open && (
        <section role="dialog" aria-label="Lembretes de estudo" className="push-permission-popover">
          <Button variant="ghost" size="icon" aria-label="Fechar convite de notificações" onClick={dismiss} className="absolute right-1 top-1 size-8 text-muted-foreground"><X /></Button>
          <h2>Não percas o teu ritmo</h2>
          <p>Um lembrete por dia ajuda-te a estudar mais vezes e a aprender com continuidade.</p>
          <ul>
            {["Lembrete à hora que escolheres", "Aviso quando o pagamento for aprovado", "Novas aulas e ofertas em primeira mão"].map(line => (
              <li key={line}><Check aria-hidden="true" />{line}</li>
            ))}
          </ul>
          <small>Sem spam. Podes mudar quando quiseres nas Definições.</small>
          {pushPreviewRefused() ? (
            <p role="status" className="push-permission-note">No app publicado podes ativar as notificações deste aparelho.</p>
          ) : isIPhoneWithoutInstalledApp() ? (
            <p role="status" className="push-permission-note">No iPhone: Partilhar → Adicionar ao ecrã principal. Depois abre o app instalado.</p>
          ) : (
            <Button className="mt-3 w-full" disabled={busy} onClick={() => void enable()}>{busy ? "A ativar…" : "Permitir notificações"}</Button>
          )}
          {message && <p role="status" className="push-permission-note">{message}</p>}
        </section>
      )}
      <button type="button" className="push-permission-trigger" aria-label="Ativar lembretes de estudo" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <Bell aria-hidden="true" /><span>Lembretes</span>
      </button>
    </div>
  );
}
