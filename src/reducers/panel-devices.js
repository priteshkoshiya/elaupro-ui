const panelDevices = (state = [], action) => {
    switch (action.type) {
        case "ADD_PANEL_DEVICE":
        case "UPDATE_PANEL_DEVICE":
            let duplicate = state.some(row => (row._id === action.data._id));
            if (!duplicate) {
                return [
                    ...state,
                    {
                        ...action.data
                    }
                ]
            }
            return state.map(c => {
                    if(c._id !== action.data._id){
                        return c;
                    }
                    return   {
                        ...c,
                        ...action.data,
                    };
                }
            )
        case "DELETE_PANEL_DEVICE":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_PANEL_DEVICES":
            return action.data;
        default:
            return state;
    }


}
export default panelDevices;
export const loadPanelDevices = data => ({type: "LOAD_PANEL_DEVICES", data})
export const updatePanelDevice = data =>
    ({
        type: "UPDATE_PANEL_DEVICE",
        data
    });
export const addPanelDevice = data =>
    ({
        type: "ADD_PANEL_DEVICE",
        data
    });
export const deletePanelDevice = _id =>
    ({
        type: "DELETE_PANEL_DEVICE",
        data: {_id}
    });