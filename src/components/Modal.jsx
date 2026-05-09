import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Modal({
  open,
  onClose,
  title,
  children,
  width = "max-w-lg",
}) {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    // Prevent body scroll when modal is open
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    document.addEventListener("keydown", handler);

    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "unset";
    };
  }, [onClose, open]);

  if (!open) return null;

  const modalContent = (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-md z-40"
        onClick={onClose}
      />

      {/* Modal Container - spans entire viewport */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        {/* Modal */}
        <div
          className={`pointer-events-auto relative w-full ${width} bg-white rounded-lg shadow-2xl fade-in flex flex-col max-h-[90vh]`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 flex-shrink-0">
            <h2 className="font-bold text-lg text-slate-900">
              {title}
            </h2>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1 rounded transition-colors text-2xl leading-none"
            >
              ×
            </button>
          </div>

          {/* Content - Scrollable */}
          <div className="overflow-y-auto flex-1 px-6 py-5">
            {children}
          </div>
        </div>
      </div>
    </>
  );

  // Portal renders modal at document.body level, outside the layout constraints
  return createPortal(modalContent, document.body);
}