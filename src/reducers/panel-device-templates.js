const panelDeviceTemplates = (state = [], action) => {
    switch (action.type) {
        case "ADD_PANEL_DEVICE_TEMPLATE":
        case "UPDATE_PANEL_DEVICE_TEMPLATE":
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
        case "DELETE_PANEL_DEVICE_TEMPLATE":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_PANEL_DEVICE_TEMPLATES":
            return action.data;
        default:
            return state;
    }


}
export default panelDeviceTemplates;
export const loadPanelDeviceTemplates = data => ({type: "LOAD_PANEL_DEVICE_TEMPLATES", data})
export const updatePanelDeviceTemplate = data =>
    ({
        type: "UPDATE_PANEL_DEVICE_TEMPLATE",
        data
    });
export const addPanelDeviceTemplate = data =>
    ({
        type: "ADD_PANEL_DEVICE_TEMPLATE",
        data
    });
export const deletePanelDeviceTemplate = _id =>
    ({
        type: "DELETE_PANEL_DEVICE_TEMPLATE",
        data: {_id}
    });