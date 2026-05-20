import React from "react";

type ConfirmationModalProps = {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
};

export function ConfirmationModal({
  isOpen,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content confirmation-modal">
        <h2>Confirmação</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button className="btn-confirm" onClick={onConfirm}>{confirmText}</button>
          <button className="btn-cancel" onClick={onCancel}>{cancelText}</button>
        </div>
      </div>
    </div>
  );
}
