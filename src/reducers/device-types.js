const deviceTypes = (state = [], action) => {
  switch (action.type) {
    case "ADD_DEVICE_TYPE":
    case "UPDATE_DEVICE_TYPE":
      let duplicate = state.some((row) => row._id === action.data._id);
      if (!duplicate) {
        return [
          ...state,
          {
            ...action.data,
          },
        ];
      }
      return state.map((c) => {
        if (c._id !== action.data._id) {
          return c;
        }
        return {
          ...c,
          ...action.data,
        };
      });
    case "DELETE_DEVICE_TYPE":
      return state.filter((c) => c._id !== action.data._id);
    case "LOAD_DEVICE_TYPES":
      return action.data;
    default:
      return state;
  }
};
export default deviceTypes;
export const loadDeviceTypes = (data) => ({ type: "LOAD_DEVICE_TYPES", data });
export const updateDeviceType = (data) => ({
  type: "UPDATE_DEVICE_TYPE",
  data,
});
export const addDeviceType = (data) => ({
  type: "ADD_DEVICE_TYPE",
  data,
});
export const deleteDeviceType = (_id) => ({
  type: "DELETE_DEVICE_TYPE",
  data: { _id },
});
