import React, { useEffect, useState } from "react";
import ProjectsGrid from "./projects-grid";
import ProjectsTable from "./projects-table";
import { useDispatch, useSelector } from "react-redux";
import { 
  copyProjectAPI, 
  deleteProjectAPI,
  importProjectAPI
} from "../../api";
import { toast } from "react-toastify";
import { usePreloader } from "../Preloader";
import { deleteProject } from "../../reducers/projects";
import Cookies from "universal-cookie";
import confirmModal from "../Modals/Confirm";
import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import { unzipSync} from 'fflate';
import CreateProjectModal from "./CreateProjectModal";

const cookies = new Cookies(null, { path: "/" });

export function getMembersWithAva(_members = [], plusCount = 4) {
  const membersPlus = _members.length - plusCount;
  const members = _members.slice(0, plusCount).map(({ FL, isOwner, id }) => {
    const ava = `/api/v1/account/image/show/${id}`;
    return {
      FL,
      isOwner,
      ava,
    };
  });
  return { members, membersPlus };
}

const customStyles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  content: {
    position: 'relative',
    top: 'auto',
    left: 'auto',
    right: 'auto',
    bottom: 'auto',
    maxWidth: '500px',
    width: '90%',
    padding: '25px',
    border: '1px solid #ccc',
    background: '#fff',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    outline: 'none',
    margin: '0 auto'
  }
};

