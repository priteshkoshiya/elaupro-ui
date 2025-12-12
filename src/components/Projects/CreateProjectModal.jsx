import React from "react";
import { Modal } from 'react-bootstrap';
import T from "../../libs/translate/Component";

export default function CreateProjectModal({
  modalIsOpen,
  closeModal,
  handleNewProject,
  handleImportProject,
  passwordModalOpen,
  handlePasswordModalClose,
  passwordValue,
  setPasswordValue,
  encryptedFile,
  proceedWithImport,
  showPassword,
  setShowPassword,
}) {
  return (
    <>
      {/* Create Project Modal */}
      <Modal
        show={modalIsOpen}
        onHide={closeModal}
        centered
      >
        <Modal.Body>
          <div className="d-flex flex-column align-items-center" style={{ gap: 30 }}>
            <h4><T s="Create Project" /></h4>
            <div className="d-flex flex-column align-items-center" style={{ gap: 15, width: '100%' }}>
              <button 
                className="btn cl-btn s-sm py-2 w-100"
                onClick={handleNewProject}
                tabIndex={0}
                autoFocus={true}
              >
                <T s="New Project" />
              </button>
              <button 
                className="btn cl-btn s-sm py-2 w-100"
                onClick={handleImportProject}
              >
                <T s="Import"/> <T s="ETS"/><T s=" Project"/><T s=" (for Visualization only)" />
              </button>
              <button 
                className="btn cl-btn s-sm py-2 c-shaded w-100"
                onClick={closeModal}
                tabIndex={1}
              >
                <T s="Cancel" />
              </button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* Password Modal */}
      <Modal
        show={passwordModalOpen}
        onHide={handlePasswordModalClose}
        centered
      >
        <Modal.Body>
          <div className="d-flex flex-column align-items-center" style={{ gap: 20 }}>
            <h3><T s="Enter Project Password" /></h3>
            <p className="text-center">
              <T s="This KNX project file is encrypted. Please enter the password to decrypt it." />
            </p>
            <div className="w-100 position-relative mb-3">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                value={passwordValue}
                onChange={(e) => setPasswordValue(e.target.value)}
                placeholder="Password"
                autoFocus
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="btn btn-link position-absolute end-0 top-50 translate-middle-y me-3"
                style={{ top: '50%', transform: 'translateY(-50%)', padding: 0, border: 'none' }}
                tabIndex={-1}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l22 22"/><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19C7 19 2.73 15.11 1 12a21.81 21.81 0 0 1 5.17-7.09"/><path d="M9.53 9.53A3.5 3.5 0 0 0 12 15.5c1.38 0 2.63-.7 3.34-1.76"/><path d="M14.47 14.47A3.5 3.5 0 0 1 9.53 9.53"/><path d="M12 5c5 0 9.27 3.89 11 7-1.06 1.93-2.67 3.68-4.56 5.06"/></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
            <div className="d-flex justify-content-between w-100">
              <button 
                className="btn cl-btn s-sm py-3 w-25"
                onClick={handlePasswordModalClose}
              >
                <T s="Cancel" />
              </button>
              <button 
                className="btn cl-btn s-sm py-3 w-25"
                onClick={() => {
                  if (encryptedFile) {
                    proceedWithImport(encryptedFile);
                  }
                }}
                disabled={!passwordValue}
              >
                <T s="Import" />
              </button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
} 