"use client";

export function ConfirmSubmit({
  action,
  label,
  confirmText,
  danger = false,
}: {
  action: () => Promise<void>;
  label: string;
  confirmText: string;
  danger?: boolean;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      <button
        type="submit"
        className={
          danger
            ? "rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
            : "rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        }
      >
        {label}
      </button>
    </form>
  );
}