function Projects() {
  const [viewModeGrid, setViewModeGrid] = useState(false);
  const { projects = [] } = useSelector((s) => s);
  const { showPreloader } = usePreloader();
  const dispatch = useDispatch();
  const [modalIsOpen, setIsOpen] = useState(false);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const [encryptedFile, setEncryptedFile] = useState(null);
  const [passwordAttempts, setPasswordAttempts] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const m = cookies.get("projectViewModeGrid") === 1;
    setViewModeGrid(m);
  }, []);

  const onCopy = async (project_id) => {
    try {
      showPreloader(true);
      const { data: d, error } = await copyProjectAPI(project_id);
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }
      window.location = `/projects/${d._id}`;
    } catch (err) {
      showPreloader(false);
      console.error(err.message);
      return toast.error(err.message);
    }
  };

  const onDelete = async (project_id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete this project?"),
      ))
    ) {
      return;
    }
    try {
      showPreloader(true);
      const { error } = await deleteProjectAPI(project_id);
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }
      dispatch(deleteProject(project_id));
    } catch (err) {
      showPreloader(false);
      console.error(err.message);
      return toast.error(err.message);
    }
  };

  const switchLayoutMode = () => {
    const m = !viewModeGrid;
    setViewModeGrid(m);
    cookies.set("projectViewModeGrid", m ? 1 : 0);
  };

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }
  const handleNewProject = () => {
    window.location = "/projects/*";
    closeModal();
  };

  const handleImportProject = () => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".jsonld,.knxproj";
    
    fileInput.onchange = async (event) => {
      const file = event.target.files[0];
      if (!file) {
        return closeModal();
      }
      
      try {
        const fileName = file.name.toLowerCase();
        if (!fileName.endsWith('.jsonld') && !fileName.endsWith('.knxproj')) {
          toast.error("Please select a valid JSON-LD (.jsonld) or KNX project (.knxproj) file");
          return;
        }
        
        if (fileName.endsWith('.knxproj')) {
          const arrayBuffer = await file.arrayBuffer();
          const encryptionStatus = await checkKnxprojEncryption(arrayBuffer);
          
          if (!encryptionStatus.valid) {
            toast.error(encryptionStatus.reason || "Invalid KNX project file");
            return;
          }
          
          if (encryptionStatus.encrypted) {
            setEncryptedFile(file);
            closeModal();
            setPasswordModalOpen(true);
            return;
          }
        }
        
        proceedWithImport(file);
      } catch (error) {
        toast.error(error.message || "Error importing project");
        console.error("Import error:", error);
      } finally {
        showPreloader(false);
        closeModal();
      }
    };
    
    fileInput.click();
  };

  async function checkKnxprojEncryption(arrayBuffer) {
    try {
      const zipData = new Uint8Array(arrayBuffer);
      const zip = unzipSync(zipData);

      const hasInternalZips = Object.keys(zip).some(key => 
        key.toLowerCase().endsWith('.zip') && key.includes("P-")
      );

      if (hasInternalZips) {
        return { valid: true, encrypted: true };
      } 
      
      return { valid: true, encrypted: false };

    } catch (err) {
      console.error("KNX project validation error:", err);
      return { valid: false, reason: "Not a valid .knxproj ZIP file" };
    }
  }

  const resetPasswordState = () => {
    setPasswordAttempts(0);
    setPasswordValue("");
    setEncryptedFile(null);
    setPasswordModalOpen(false);
  };

  const handlePostImportNavigation = (data) => {
    if (data && data.projectId) {
      window.location = `/projects/${data.projectId}`;
    } else {
      window.location.reload();
    }
  };

  const proceedWithImport = async (file) => {
    showPreloader(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (passwordValue) {
        formData.append("password", passwordValue);
      }
      const { data, error } = await importProjectAPI(formData);
      if (error) throw new Error(error || "Failed to import project");

      resetPasswordState();
      toast.success("Project imported successfully!");
      handlePostImportNavigation(data);
      return;
    } catch (err) {
      showPreloader(false);
      console.error("Import error:", err);
      if (
        err.message.toLowerCase().includes("password") &&
        encryptedFile
      ) {
        const newAttempts = passwordAttempts + 1;
        setPasswordAttempts(newAttempts);
        if (newAttempts >= 3) {
          toast.error("Maximum password attempts reached.");
          resetPasswordState();
        } else {
          toast.error("Wrong password. Please try again.");
          setPasswordModalOpen(true);
        }
        return;
      }
      toast.error(err.message || "Error importing project");
    }
  };

  const handlePasswordModalClose = () => {
    setPasswordModalOpen(false);
    setEncryptedFile(null);
    setPasswordValue("");
    setPasswordAttempts(0);
  };

  return (
    <section className="sec-main sec-profile">
      <div className="row align-items-center mb-4">
        <div className="col-6">
          <h3 className="fw-black">
            <T s="My Projects" />
          </h3>
        </div>
        <div className="col-6 text-end d-flex align-items-center justify-content-end">
          <button
            onClick={openModal}
            className="cl-btn c-transp c-dark-3 s-sm has-plus"
          >
            <T s="Create Project" />
          </button>
          <CreateProjectModal
            modalIsOpen={modalIsOpen}
            closeModal={closeModal}
            handleNewProject={handleNewProject}
            handleImportProject={handleImportProject}
            passwordModalOpen={passwordModalOpen}
            handlePasswordModalClose={handlePasswordModalClose}
            passwordValue={passwordValue}
            setPasswordValue={setPasswordValue}
            encryptedFile={encryptedFile}
            proceedWithImport={proceedWithImport}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
          />
          <button
            onClick={switchLayoutMode}
            className="btn-icn size-30 p-1 ms-2"
          >
            {viewModeGrid ? (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M19.9 13.5H4.1C2.6 13.5 2 14.14 2 15.73V19.77C2 21.36 2.6 22 4.1 22H19.9C21.4 22 22 21.36 22 19.77V15.73C22 14.14 21.4 13.5 19.9 13.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M19.9 2H4.1C2.6 2 2 2.64 2 4.23V8.27C2 9.86 2.6 10.5 4.1 10.5H19.9C21.4 10.5 22 9.86 22 8.27V4.23C22 2.64 21.4 2 19.9 2Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22 8.52V3.98C22 2.57 21.36 2 19.77 2H15.73C14.14 2 13.5 2.57 13.5 3.98V8.51C13.5 9.93 14.14 10.49 15.73 10.49H19.77C21.36 10.5 22 9.93 22 8.52Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 19.77V15.73C22 14.14 21.36 13.5 19.77 13.5H15.73C14.14 13.5 13.5 14.14 13.5 15.73V19.77C13.5 21.36 14.14 22 15.73 22H19.77C21.36 22 22 21.36 22 19.77Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.5 8.52V3.98C10.5 2.57 9.86 2 8.27 2H4.23C2.64 2 2 2.57 2 3.98V8.51C2 9.93 2.64 10.49 4.23 10.49H8.27C9.86 10.5 10.5 9.93 10.5 8.52Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.5 19.77V15.73C10.5 14.14 9.86 13.5 8.27 13.5H4.23C2.64 13.5 2 14.14 2 15.73V19.77C2 21.36 2.64 22 4.23 22H8.27C9.86 22 10.5 21.36 10.5 19.77Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
      {viewModeGrid ? (
        <ProjectsGrid
          projects={projects}
          copy={onCopy}
          deleteProject={onDelete}
        />
      ) : (
        <ProjectsTable
          projects={projects}
          copy={onCopy}
          deleteProject={onDelete}
        />
      )}
    </section>
  );
}

export default Projects;
