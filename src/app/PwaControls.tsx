import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isInstallPromptEvent(event: Event): event is InstallPromptEvent {
  return (
    "prompt" in event &&
    typeof event.prompt === "function" &&
    "userChoice" in event &&
    event.userChoice instanceof Promise
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Le navigateur a refusé la demande.";
}

export default function PwaControls() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisterError: (registrationError: unknown) => {
      setError(
        `Impossible d’activer le mode hors ligne : ${errorMessage(registrationError)}`,
      );
    },
  });

  useEffect(() => {
    function handleInstallPrompt(event: Event) {
      if (!isInstallPromptEvent(event)) return;
      event.preventDefault();
      setInstallPrompt(event);
    }

    function handleInstalled() {
      setInstallPrompt(null);
      setNotice("Akwɛ Wema est installé sur cet appareil.");
    }

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    setInstallPrompt(null);
    setError("");

    const storageRequest =
      "storage" in navigator && navigator.storage.persist
        ? navigator.storage
            .persist()
            .then((granted) => ({ granted }))
            .catch((storageError: unknown) => ({ error: storageError }))
        : Promise.resolve({ granted: undefined });

    try {
      await installPrompt.prompt();
      const [choice, storage] = await Promise.all([
        installPrompt.userChoice,
        storageRequest,
      ]);
      if ("error" in storage) {
        setError(
          `Le navigateur n’a pas pu protéger les données contre le nettoyage : ${errorMessage(storage.error)}`,
        );
      } else if (choice.outcome === "accepted" && storage.granted === false) {
        setNotice(
          "Installation terminée. Pensez à exporter vos données régulièrement : le navigateur ne garantit pas leur conservation.",
        );
      }
    } catch (installError) {
      setError(
        `Impossible de lancer l’installation : ${errorMessage(installError)}`,
      );
    }
  }

  async function applyUpdate() {
    setError("");
    try {
      await updateServiceWorker(true);
    } catch (updateError) {
      setError(
        `Impossible d’appliquer la mise à jour : ${errorMessage(updateError)}`,
      );
    }
  }

  if (!installPrompt && !needRefresh && !offlineReady && !notice && !error) {
    return null;
  }

  return (
    <aside className="pwa-controls" aria-live="polite">
      {needRefresh && (
        <div className="pwa-message">
          <span>Une mise à jour est prête.</span>
          <button
            type="button"
            className="pwa-action"
            onClick={() => void applyUpdate()}
          >
            Mettre à jour
          </button>
        </div>
      )}
      {installPrompt && (
        <div className="pwa-message">
          <span>Installez le carnet sur cet appareil.</span>
          <button
            type="button"
            className="pwa-action"
            onClick={() => void installApp()}
          >
            Installer
          </button>
        </div>
      )}
      {offlineReady && (
        <div className="pwa-message">
          <span>Le carnet est prêt à fonctionner hors ligne.</span>
          <button
            type="button"
            className="pwa-dismiss"
            aria-label="Fermer le message hors ligne"
            onClick={() => setOfflineReady(false)}
          >
            Fermer
          </button>
        </div>
      )}
      {notice && <p className="pwa-status">{notice}</p>}
      {error && (
        <p className="pwa-error" role="alert">
          {error}
        </p>
      )}
    </aside>
  );
}
