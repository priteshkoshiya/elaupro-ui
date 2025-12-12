import React, { useMemo, useState, useEffect } from "react";
import RenderInModal from "../Helpers/render-in-modal";
import { Nav, Tab } from "react-bootstrap";
import UserList from "./User/user-list";
import { useLocation, useParams } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import Protocols from "./Protocols/protocols";
import * as _ from "lodash";
import Widgets from "./Widgets";
import Server from "./Server";
import { useNavigate } from "react-router-dom";
import T from "../../libs/translate/Component";
import { WidgetIcon, UserIcon, ProtocolIcon, ServerIcon, DashboardIcon } from "./components/TabIcons";
import Dashboards from "./Dashboards/dashboards";
import { getServerServicesAPI, getHomeAssistantEntitiesAPI } from "../../api/mobile-server-api";
import { loadServerServices, loadServerConfiguration } from "../../reducers/serverServices";
import { loadHomeAssistantEntities } from "../../reducers/homeAssistantEntities";

function Visualization(props) {
  const { project_id = "*", building_id = "*" } = useParams();
  const visualizationLink = `/projects/${project_id}/buildings/${building_id}/visualization`;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    buildings = [],
    widgetTypes = [],
    categories = [],
  } = useSelector((s) => s);
  const building = useMemo(
    () => buildings.find((f) => f._id === building_id),
    [building_id, buildings],
  );
  const { hash = "" } = useLocation();
  const activeTab = hash.replace("#", "");
  const rooms = useMemo(() => {
    if (!building) {
      return [];
    }
    if (!building || !building.areas) {
      return [];
    }
    return building.areas.reduce((a, { rooms = [] }) => [...a, ...rooms], []);
  }, [building]);

  const widgets = useMemo(() => {
    if (!building?.widgets) {
      return [];
    }
    const _widgets = _.cloneDeep(building.widgets);
    return _widgets.map((widget, index) => {
      widget.room = rooms.find(({ _id }) => widget.roomId === _id) || {};
      widget.category =
        categories.find(({ _id }) => widget.deviceCategory === _id) || {};
      widget.index = index + 1;
      return widget;
    });
  }, [building, rooms, categories]);

  // when "Export" link is clicked - download using fetch API
  const onExportLinkClicked = async (e) => {
    e.preventDefault(); // prevent link from being submitted
    const url = `/api/v1/projects/${project_id}/buildings/${building_id}/export-data`;
    const r = await fetch(url);
    const blob = await r.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);

    // download file
    const fileName = `exported-data-${Number(new Date())}.zip`;
    a.setAttribute("download", fileName);
    a.click();
  };

  const users = useMemo(() => building?.users || [], [building]);
  const protocols = useMemo(() => {
    return building?.protocols || [];
  }, [building]);

  // Fetch and dispatch server services and configuration to Redux store
  useEffect(() => {
    async function fetchAndStoreServerData() {
      const serverSerialNumber = building?.serverSerialNumber;

      // Skip if no serial number or invalid format
      if (!serverSerialNumber || !project_id || serverSerialNumber.trim() === '') {
        return;
      }

      try {
        // Fetch server status (which includes configuration and services)
        const response = await getServerServicesAPI(project_id, serverSerialNumber);

        // The /status endpoint returns { status, configuration, services }
        if (response.services) {
          dispatch(loadServerServices(serverSerialNumber, response.services));

          // Check if Home Assistant protocol is enabled in server services
          const haProtocol = response.services?.protocols?.list?.find(
            (p) => p.name === "HOMEASSISTANT" && p.enabled === true
          );

          if (haProtocol) {
            // Find Home Assistant protocol in building protocols to get API token
            const haProtocolConfig = building?.protocols?.find(
              (p) => p.name === "HOME ASSISTANT"
            );

            // If Home Assistant is enabled and has an API token (stored in address field), fetch entities
            if (haProtocolConfig?.address && haProtocolConfig.address.trim() !== '') {
              try {
                const entities = await getHomeAssistantEntitiesAPI(
                  project_id,
                  serverSerialNumber,
                  haProtocolConfig.address
                );

                if (Array.isArray(entities)) {
                  dispatch(loadHomeAssistantEntities(serverSerialNumber, entities));
                }
              } catch (haError) {
                // Silently fail - don't show errors to user
              }
            }
          }
        }

        if (response.configuration) {
          dispatch(loadServerConfiguration(serverSerialNumber, response.configuration));
        }
      } catch (error) {
        console.warn("Server data not available:", error);
      }
    }

    fetchAndStoreServerData();
  }, [building?.serverSerialNumber, building?.protocols, project_id, dispatch]);

  return (
    <>
      <section className="sec-main sec-default">
        <div className="row align-items-center mb-4">
          <div className="col-6">
            <h3 className="fw-black">
              <T s="Visualization" />
            </h3>
          </div>
          <div className="col-6 text-end d-flex align-items-center justify-content-end">
            <a
              onClick={onExportLinkClicked}
              href={`/api/v1/projects/${project_id}/buildings/${building_id}/export-data`}
              target="_blank"
              className="cl-btn c-transp c-dark-3 s-sm has-expr"
            >
              <T s="Export" />
            </a>
          </div>
        </div>
        <div className="cl-card card-table mb-5 w-100">
          <div className="cl-tabs">
            <Tab.Container
              defaultActiveKey={activeTab || "widgets"}
              onSelect={(key) => navigate(`${visualizationLink}#${key}`)}
            >
              <div className="cl-tabs-line mb-4">
                <Nav activeKey={"widgets"}>
                  <Nav.Link key="users" eventKey="users">
                    <UserIcon />
                    <T s="Users" />
                  </Nav.Link>
                  <Nav.Link key="protocols" eventKey="protocols">
                    <ProtocolIcon />
                    <T s="Protocols" />
                  </Nav.Link>
                  <Nav.Link key="widgets" eventKey="widgets">
                    <WidgetIcon />
                    <T s="Widgets" />
                  </Nav.Link>
                  <Nav.Link key="dashboards" eventKey="dashboards">
                    <DashboardIcon />
                    <T s="Dashboards" />
                  </Nav.Link>
                  <Nav.Link key="server" eventKey="server">
                    <ServerIcon />
                    <T s="Server" />
                  </Nav.Link>
                </Nav>
              </div>
              <Tab.Content>
                <Tab.Pane eventKey="users">
                  <UserList
                    rooms={rooms}
                    users={users}
                    categories={categories}
                  />
                </Tab.Pane>
                <Tab.Pane eventKey="protocols">
                  <Protocols protocols={protocols} />
                </Tab.Pane>
                <Tab.Pane eventKey="widgets">
                  <Widgets 
                    widgets={widgets} 
                    widgetTypes={widgetTypes} 
                    devices={building?.devices}
                  />
                </Tab.Pane>
                <Tab.Pane eventKey="dashboards">
                  <Dashboards 
                    dashboards={building?.dashboards || []}
                    rooms={rooms}
                    categories={categories}
                  />
                </Tab.Pane>
                <Tab.Pane eventKey="server">
                  <Server serverSerialNumber={building?.serverSerialNumber} />
                </Tab.Pane>
              </Tab.Content>
            </Tab.Container>
          </div>
        </div>
      </section>

      <RenderInModal>
        <div
          className="modal fade modal-form"
          id="modal-add-user"
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <button
                type="button"
                className="cl-btn-close btn-icn"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                <img src="/assets/images/icons/modal-close.svg" />
              </button>
              <div className="modal-body">
                <h3 className="fw-bold txt-color-dark-1 mb-4">
                  <T s="Add New User" />
                </h3>
                <form>
                  <div className="mb-4">
                    <label htmlFor="inp-name" className="h5 fw-medium mb-2">
                      <T s="User Name" />
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      id="inp-name"
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-email" className="h5 fw-medium mb-2">
                      <T s="Email Address" />
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      id="inp-email"
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-password" className="h5 fw-medium">
                      <T s="Password" />
                    </label>
                    <div className="inp-bl has-icn-e">
                      <input
                        type="password"
                        name="password"
                        className="form-control"
                        id="inp-password"
                        required
                      />
                      <img
                        src="/assets/images/icons/eye-slash.svg"
                        className="toggle-pass-view icn icn-pos-e"
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-password2" className="h5 fw-medium">
                      <T s="Confirm Password" />
                    </label>
                    <div className="inp-bl has-icn-e">
                      <input
                        type="password"
                        name="password2"
                        className="form-control"
                        id="inp-password2"
                        required
                      />
                      <img
                        src="/assets/images/icons/eye-slash.svg"
                        className="toggle-pass-view icn icn-pos-e"
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-apptitle" className="h5 fw-medium mb-2">
                      <T s="App Title" />
                    </label>
                    <input
                      type="text"
                      name="apptitle"
                      className="form-control"
                      id="inp-apptitle"
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-perm" className="h5 fw-medium mb-2">
                      <T s="Group Permission Level" />
                    </label>
                    <select className="form-select" name="perm" id="inp-perm">
                      <option value="1" selected>
                        1
                      </option>
                      <option value="2">2</option>
                    </select>
                  </div>
                  <div>
                    <button className="cl-btn w-100">Save</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </RenderInModal>
    </>
  );
}

export default Visualization;
