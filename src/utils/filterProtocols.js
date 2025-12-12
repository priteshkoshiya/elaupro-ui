/**
 * Filter protocols based on server services
 * HOME ASSISTANT protocol should only be shown if server has HOMEASSISTANT protocol enabled
 *
 * @param {Array} protocols - Array of protocol objects from building
 * @param {Object} serverServices - Server services object containing protocol status
 * @returns {Array} - Filtered array of protocols
 */
export function filterProtocols(protocols, serverServices) {
  if (!protocols) return [];

  return protocols.filter((protocol) => {
    // Show all protocols except HOME ASSISTANT by default
    if (protocol.name !== "HOME ASSISTANT") {
      return true;
    }

    // For HOME ASSISTANT, check if server has it enabled
    if (!serverServices?.protocols?.list) {
      // If server services not available, hide HOME ASSISTANT
      return false;
    }

    // Check if HOMEASSISTANT protocol exists and is enabled on the server
    const homeAssistantProtocol = serverServices.protocols.list.find(
      (p) => p.name === "HOMEASSISTANT"
    );

    return homeAssistantProtocol && homeAssistantProtocol.enabled === true;
  });
}
