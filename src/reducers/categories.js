const categories = (state = [], action) => {
    switch (action.type) {
        case "ADD_CATEGORY":
        case "UPDATE_CATEGORY":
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
        case "DELETE_CATEGORY":
            return state.filter(
                c => c._id !== action.data._id
            )
        case "LOAD_CATEGORIES":
            return action.data;
        default:
            return state;
    }


}
export default categories;
export const loadCategories = data => ({type: "LOAD_CATEGORIES", data})
export const updateCategory = data =>
    ({
        type: "UPDATE_CATEGORY",
        data
    });
export const addCategory = data =>
    ({
        type: "ADD_CATEGORY",
        data
    });
export const deleteCategory = _id =>
    ({
        type: "DELETE_CATEGORY",
        data: {_id}
    });