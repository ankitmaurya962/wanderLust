import API from "../utils/api";
import notifications from "../utils/notifications";

let isRedirecting = false;

API.defaults.withCredentials = true; // keep this

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Requests are responsible for their own user-facing errors. Showing them
    // here as well caused duplicate toasts throughout the app.
    if (error.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    if (error.config?.url?.includes("/signin")) {
      return Promise.reject(error);
    }
    
    // 🔐 Auth error
    if (status === 401) {
      if (!isRedirecting) {
        isRedirecting = true;

        notifications.error("auth-required", "Please sign in to continue.");

        setTimeout(() => {
          window.location.href = "/signin";
        }, 1000);
      }
    }

    return Promise.reject(error);
  },
);
