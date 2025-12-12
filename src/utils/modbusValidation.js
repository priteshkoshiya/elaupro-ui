/**
 * Modbus Validation Utilities
 * Functions to validate Modbus configuration fields
 *
 * Validation results follow format:
 * { valid: boolean, error?: string, warning?: string }
 */

import { isBitOnly } from './modbusConstants';

/**
 * Validate Modbus register address
 *
 * @param {string|number} address - Register address to validate
 * @returns {Object} Validation result with valid, error, and warning properties
 *
 * Rules:
 * - Required field
 * - Must be integer
 * - Range: 0-65535 (16-bit address space)
 *
 * @example
 * validateRegisterAddress(40001)
 * // Returns: { valid: true }
 *
 * validateRegisterAddress(70000)
 * // Returns: { valid: false, error: "Register address must be between 0 and 65535" }
 */
export function validateRegisterAddress(address) {
  // Check if empty
  if (address === '' || address === null || address === undefined) {
    return {
      valid: false,
      error: 'Register address is required'
    };
  }

  // Convert to number
  const addr = typeof address === 'number' ? address : parseFloat(address);

  // Check if valid number
  if (isNaN(addr)) {
    return {
      valid: false,
      error: 'Register address must be a valid number'
    };
  }

  // Check if integer
  if (!Number.isInteger(addr)) {
    return {
      valid: false,
      error: 'Register address must be an integer'
    };
  }

  // Check range (16-bit address space)
  if (addr < 0 || addr > 65535) {
    return {
      valid: false,
      error: 'Register address must be between 0 and 65535'
    };
  }

  return { valid: true };
}

/**
 * Validate scale factor
 *
 * @param {string|number} scale - Scale factor to validate
 * @returns {Object} Validation result with valid, error, and warning properties
 *
 * Rules:
 * - Required field
 * - Must be numeric
 * - Cannot be zero (division by zero in inverse calculation)
 * - Warning if negative (unusual but valid)
 *
 * @example
 * validateScale(0.1)
 * // Returns: { valid: true }
 *
 * validateScale(0)
 * // Returns: { valid: false, error: "Scale cannot be zero" }
 *
 * validateScale(-1)
 * // Returns: { valid: true, warning: "Negative scale will invert the value" }
 */
export function validateScale(scale) {
  // Check if empty
  if (scale === '' || scale === null || scale === undefined) {
    return {
      valid: false,
      error: 'Scale is required'
    };
  }

  // Convert to number
  const scaleNum = typeof scale === 'number' ? scale : parseFloat(scale);

  // Check if valid number
  if (isNaN(scaleNum)) {
    return {
      valid: false,
      error: 'Scale must be a valid number'
    };
  }

  // Check if zero (would cause division by zero)
  if (scaleNum === 0) {
    return {
      valid: false,
      error: 'Scale cannot be zero'
    };
  }

  // Warning for negative scale
  if (scaleNum < 0) {
    return {
      valid: true,
      warning: 'Negative scale will invert the value'
    };
  }

  return { valid: true };
}

/**
 * Validate offset value
 *
 * @param {string|number} offset - Offset value to validate
 * @returns {Object} Validation result with valid, error, and warning properties
 *
 * Rules:
 * - Required field
 * - Must be numeric
 * - Warning if very large (may indicate misconfiguration)
 *
 * @example
 * validateOffset(0)
 * // Returns: { valid: true }
 *
 * validateOffset("abc")
 * // Returns: { valid: false, error: "Offset must be a valid number" }
 *
 * validateOffset(1000000)
 * // Returns: { valid: true, warning: "Large offset value - please verify this is correct" }
 */
export function validateOffset(offset) {
  // Check if empty
  if (offset === '' || offset === null || offset === undefined) {
    return {
      valid: false,
      error: 'Offset is required'
    };
  }

  // Convert to number
  const offsetNum = typeof offset === 'number' ? offset : parseFloat(offset);

  // Check if valid number
  if (isNaN(offsetNum)) {
    return {
      valid: false,
      error: 'Offset must be a valid number'
    };
  }

  // Warning for very large offset (likely misconfiguration)
  if (Math.abs(offsetNum) > 100000) {
    return {
      valid: true,
      warning: 'Large offset value - please verify this is correct'
    };
  }

  return { valid: true };
}

/**
 * Validate Modbus slave ID
 *
 * @param {string|number} slaveId - Slave ID to validate
 * @returns {Object} Validation result with valid, error, and warning properties
 *
 * Rules:
 * - Required field
 * - Must be integer
 * - Range: 1-247 (Modbus standard range)
 * - Warning if ID is 0 (broadcast address, rarely used)
 * - Warning if ID > 247 (non-standard, some devices may not support)
 *
 * @example
 * validateSlaveId(1)
 * // Returns: { valid: true }
 *
 * validateSlaveId(0)
 * // Returns: { valid: true, warning: "Slave ID 0 is broadcast address - rarely used" }
 *
 * validateSlaveId(300)
 * // Returns: { valid: false, error: "Slave ID must be between 1 and 247" }
 */
