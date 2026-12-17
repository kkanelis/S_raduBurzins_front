import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { registerSW } from "virtual:pwa-register";
import "./index.css";
import "./themes/appearance.css";
import App from "./App.jsx";

let hasReloadedForServiceWorkerUpdate = false;

navigator.serviceWorker?.addEventListener("controllerchange", () => {
  if (hasReloadedForServiceWorkerUpdate) return;

  hasReloadedForServiceWorkerUpdate = true;
  window.location.reload();
});

registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;

    registration.update();
    window.setInterval(() => {
      registration.update();
    }, 60 * 60 * 1000);
  },
  onRegisterError(error) {
    console.error("Service Worker registration failed:", error);
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);