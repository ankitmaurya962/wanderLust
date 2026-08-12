import toast from "react-hot-toast";

const defaultErrorMessage = "Unable to complete that request. Please try again.";

const notifications = {
  loading(id, message) {
    return toast.loading(message, { id });
  },

  success(id, message) {
    return toast.success(message, { id });
  },

  error(id, message) {
    return toast.error(message, { id });
  },

  apiError(id, error, fallback = defaultErrorMessage) {
    if (error?.code === "ERR_CANCELED") return;
    return toast.error(error?.response?.data?.message || fallback, { id });
  },

  dismiss(id) {
    toast.dismiss(id);
  },
};

export default notifications;
