/**
 * Modbus Data Type Utilities
 * Functions to parse and build Modbus data_type and communication_address strings
 */

import { MODBUS_DEFAULTS, REGISTER_TYPES, DATA_TYPES } from './modbusConstants';

// Valid register type values for validation
const VALID_REGISTER_TYPES = REGISTER_TYPES.map(rt => rt.value);
// Valid data type values for validation
const VALID_DATA_TYPES = DATA_TYPES.map(dt => dt.value);

/**
 * Parse Modbus data_type string into individual components
 *
 * @param {string} dataTypeString - Format: "HOLDING_REGISTER:INT16:SCALE=1:OFFSET=0:SLAVEID=1:BYTEORDER=ABCD"
 * @returns {Object} Parsed components with defaults for missing values
 *
 * @example
 * parseModbusDataType("HOLDING_REGISTER:INT16:SCALE=0.1:OFFSET=0:SLAVEID=1:BYTEORDER=ABCD")
 * // Returns: { registerType: 'HOLDING_REGISTER', dataType: 'INT16', scale: 0.1, offset: 0, slaveId: 1, byteOrder: 'ABCD' }
 */
export function parseModbusDataType(dataTypeString) {
  // Default values
  const result = {
    registerType: MODBUS_DEFAULTS.registerType,
    dataType: MODBUS_DEFAULTS.dataType,
    scale: MODBUS_DEFAULTS.scale,
    offset: MODBUS_DEFAULTS.offset,
    slaveId: MODBUS_DEFAULTS.slaveId,
    byteOrder: MODBUS_DEFAULTS.byteOrder,
  };

  // Return defaults if no string provided
  if (!dataTypeString || typeof dataTypeString !== 'string') {
    return result;
  }

  try {
    const parts = dataTypeString.split(':');

    // First part is register type - validate against known types
    if (parts[0]) {
      // Only accept valid Modbus register types, otherwise keep default
      // This prevents KNX DPT values like "5.001" from being used as register types
      if (VALID_REGISTER_TYPES.includes(parts[0])) {
        result.registerType = parts[0];
      }
      // If invalid (e.g., KNX DPT like "5.001"), keep the default HOLDING_REGISTER
    }

    // Second part is data type - validate against known types
    if (parts[1]) {
      // Only accept valid Modbus data types, otherwise keep default
      if (VALID_DATA_TYPES.includes(parts[1])) {
        result.dataType = parts[1];
      }
      // If invalid, keep the default INT16
    }

    // Remaining parts are key=value pairs
    parts.slice(2).forEach(part => {
      const [key, value] = part.split('=');

      if (key === 'SCALE') {
        const parsed = parseFloat(value);
        result.scale = isNaN(parsed) ? MODBUS_DEFAULTS.scale : parsed;
      } else if (key === 'OFFSET') {
        const parsed = parseFloat(value);
        result.offset = isNaN(parsed) ? MODBUS_DEFAULTS.offset : parsed;
      } else if (key === 'SLAVEID') {
        const parsed = parseInt(value, 10);
        result.slaveId = isNaN(parsed) ? MODBUS_DEFAULTS.slaveId : parsed;
      } else if (key === 'BYTEORDER') {
        result.byteOrder = value || MODBUS_DEFAULTS.byteOrder;
      }
    });

    return result;
  } catch (error) {
    console.error('Error parsing Modbus data_type string:', error);
    return result; // Return defaults on error
  }
}

/**
 * Build Modbus data_type string from individual components
 *
 * @param {Object} formValues - Object containing all data type components
 * @returns {string} Formatted data_type string
 *
 * @example
 * buildModbusDataType({ registerType: 'HOLDING_REGISTER', dataType: 'UINT16', scale: 0.1, offset: 0, slaveId: 1, byteOrder: 'ABCD' })
 * // Returns: "HOLDING_REGISTER:UINT16:SCALE=0.1:OFFSET=0:SLAVEID=1:BYTEORDER=ABCD"
 */
