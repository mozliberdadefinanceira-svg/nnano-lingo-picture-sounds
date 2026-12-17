import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, Send } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getNotificationPreferences, getRegisteredPushDevice, sendTestNotification, updateNotificationPreferences } from "@/lib/notifications.functions";
import { disablePushOnThisDevice, enablePushNotifications, isIPhoneWithoutInstalledApp, pushBrowserSupported, pushPreviewRefused } from "@/lib/push-client";

type DeviceState = "checking" | "on" | "off" | "error";

export function NotificationSettings() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["notification-preferences"], queryFn: () => getNotificationPreferences(), retry: false });
  const sendTest = useServerFn(sendTestNotification);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState<DeviceState>("checking");
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [form, setForm] = useState({ studyReminders: true, sales: true, account: true, preferredHour: 18, timezone: "Africa/Maputo" as "Africa/Maputo" | "America/Sao_Paulo" });
  useEffect(() => {
    if (query.data) setForm({ studyReminders: query.data.studyReminders, sales: query.data.sales, account: query.data.account, preferredHour: query.data.preferredHour, timezone: query.data.timezone });
  }, [query.data]);

  const refreshDevice = useCallback(async () => {
    setDevice("checking");
    setPermission("Notification" in window ? Notification.permission : "default");
    if (pushPreviewRefused() || isIPhoneWithoutInstalledApp() || !pushBrowserSupported()) {
      setDevice("off");
      return;
    }
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (!subscription) {
        setDevice("off");
        return;
      }
      const saved = await getRegisteredPushDevice({ data: { endpoint: subscription.endpoint } });
      setDevice(saved.registered ? "on" : "off");
    } catch {
      setDevice("error");
    }
  }, []);
  useEffect(() => { void refreshDevice(); }, [refreshDevice]);

  const save = useMutation({
    mutationFn: (next: typeof form) => updateNotificationPreferences({ data: next }),
    onSuccess: async () => {
      setNotice("Preferências guardadas.");
      await client.invalidateQueries({ queryKey: ["notification-preferences"] });
    },
    onError: error => setNotice(error.message),
  });
  const test = useMutation({
    mutationFn: () => sendTest(),
    onSuccess: result => setNotice(result.status === "sent" ? "Teste enviado. Deve chegar dentro de instantes." : "Ainda não foi possível entregar o teste neste aparelho."),
    onError: error => setNotice(error.message),
  });
  const change = (next: typeof form) => {
    setForm(next);
    setNotice("");
    save.mutate(next);
  };
  const toggleDevice = async (enabled: boolean) => {
    setBusy(true);
    setNotice("");
    try {
      if (enabled) {
        const result = await enablePushNotifications(navigator.userAgent);
        if (result === "denied") setNotice("O navegador bloqueou a permissão. Abre o cadeado junto ao endereço e permite as notificações.");
        else if (result !== "enabled") setNotice("Não foi possível ativar neste momento. O teu estudo continua disponível.");
      } else {
        await disablePushOnThisDevice();
        setNotice("Notificações desativadas neste aparelho.");
      }
      await refreshDevice();
    } catch {
      setDevice("error");
      setNotice("Não foi possível mudar este aparelho. Tenta novamente.");
    } finally {
      setBusy(false);
    }
  };

  const rows = [
    { key: "studyReminders" as const, title: "Estudo", description: "Meta diária, revisões e lembretes para voltar." },
    { key: "sales" as const, title: "Promoções e planos", description: "Teste grátis, ofertas e continuidade do plano." },
    { key: "account" as const, title: "Conta e pagamentos", description: "Pagamentos, Lilas, convites e validade do plano." },
  ];
  const active = device === "on";
  const unavailable = pushPreviewRefused() || isIPhoneWithoutInstalledApp() || !pushBrowserSupported();
  return (
    <section className="settings-card settings-notifications" aria-labelledby="notification-settings">
      <div className="settings-section-heading">
        <span><Bell aria-hidden="true" /></span>
        <div><h2 id="notification-settings">Notificações</h2><p>Escolhe o que queres receber. Silêncio entre 21:00 e 08:00.</p></div>
      </div>
      <div className="settings-toggle-row settings-device-row">
        <div><h3>Notificações neste aparelho</h3><p role="status">{device === "checking" ? "A verificar…" : device === "error" ? "Não foi possível confirmar" : active ? "Ativadas" : "Desativadas"}</p></div>
        <Switch aria-label="Notificações neste aparelho" checked={active} disabled={busy || device === "checking" || unavailable} onCheckedChange={value => void toggleDevice(value)} />
      </div>
      {permission === "denied" && <p className="settings-help">O navegador bloqueou as notificações. Toca no cadeado junto ao endereço → Permissões → Notificações → Permitir.</p>}
      {pushPreviewRefused() && <p className="settings-help">A ativação fica disponível no app publicado.</p>}
      {isIPhoneWithoutInstalledApp() && <p className="settings-help">No iPhone: Partilhar → Adicionar ao ecrã principal. Abre o app instalado para ativar.</p>}
      {query.isPending ? <p role="status" className="settings-help">A carregar preferências…</p> : (
        <fieldset disabled={!active || save.isPending} className={`notification-preferences ${active ? "" : "notification-preferences-off"}`}>
          <div className="divide-y divide-border">
            {rows.map(row => (
              <label key={row.key} className="settings-toggle-row">
                <span><span className="settings-row-title">{row.title}</span><p>{row.description}</p></span>
                <Switch aria-label={row.title} checked={form[row.key]} disabled={save.isPending} onCheckedChange={checked => change({ ...form, [row.key]: checked })} />
              </label>
            ))}
          </div>
          <label className="settings-hour">Hora preferida do lembrete
            <select aria-label="Hora preferida do lembrete" value={form.preferredHour} disabled={save.isPending} onChange={event => change({ ...form, preferredHour: Number(event.target.value) })}>
              {Array.from({ length: 14 }, (_, index) => index + 8).map(hour => <option key={hour} value={hour}>{String(hour).padStart(2, "0")}:00</option>)}
            </select>
          </label>
        </fieldset>
      )}
      <button type="button" className="settings-test-link" disabled={!active || test.isPending} onClick={() => { setNotice(""); test.mutate(); }}><Send aria-hidden="true" />{test.isPending ? "A enviar…" : "Enviar teste"}</button>
      {(query.error || notice) && <p role={query.error ? "alert" : "status"} className={query.error ? "settings-help text-destructive" : "settings-help"}>{query.error?.message ?? notice}</p>}
    </section>
  );
}
