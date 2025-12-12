const masterExtensions = (state = [], action) => {
    switch (action.type) {
        case "ADD_MASTER_EXTENSION":
        case "UPDATE_MASTER_EXTENSION":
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
        case "DELETE_MASTER_EXTENSION":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_MASTER_EXTENSIONS":
            return action.data;
        default:
            return state;
    }


}
export default masterExtensions;
export const loadMasterExtensions = data => ({type: "LOAD_MASTER_EXTENSIONS", data})
export const updateMasterExtension = data =>
    ({
        type: "UPDATE_MASTER_EXTENSION",
        data
    });
export const addMasterExtension = data =>
    ({
        type: "ADD_MASTER_EXTENSION",
        data
    });
export const deleteMasterExtension = _id =>
    ({
        type: "DELETE_MASTER_EXTENSION",
        data: {_id}
    });