export function buildModbusDataType(formValues) {
  const {
    registerType = MODBUS_DEFAULTS.registerType,
    dataType = MODBUS_DEFAULTS.dataType,
    scale = MODBUS_DEFAULTS.scale,
    offset = MODBUS_DEFAULTS.offset,
    slaveId = MODBUS_DEFAULTS.slaveId,
    byteOrder = MODBUS_DEFAULTS.byteOrder
  } = formValues;

  // Build parts array
  const parts = [
    registerType,
    dataType,
    `SCALE=${scale}`,
    `OFFSET=${offset}`,
    `SLAVEID=${slaveId}`,
    `BYTEORDER=${byteOrder}`
  ];

  return parts.join(':');
}

/**
 * Parse communication_address string into protocol ID and register address
 *
 * @param {string} addressString - Format: "4:40001" (protocolId:registerAddress)
 * @returns {Object} Parsed protocol ID and register address
 *
 * @example
 * parseCommunicationAddress("4:40001")
 * // Returns: { protocolId: "4", registerAddress: 40001 }
 */
export function parseCommunicationAddress(addressString) {
  const result = {
    protocolId: null,
    registerAddress: ''
  };

  if (!addressString || typeof addressString !== 'string') {
    return result;
  }

  try {
    const parts = addressString.split(':');

    if (parts.length >= 2) {
      // Protocol ID (keep as string for select component)
      result.protocolId = parts[0];

      // Register address (parse as integer)
      const addr = parseInt(parts[1], 10);
      result.registerAddress = isNaN(addr) ? '' : addr;
    }

    return result;
  } catch (error) {
    console.error('Error parsing communication_address string:', error);
    return result;
  }
}

/**
 * Build communication_address string from protocol ID and register address
 *
 * @param {string|number} protocolId - Protocol ID from protocols table
 * @param {string|number} registerAddress - Modbus register address (0-65535)
 * @returns {string} Formatted communication_address string
 *
 * @example
 * buildCommunicationAddress(4, 40001)
 * // Returns: "4:40001"
 */
export function buildCommunicationAddress(protocolId, registerAddress) {
  if (!protocolId || registerAddress === '' || registerAddress === null || registerAddress === undefined) {
    return '';
  }

  // Ensure register address is a valid number
  const addr = typeof registerAddress === 'number' ? registerAddress : parseInt(registerAddress, 10);

  if (isNaN(addr)) {
    return '';
  }

  return `${protocolId}:${addr}`;
}

/**
 * Calculate display value from raw value using scale and offset
 *
 * @param {number} rawValue - Raw register value
 * @param {number} scale - Scale factor
 * @param {number} offset - Offset value
 * @returns {number} Calculated display value
 *
 * @example
 * calculateDisplayValue(2550, 0.1, 0)
 * // Returns: 255
 */
export function calculateDisplayValue(rawValue, scale, offset) {
  const raw = typeof rawValue === 'number' ? rawValue : parseFloat(rawValue);
  const scaleNum = typeof scale === 'number' ? scale : parseFloat(scale);
  const offsetNum = typeof offset === 'number' ? offset : parseFloat(offset);

  if (isNaN(raw) || isNaN(scaleNum) || isNaN(offsetNum)) {
    return 0;
  }

  return (raw * scaleNum) + offsetNum;
}

/**
 * Calculate raw value from display value using scale and offset (inverse operation)
 *
 * @param {number} displayValue - Display value
 * @param {number} scale - Scale factor
 * @param {number} offset - Offset value
 * @returns {number} Calculated raw value
 *
 * @example
 * calculateRawValue(255, 0.1, 0)
 * // Returns: 2550
 */
export function calculateRawValue(displayValue, scale, offset) {
  const display = typeof displayValue === 'number' ? displayValue : parseFloat(displayValue);
  const scaleNum = typeof scale === 'number' ? scale : parseFloat(scale);
  const offsetNum = typeof offset === 'number' ? offset : parseFloat(offset);

  if (isNaN(display) || isNaN(scaleNum) || isNaN(offsetNum) || scaleNum === 0) {
    return 0;
  }

  return (display - offsetNum) / scaleNum;
}
