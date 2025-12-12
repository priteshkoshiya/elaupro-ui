/**
 * Home Assistant Entities Redux Reducer
 * Stores Home Assistant entity states indexed by server serial number
 *
 * State structure:
 * {
 *   [serverSerialNumber]: {
 *     entities: [...],
 *     lastUpdated: timestamp
 *   }
 * }
 */

const homeAssistantEntities = (state = {}, action) => {
  switch (action.type) {
    case "LOAD_HA_ENTITIES":
      return {
        ...state,
        [action.serverSerialNumber]: {
          entities: action.data,
          lastUpdated: Date.now(),
        },
      };
    case "CLEAR_HA_ENTITIES":
      // Remove entities for a specific server
      if (action.serverSerialNumber) {
        const newState = { ...state };
        delete newState[action.serverSerialNumber];
        return newState;
      }
      // Clear all if no server specified
      return {};
    default:
      return state;
  }
};

export default homeAssistantEntities;

/**
 * Action creator to load Home Assistant entities
 * @param {string} serverSerialNumber - Server serial number
 * @param {array} entities - Array of entity states from Home Assistant
 */
export const loadHomeAssistantEntities = (serverSerialNumber, entities) => ({
  type: "LOAD_HA_ENTITIES",
  serverSerialNumber,
  data: entities,
});

/**
 * Action creator to clear Home Assistant entities
 * @param {string} serverSerialNumber - Optional: specific server to clear. If not provided, clears all.
 */
export const clearHomeAssistantEntities = (serverSerialNumber = null) => ({
  type: "CLEAR_HA_ENTITIES",
  serverSerialNumber,
});