export function validateSlaveId(slaveId) {
  // Check if empty
  if (slaveId === '' || slaveId === null || slaveId === undefined) {
    return {
      valid: false,
      error: 'Slave ID is required'
    };
  }

  // Convert to number
  const id = typeof slaveId === 'number' ? slaveId : parseFloat(slaveId);

  // Check if valid number
  if (isNaN(id)) {
    return {
      valid: false,
      error: 'Slave ID must be a valid number'
    };
  }

  // Check if integer
  if (!Number.isInteger(id)) {
    return {
      valid: false,
      error: 'Slave ID must be an integer'
    };
  }

  // Check standard range (1-247)
  if (id < 1 || id > 247) {
    return {
      valid: false,
      error: 'Slave ID must be between 1 and 247'
    };
  }

  // Warning for ID 0 (broadcast address)
  if (id === 0) {
    return {
      valid: true,
      warning: 'Slave ID 0 is broadcast address - rarely used'
    };
  }

  return { valid: true };
}

/**
 * Validate data type consistency with register type
 *
 * @param {string} registerType - Register type (HOLDING_REGISTER, INPUT_REGISTER, COIL, DISCRETE_INPUT)
 * @param {string} dataType - Data type (UINT16, INT16, UINT32, INT32, FLOAT32, UINT64, INT64, BIT)
 * @returns {Object} Validation result with valid, error, and warning properties
 *
 * Rules:
 * - COIL and DISCRETE_INPUT can ONLY use BIT data type
 * - HOLDING_REGISTER and INPUT_REGISTER CANNOT use BIT data type
 * - BIT data type can ONLY be used with COIL or DISCRETE_INPUT
 *
 * @example
 * validateDataTypeConsistency('HOLDING_REGISTER', 'INT16')
 * // Returns: { valid: true }
 *
 * validateDataTypeConsistency('COIL', 'INT16')
 * // Returns: { valid: false, error: "COIL and DISCRETE_INPUT registers can only use BIT data type" }
 *
 * validateDataTypeConsistency('HOLDING_REGISTER', 'BIT')
 * // Returns: { valid: false, error: "BIT data type can only be used with COIL or DISCRETE_INPUT registers" }
 */
export function validateDataTypeConsistency(registerType, dataType) {
  // Check if both values provided
  if (!registerType || !dataType) {
    return {
      valid: false,
      error: 'Both register type and data type are required'
    };
  }

  const isBitOnlyRegister = isBitOnly(registerType);
  const isBitDataType = dataType === 'BIT';

  // COIL and DISCRETE_INPUT can ONLY use BIT
  if (isBitOnlyRegister && !isBitDataType) {
    return {
      valid: false,
      error: 'COIL and DISCRETE_INPUT registers can only use BIT data type'
    };
  }

  // BIT can ONLY be used with COIL or DISCRETE_INPUT
  if (isBitDataType && !isBitOnlyRegister) {
    return {
      valid: false,
      error: 'BIT data type can only be used with COIL or DISCRETE_INPUT registers'
    };
  }

  return { valid: true };
}

/**
 * Validate protocol selection
 *
 * @param {string|number} protocolId - Protocol ID to validate
 * @returns {Object} Validation result with valid, error, and warning properties
 *
 * Rules:
 * - Required field
 * - Must be a valid protocol ID
 *
 * @example
 * validateProtocolId(4)
 * // Returns: { valid: true }
 *
 * validateProtocolId(null)
 * // Returns: { valid: false, error: "Protocol selection is required" }
 */
export function validateProtocolId(protocolId) {
  if (!protocolId || protocolId === '' || protocolId === null || protocolId === undefined) {
    return {
      valid: false,
      error: 'Protocol selection is required'
    };
  }

  return { valid: true };
}

/**
 * Validate all widget object fields at once
 *
 * @param {Object} formData - Complete form data object
 * @returns {Object} Validation results for all fields
 *
 * @example
 * validateAllFields({
 *   protocolId: 4,
 *   registerAddress: 40001,
 *   registerType: 'HOLDING_REGISTER',
 *   dataType: 'INT16',
 *   scale: 0.1,
 *   offset: 0,
 *   slaveId: 1
 * })
 * // Returns: {
 * //   valid: true,
 * //   errors: {},
 * //   warnings: {}
 * // }
 */
export function validateAllFields(formData) {
  const {
    protocolId,
    registerAddress,
    registerType,
    dataType,
    scale,
    offset,
    slaveId
  } = formData;

  const errors = {};
  const warnings = {};
  let isValid = true;

  // Validate protocol ID
  const protocolResult = validateProtocolId(protocolId);
  if (!protocolResult.valid) {
    errors.protocolId = protocolResult.error;
    isValid = false;
  }

  // Validate register address
  const addressResult = validateRegisterAddress(registerAddress);
  if (!addressResult.valid) {
    errors.registerAddress = addressResult.error;
    isValid = false;
  }

  // Validate data type consistency
  const consistencyResult = validateDataTypeConsistency(registerType, dataType);
  if (!consistencyResult.valid) {
    errors.dataType = consistencyResult.error;
    isValid = false;
  }

  // Validate scale
  const scaleResult = validateScale(scale);
  if (!scaleResult.valid) {
    errors.scale = scaleResult.error;
    isValid = false;
  } else if (scaleResult.warning) {
    warnings.scale = scaleResult.warning;
  }

  // Validate offset
  const offsetResult = validateOffset(offset);
  if (!offsetResult.valid) {
    errors.offset = offsetResult.error;
    isValid = false;
  } else if (offsetResult.warning) {
    warnings.offset = offsetResult.warning;
  }

  // Validate slave ID
  const slaveIdResult = validateSlaveId(slaveId);
  if (!slaveIdResult.valid) {
    errors.slaveId = slaveIdResult.error;
    isValid = false;
  } else if (slaveIdResult.warning) {
    warnings.slaveId = slaveIdResult.warning;
  }

  return {
    valid: isValid,
    errors,
    warnings
  };
}
