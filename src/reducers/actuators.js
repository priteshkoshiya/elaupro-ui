const panelDevices = (state = [], action) => {
    switch (action.type) {
        case "ADD_ACTUATOR":
        case "UPDATE_ACTUATOR":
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
        case "DELETE_ACTUATOR":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_ACTUATORS":
            return action.data;
        default:
            return state;
    }


}
export default panelDevices;
export const loadActuators = data => ({type: "LOAD_ACTUATORS", data})
export const updateActuator = data =>
    ({
        type: "UPDATE_ACTUATOR",
        data
    });
export const addActuator = data =>
    ({
        type: "ADD_ACTUATOR",
        data
    });
export const deleteActuator = _id =>
    ({
        type: "DELETE_ACTUATOR",
        data: {_id}
    });