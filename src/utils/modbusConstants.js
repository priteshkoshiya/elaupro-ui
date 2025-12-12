/**
 * Modbus TCP Protocol Constants
 * Used for widget object configuration UI
 */

/**
 * Modbus Register Types
 * Defines which Modbus function codes to use for reading/writing
 */
export const REGISTER_TYPES = [
  {
    value: 'HOLDING_REGISTER',
    label: 'Holding Register',
    readWrite: 'both',
    functionCodes: 'FC03 (Read), FC06/FC16 (Write)',
    description: 'Read/write 16-bit registers - most common for configurable values'
  },
  {
    value: 'INPUT_REGISTER',
    label: 'Input Register',
    readWrite: 'read',
    functionCodes: 'FC04 (Read)',
    description: 'Read-only 16-bit registers - typically for sensor readings'
  },
  {
    value: 'COIL',
    label: 'Coil',
    readWrite: 'both',
    functionCodes: 'FC01 (Read), FC05/FC15 (Write)',
    description: 'Read/write discrete outputs (bits) - typically for relays/switches'
  },
  {
    value: 'DISCRETE_INPUT',
    label: 'Discrete Input',
    readWrite: 'read',
    functionCodes: 'FC02 (Read)',
    description: 'Read-only discrete inputs (bits) - typically for switch states'
  },
];

/**
 * Modbus Data Types
 * Defines how to interpret register data
 */
export const DATA_TYPES = [
  {
    value: 'UINT16',
    label: 'Unsigned 16-bit Integer',
    registers: 1,
    bytes: 2,
    min: 0,
    max: 65535,
    description: 'Positive values only (0 to 65,535)',
    useCase: 'Counters, positive measurements'
  },
  {
    value: 'INT16',
    label: 'Signed 16-bit Integer',
    registers: 1,
    bytes: 2,
    min: -32768,
    max: 32767,
    description: 'Positive and negative values (-32,768 to 32,767)',
    useCase: 'Temperature, power (can be negative)'
  },
  {
    value: 'UINT32',
    label: 'Unsigned 32-bit Integer',
    registers: 2,
    bytes: 4,
    min: 0,
    max: 4294967295,
    description: 'Large positive values (0 to 4,294,967,295)',
    useCase: 'Energy counters, large values'
  },
  {
    value: 'INT32',
    label: 'Signed 32-bit Integer',
    registers: 2,
    bytes: 4,
    min: -2147483648,
    max: 2147483647,
    description: 'Large positive/negative values',
    useCase: 'Large measurements that can be negative'
  },
  {
    value: 'FLOAT32',
    label: '32-bit Floating Point',
    registers: 2,
    bytes: 4,
    min: null,
    max: null,
    description: 'IEEE 754 single precision decimal values',
    useCase: 'Precise decimal measurements'
  },
  {
    value: 'UINT64',
    label: 'Unsigned 64-bit Integer',
    registers: 4,
    bytes: 8,
    min: 0,
    max: null, // Too large to represent accurately
    description: 'Very large positive values',
    useCase: 'Total energy counters over long periods'
  },
  {
    value: 'INT64',
    label: 'Signed 64-bit Integer',
    registers: 4,
    bytes: 8,
    min: null,
    max: null,
    description: 'Very large positive/negative values',
    useCase: 'Large cumulative values that can be negative'
  },
  {
    value: 'BIT',
    label: 'Single Bit',
    registers: 'N/A',
    bytes: 0.125,
    min: 0,
    max: 1,
    description: 'Boolean value (0 or 1)',
    useCase: 'Switch states, relay status, alarms'
  },
];

/**
 * Byte Order Options
 * Defines byte ordering for multi-register values (32-bit and 64-bit)
 */
export const BYTE_ORDERS = [
  {
    value: 'ABCD',
    label: 'Big Endian (ABCD)',
    description: 'Big-endian word, big-endian byte - Standard Modbus',
    isDefault: true
  },
  {
    value: 'DCBA',
    label: 'Little Endian (DCBA)',
    description: 'Little-endian word, little-endian byte - Some PLCs',
    isDefault: false
  },
  {
    value: 'BADC',
    label: 'Mid-Big Endian (BADC)',
    description: 'Big-endian word, little-endian byte - Some devices',
    isDefault: false
  },
  {
    value: 'CDAB',
    label: 'Mid-Little Endian (CDAB)',
    description: 'Little-endian word, big-endian byte - Some devices',
    isDefault: false
  },
];

/**
 * Default values for new Modbus widget objects
 */
export const MODBUS_DEFAULTS = {
  registerType: 'HOLDING_REGISTER',
  dataType: 'INT16',
  scale: 1,
  offset: 0,
  slaveId: 1,
  byteOrder: 'ABCD',
  registerAddress: '',
  direction: 'IN',
  digits: 0
};

/**
 * Helper function to check if a data type requires byte order configuration
 */
export function requiresByteOrder(dataType) {
  return ['UINT32', 'INT32', 'FLOAT32', 'UINT64', 'INT64'].includes(dataType);
}

/**
 * Helper function to check if register type supports only BIT data type
 */
export function isBitOnly(registerType) {
  return ['COIL', 'DISCRETE_INPUT'].includes(registerType);
}

/**
 * Helper function to get available data types for a register type
 */
export function getAvailableDataTypes(registerType) {
  if (isBitOnly(registerType)) {
    return DATA_TYPES.filter(dt => dt.value === 'BIT');
  }
  return DATA_TYPES.filter(dt => dt.value !== 'BIT');
}

/**
 * Helper function to check if register type is read-only
 */
export function isReadOnly(registerType) {
  const type = REGISTER_TYPES.find(rt => rt.value === registerType);
  return type ? type.readWrite === 'read' : false;
}
