import React from 'react';
import SafeRoutesPanel from './SafeRoutesPanel';

export default function SafeRoutesSheet({ isOpen, onClose, ...props }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-sheet route-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-handle"></div>
        <SafeRoutesPanel {...props} variant="sheet" onClose={onClose} />
      </div>
    </div>
  );
}
