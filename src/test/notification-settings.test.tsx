import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  registered: vi.fn(),
  enable: vi.fn(),
  disable: vi.fn(),
  sendTest: vi.fn(),
  updatePreferences: vi.fn(),
}));
let subscribed = true;
const endpoint = "https://example.invalid/push";

const preferences = { studyReminders: true, sales: true, account: true, preferredHour: 18, timezone: "Africa/Maputo", vapidPublicKey: "key" } as const;
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({ data: preferences, isPending: false, error: null }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: (options: { mutationFn: () => unknown }) => ({ mutate: options.mutationFn, isPending: false }),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.sendTest }));
vi.mock("@/lib/notifications.functions", () => ({
  getNotificationPreferences: vi.fn(),
  getRegisteredPushDevice: mocks.registered,
  sendTestNotification: vi.fn(),
  updateNotificationPreferences: mocks.updatePreferences,
}));
vi.mock("@/lib/push-client", () => ({
  pushPreviewRefused: () => false,
  isIPhoneWithoutInstalledApp: () => false,
  pushBrowserSupported: () => true,
  enablePushNotifications: mocks.enable,
  disablePushOnThisDevice: mocks.disable,
}));

import { NotificationSettings } from "@/components/NotificationSettings";

describe("notification device switch", () => {
  beforeEach(() => {
    subscribed = true;
    vi.clearAllMocks();
    mocks.registered.mockResolvedValue({ registered: true });
    mocks.enable.mockImplementation(async () => { subscribed = true; return "enabled"; });
    mocks.disable.mockImplementation(async () => { subscribed = false; });
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: {
      getRegistration: vi.fn(async () => ({ pushManager: { getSubscription: async () => subscribed ? { endpoint, unsubscribe: vi.fn() } : null } })),
    } });
  });
  afterEach(cleanup);

  it("shows a registered device as active and dims preferences when switched off", async () => {
    render(<NotificationSettings />);
    const device = await screen.findByRole("switch", { name: "Notificações neste aparelho" });
    await waitFor(() => expect(device).toBeChecked());
    expect(screen.getByRole("switch", { name: "Estudo" })).toBeEnabled();
    fireEvent.click(device);
    await waitFor(() => expect(device).not.toBeChecked());
    expect(mocks.disable).toHaveBeenCalledOnce();
    expect(screen.getByRole("switch", { name: "Estudo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Enviar teste" })).toBeDisabled();
  });

  it("enables an unregistered device and restores its preferences", async () => {
    subscribed = false;
    render(<NotificationSettings />);
    const device = await screen.findByRole("switch", { name: "Notificações neste aparelho" });
    await waitFor(() => expect(device).not.toBeChecked());
    expect(screen.getByRole("switch", { name: "Estudo" })).toBeDisabled();
    fireEvent.click(device);
    await waitFor(() => expect(device).toBeChecked());
    expect(mocks.enable).toHaveBeenCalledOnce();
    expect(screen.getByRole("switch", { name: "Estudo" })).toBeEnabled();
  });
});
