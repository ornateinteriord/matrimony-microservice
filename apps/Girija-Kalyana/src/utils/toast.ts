import hotToast, { type ToastOptions } from "react-hot-toast";

export type ToastCallOptions = ToastOptions & {
  autoClose?: number | false;
  toastId?: string;
};

const toHotOptions = (
  opts?: ToastCallOptions,
  extra?: ToastOptions
): ToastOptions => {
  const { autoClose, toastId, ...rest } = opts || {};
  const mappedDuration =
    autoClose === false
      ? Infinity
      : typeof autoClose === "number"
      ? autoClose
      : rest.duration;

  return {
    ...rest,
    ...extra,
    ...(toastId ? { id: toastId } : {}),
    ...(mappedDuration !== undefined ? { duration: mappedDuration } : {}),
  };
};

const showInfo = (message: string, opts?: ToastCallOptions) =>
  hotToast(
    message,
    toHotOptions(opts, {
      style: {
        border: "1px solid rgba(212, 175, 55, 0.55)",
        ...opts?.style,
      },
    })
  );

const showWarning = (message: string, opts?: ToastCallOptions) =>
  hotToast(
    message,
    toHotOptions(opts, {
      style: {
        border: "1px solid #D97706",
        ...opts?.style,
      },
    })
  );

type ToastCallable = ((message: string, opts?: ToastCallOptions) => string) & {
  success: (message: string, opts?: ToastCallOptions) => string;
  error: (message: string, opts?: ToastCallOptions) => string;
  info: (message: string, opts?: ToastCallOptions) => string;
  warning: (message: string, opts?: ToastCallOptions) => string;
  warn: (message: string, opts?: ToastCallOptions) => string;
  loading: (message: string, opts?: ToastCallOptions) => string;
  dismiss: (toastId?: string) => void;
  remove: (toastId?: string) => void;
  promise: typeof hotToast.promise;
  custom: typeof hotToast.custom;
};

export const toast: ToastCallable = Object.assign(
  (message: string, opts?: ToastCallOptions) =>
    hotToast(message, toHotOptions(opts)),
  {
    success: (message: string, opts?: ToastCallOptions) =>
      hotToast.success(message, toHotOptions(opts)),
    error: (message: string, opts?: ToastCallOptions) =>
      hotToast.error(message, toHotOptions(opts)),
    info: showInfo,
    warning: showWarning,
    warn: showWarning,
    loading: (message: string, opts?: ToastCallOptions) =>
      hotToast.loading(message, toHotOptions(opts)),
    dismiss: (toastId?: string) => hotToast.dismiss(toastId),
    remove: (toastId?: string) => hotToast.remove(toastId),
    promise: hotToast.promise,
    custom: hotToast.custom,
  }
);

export default toast;
