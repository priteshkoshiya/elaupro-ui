/**
 * Server Services Redux Reducer
 * Stores server services/capabilities and configuration indexed by server serial number
 *
 * State structure:
 * {
 *   [serverSerialNumber]: {
 *     services: {
 *       protocols: { list: [...] },
 *       // ... other services
 *     },
 *     configuration: {
 *       version: "1.0.0",
 *       // ... other configuration
 *     }
 *   }
 * }
 */

const serverServices = (state = {}, action) => {
  switch (action.type) {
    case "LOAD_SERVER_SERVICES":
      return {
        ...state,
        [action.serverSerialNumber]: {
          ...state[action.serverSerialNumber],
          services: action.data,
        },
      };
    case "LOAD_SERVER_CONFIGURATION":
      return {
        ...state,
        [action.serverSerialNumber]: {
          ...state[action.serverSerialNumber],
          configuration: action.data,
        },
      };
    case "CLEAR_SERVER_SERVICES":
      // Remove services for a specific server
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

export default serverServices;

/**
 * Action creator to load server services
 * @param {string} serverSerialNumber - Server serial number
 * @param {object} services - Services data from server
 */
export const loadServerServices = (serverSerialNumber, services) => ({
  type: "LOAD_SERVER_SERVICES",
  serverSerialNumber,
  data: services,
});

/**
 * Action creator to load server configuration
 * @param {string} serverSerialNumber - Server serial number
 * @param {object} configuration - Configuration data from server
 */
export const loadServerConfiguration = (serverSerialNumber, configuration) => ({
  type: "LOAD_SERVER_CONFIGURATION",
  serverSerialNumber,
  data: configuration,
});

/**
 * Action creator to clear server services
 * @param {string} serverSerialNumber - Optional: specific server to clear. If not provided, clears all.
 */
export const clearServerServices = (serverSerialNumber = null) => ({
  type: "CLEAR_SERVER_SERVICES",
  serverSerialNumber,
});
