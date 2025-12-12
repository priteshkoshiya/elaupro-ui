import React from "react";
import Indicator from "./images/indicator.svg";
import { useDispatch } from "react-redux";
import { addDragData, removeDragData } from "../../reducers/dragData";

function OutputList({
  rooms,
  devices,
  inputs,
  filter = false,
  roomFilter = () => true,
  useConnectionIndicator = false,
}) {
  const dispatch = useDispatch();
  function dragstart_handler(ev) {
    ev.dataTransfer.clearData("application/json");
    global.draggedDataId = undefined;
    dispatch(removeDragData());

    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData(
      "application/json",
      JSON.stringify({ id: ev.target.id }),
    );
    global.draggedDataId = ev.target.id;
    dispatch(addDragData(ev.target.id));
  }

  function dragend_handler(ev) {
    try {
      ev.dataTransfer.clearData("application/json");
    } catch (e) {}
    global.draggedDataId = undefined;
    dispatch(removeDragData());
  }

  return (
    <div
      style={{
        height: "81vh",
        overflow: "scroll",
      }}
      className="col-xl-3 col-12"
    >
      {[...rooms]
        .filter(roomFilter)
        .sort((a, b) => (a.name > b.name) * 2 - 1)
        .map((room) => {
          const o = inputs.map(({ outputDeviceId }) => outputDeviceId);
          const dev = devices
            .filter((f) => {
              if (f.roomId !== room._id) {
                return false;
              }
              if (useConnectionIndicator && f.connectedToOutput) {
                return false;
              }
              return !filter || o.indexOf(f._id) === -1;
            })
            .map((f) => {
              if (useConnectionIndicator) {
                return { ...f, indicator: f.connectedToOutput };
              }

              if (o.indexOf(f._id) > -1) {
                return { ...f, indicator: true };
              } else {
                return { ...f, indicator: false };
              }
            });
          if (dev.length === 0) {
            return <></>;
          }
          const onWheel = () => {};

          return (
            <div className="cl-collapse mb-4" key={`list-${room._id}`}>
              <div
                className="cl-collp-head row g-0"
                data-bs-toggle="collapse"
                data-bs-target={`#cl-collp-room-list-${room._id}`}
                aria-expanded="true"
              >
                <div className="col">
                  <h4 className="fw-bold">{room.name}</h4>
                </div>
                <div className="col-auto ps-4">
                  <img
                    src="/assets/images/icons/collp-arrow-up.svg"
                    className="cl-collp-arrow"
                  />
                </div>
              </div>
              <div
                className="collapse show"
                id={`cl-collp-room-list-${room._id}`}
              >
                <div className="cl-collp-body">
                  {dev.map((device) => {
                    const backgroundColor =
                      device?.functionFormatted?.color || 0;
                    return (
                      <div
                        className="panel s-md c-info mb-2"
                        key={device._id}
                        style={{
                          cursor: "move",
                          backgroundColor: `#${backgroundColor}`,
                        }}
                      >
                        <div
                          style={{ direction: "pan-y" }}
                          className="ph-4 fw-bold txt-color-dark-2 d-flex justify-content-between"
                          onWheel={onWheel}
                          id={device._id}
                          draggable={true}
                          onDragStart={dragstart_handler}
                          onDragEnd={dragend_handler}
                        >
                          {device.name}
                          {device.indicator && <img src={Indicator} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
}

export default OutputList;
