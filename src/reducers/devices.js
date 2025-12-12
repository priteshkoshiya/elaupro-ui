const devices = (state = [], action) => {
    switch (action.type) {
        case "ADD_DEVICE":
        case "UPDATE_DEVICE":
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
        case "DELETE_DEVICE":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_DEVICES":
            return action.data;
        default:
            return state;
    }


}
export default devices;
export const loadDevices = data => ({type: "LOAD_DEVICES", data})
export const updateDevice = data =>
    ({
        type: "UPDATE_DEVICE",
        data
    });
export const addDevice = data =>
    ({
        type: "ADD_DEVICE",
        data
    });
export const deleteDevice = _id =>
    ({
        type: "DELETE_DEVICE",
        data: {_id}
    });