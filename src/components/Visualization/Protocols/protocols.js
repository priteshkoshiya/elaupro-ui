import React, { useState, useEffect, useMemo } from "react";
import { protocolColumns } from "./protocol-columns";
import ReactTable from "../../ReactTable";
import { deleteMobileProtocolAPI, updateMobileProtocolAPI } from "../../../api";
import { toast } from "react-toastify";
import { updateBuilding } from "../../../reducers/buildings";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router";
import confirmModal from "../../Modals/Confirm";
import ProtocolModal from "./ProtocolModal";
import HomeAssistantProtocolModal from "./HomeAssistantProtocolModal";
import ModbusTCPProtocolModal from "./ModbusTCPProtocolModal";

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";

export default function Protocols({ protocols }) {
  const { project_id = "*", building_id = "*" } = useParams();
  const { buildings = [], serverServices: allServerServices = {} } = useSelector((s) => s);

  const dispatch = useDispatch();

  // Get current building for protocol lookup
  const building = useMemo(
    () => buildings.find((f) => f._id === building_id),
    [building_id, buildings],
  );

  // Get server services for current building from Redux
  const serverServices = useMemo(() => {
    const serverSerialNumber = building?.serverSerialNumber;
    if (!serverSerialNumber) return null;
    return allServerServices[serverSerialNumber]?.services || null;
  }, [building?.serverSerialNumber, allServerServices]);

  // Check if current user is superAdmin
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  useEffect(() => {
    fetch("/api/v1/superAdmin/test").then((f) =>
      setIsSuperAdmin(f.status !== 403),
    );
  }, []);

  // Filter protocols based on server services
  // HOME ASSISTANT protocol should only be shown if server has HOMEASSISTANT protocol enabled
  // Exception: SuperAdmins can always see HOME ASSISTANT protocol
  const filteredProtocols = useMemo(() => {
    if (!protocols) return [];

    return protocols.filter((protocol) => {
      // Show all protocols except HOME ASSISTANT by default
      if (protocol.name !== "HOME ASSISTANT") {
        return true;
      }

      // SuperAdmins can always see HOME ASSISTANT protocol
      if (isSuperAdmin) {
        return true;
      }

      // For HOME ASSISTANT, check if server has it enabled
      if (!serverServices?.protocols?.list) {
        // If server services not available, hide HOME ASSISTANT
        return false;
      }

      // Check if HOMEASSISTANT protocol exists and is enabled on the server
      const homeAssistantProtocol = serverServices.protocols.list.find(
        (p) => p.name === "HOMEASSISTANT"
      );

      return homeAssistantProtocol && homeAssistantProtocol.enabled === true;
    });
  }, [protocols, serverServices, isSuperAdmin]);

  const onUpdateCell = async (id, columnName, value) => {
    try {
      const { error, data, message } = await updateMobileProtocolAPI(
        project_id,
        building_id,
        id,
        { [columnName]: value },
      );
      if (error) {
        toast.error(message || error);
        return false;
      } else {
        dispatch(updateBuilding(data));
        return true;
      }
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };
  const onDeleteProtocol = async (id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete current protocol?"),
      ))
    ) {
      return;
    }
    try {
      const { error, data, message } = await deleteMobileProtocolAPI(
        project_id,
        building_id,
        id,
      );
      if (error) {
        return toast.error(message || error);
      } else {
        dispatch(updateBuilding(data));
      }
      toast.success(await t("Deleted!"));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const [protocolsJson, setProtocolsJson] = useState([]);
  useEffect(() => {
    fetch("/api/v1/configs/protocols")
      .then((r) => r.json())
      .then(({ data }) => setProtocolsJson(data));
  }, []);

  // "": no modal, "edit": edit protocol, "add": new protocol
  const [protocolModal, setProtocolModal] = useState("");
  const [editProtocolId, setEditProtocolId] = useState(undefined);
  const [editProtocolType, setEditProtocolType] = useState("");

  function editProtocol(protocolId) {
    // Find the protocol to determine its type
    // Use the protocols prop passed from parent instead of building.protocols
    const protocol = protocols?.find((p) => p._id === protocolId);
    const protocolType = protocol?.name || "";

    setEditProtocolId(protocolId);
    setEditProtocolType(protocolType);
    setProtocolModal("edit");
  }

  function addNewProtocol() {
    setEditProtocolId(undefined);
    setEditProtocolType("");
    setProtocolModal("add");
  }

  // Close modal handler
  function closeModal() {
    setProtocolModal("");
    setEditProtocolId(undefined);
    setEditProtocolType("");
  }

  const [columns, setColumns] = useState([]);
  useEffect(() => {
    protocolColumns({ onDeleteProtocol, protocolsJson, editProtocol }).then(
      setColumns,
    );
  }, [protocolsJson, protocols]);

  // Check if Home Assistant protocol is enabled but has no API token
  const homeAssistantWarning = useMemo(() => {
    const haProtocol = filteredProtocols.find(p => p.name === "HOME ASSISTANT");
    if (!haProtocol) return null;

    // Check if API token (stored in address field) is missing or empty
    const hasToken = haProtocol.address && haProtocol.address.trim() !== '';
    if (!hasToken) {
      return "Home Assistant protocol is enabled but no API token is configured. Please edit the protocol to add an API token.";
    }

    return null;
  }, [filteredProtocols]);

  return (
    <div className="cl-tab-content">
      <div className="d-flex justify-content-end mb-3">
        <button className="cl-btn has-plus s-sm" onClick={addNewProtocol}>
          <T s="Add New Protocol" />
        </button>
      </div>

      {/* Warning for Home Assistant without API token */}
      {homeAssistantWarning && (
        <div className="alert alert-warning d-flex align-items-center mb-3" role="alert">
          <i className="fa-solid fa-triangle-exclamation me-2"></i>
          <div>{homeAssistantWarning}</div>
        </div>
      )}

      <div className="cl-collapse mb-4">
        <div className="row g-0">
          <div className="col">
            <h4 className="fw-bold">
              <T s="Communication Protocols" />
            </h4>
          </div>
          <div
            data-bs-toggle="collapse"
            className="cl-collp-head row g-0"
            style={{ width: "50px" }}
            aria-expanded="true"
            data-bs-target="#cl-collp-in-1"
          >
            <div className="col-auto ps-4">
              <img
                src="/assets/images/icons/collp-arrow-up.svg"
                className="cl-collp-arrow"
              />
            </div>
          </div>
        </div>

        <div className="collapse show" id="cl-collp-in-1">
          <div className="cl-collp-body hr-top">
            <ReactTable
              columns={columns}
              data={filteredProtocols}
              style={{ width: "100%", padding: 0 }}
              updateEditableCell={onUpdateCell}
            />
          </div>
        </div>
      </div>

      {/* Default Protocol Modal - for KNX, Virtual, and Add New */}
      {(protocolModal === "add" ||
        (protocolModal === "edit" &&
         editProtocolType !== "HOME ASSISTANT" &&
         editProtocolType !== "Modbus TCP")) && (
        <ProtocolModal
          protocolId={editProtocolId}
          modalType={protocolModal}
          closeModal={closeModal}
          isSuperAdmin={isSuperAdmin}
        />
      )}

      {/* Home Assistant Protocol Modal - specific to Home Assistant */}
      {protocolModal === "edit" && editProtocolType === "HOME ASSISTANT" && (
        <HomeAssistantProtocolModal
          protocolId={editProtocolId}
          modalType={protocolModal}
          closeModal={closeModal}
        />
      )}

      {/* Modbus TCP Protocol Modal - specific to Modbus TCP */}
      {protocolModal === "edit" && editProtocolType === "Modbus TCP" && (
        <ModbusTCPProtocolModal
          protocolId={editProtocolId}
          modalType={protocolModal}
          closeModal={closeModal}
        />
      )}
    </div>
  );
}
