import React, { useRef } from "react";
import { useDialogFocus } from "../utils/useDialogFocus";

function BasePopup({ title, onClose, children, width = "500px" }) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onClose);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        style={{ maxWidth: width }}
        className="modal-content card surface-strong mx-auto w-full overflow-y-auto overscroll-contain"
        onClick={(event) => event.stopPropagation()}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title || "Dialog"}
        tabIndex={-1}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && <h3 className="text-lg font-black break-words text-dark-purple sm:text-xl">{title}</h3>}
          </div>
          <button
            onClick={onClose}
            type="button"
            data-dialog-initial-focus
            aria-label="Aizvērt"
            className="btn-ghost h-10 w-10 shrink-0 !p-0 text-xl leading-none"
          >
            &times;
          </button>
        </div>
        <div className="text-sm text-dark-purple sm:text-base">{children}</div>
      </div>
    </div>
  );
}

export default BasePopup;
