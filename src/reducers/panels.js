const panels = (state = [], action) => {
    switch (action.type) {
        case "ADD_PANEL":
        case "UPDATE_PANEL":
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
        case "DELETE_PANEL":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_PANELS":
            return action.data;
        default:
            return state;
    }


}
export default panels;
export const loadPanels = data => ({type: "LOAD_PANELS", data})
export const updatePanel = data =>
    ({
        type: "UPDATE_PANEL",
        data
    });
export const addPanel = data =>
    ({
        type: "ADD_PANEL",
        data
    });
export const deletePanel = _id =>
    ({
        type: "DELETE_PANEL",
        data: {_id}
    });