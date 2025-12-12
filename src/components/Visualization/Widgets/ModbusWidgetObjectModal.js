import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Modal } from 'react-bootstrap';
import ReactSelect from 'react-select';
import T from '../../../libs/translate/Component';
import {
  REGISTER_TYPES,
  DATA_TYPES,
  BYTE_ORDERS,
  MODBUS_DEFAULTS,
  requiresByteOrder,
  isBitOnly,
  getAvailableDataTypes
} from '../../../utils/modbusConstants';
import {
  parseModbusDataType,
  buildModbusDataType,
  parseCommunicationAddress,
  buildCommunicationAddress,
  calculateDisplayValue
} from '../../../utils/modbusDataTypeUtils';
import {
  validateRegisterAddress,
  validateScale,
  validateOffset,
  validateSlaveId,
  validateDataTypeConsistency,
  validateProtocolId,
  validateAllFields
} from '../../../utils/modbusValidation';

/**
 * ModbusWidgetObjectModal
 * Specialized modal for editing widget objects when the protocol is Modbus TCP
 *
 * Field Mapping:
 * - knx_address stores: "<protocol_id>:<register_address>" (e.g., "4:40001")
 * - data_type stores: "<register_type>:<data_type>:SCALE=<scale>:OFFSET=<offset>:SLAVEID=<id>:BYTEORDER=<order>"
 *
 * @param {Object} editObject - The widget object being edited
 * @param {Function} setEditObject - State setter for editObject
 * @param {Function} onSaveWidgetObject - Save callback from parent
 * @param {Array} protocols - Available Modbus TCP protocols
 * @param {string} widgetProtocolId - The protocol_id from the widget (auto-populated, not selectable)
 * @param {Object} widgetTypeInfo - Widget type information
 */
export default function ModbusWidgetObjectModal({
  editObject,
  setEditObject,
  onSaveWidgetObject,
  protocols = [],
  widgetProtocolId,
  widgetTypeInfo = {}
}) {
  // Form state - parsed from editObject
  const [formData, setFormData] = useState({
    name: '',
    protocolId: null,
    registerAddress: '',
    registerType: MODBUS_DEFAULTS.registerType,
    dataType: MODBUS_DEFAULTS.dataType,
    scale: MODBUS_DEFAULTS.scale,
    offset: MODBUS_DEFAULTS.offset,
    slaveId: MODBUS_DEFAULTS.slaveId,
    byteOrder: MODBUS_DEFAULTS.byteOrder,
    digits: MODBUS_DEFAULTS.digits,
    min: '',
    max: '',
    min_label: '',
    max_label: '',
    units: '',
    value_out: '',
    notif: 0,
    notif_value_raw: '',
    notif_interval: '',
    log: false
  });

  // Validation state
  const [errors, setErrors] = useState({});
  const [warnings, setWarnings] = useState({});

  // Track which object has been initialized to prevent useEffect from re-running
  const initializedObjectRef = useRef(null);

  // Helper function to check if a field is disabled
  const isDisable = (name) => {
    if (!editObject?.permissions) {
      return true;
    }
    return (
      editObject.permissions[name]?.unused ||
      editObject.permissions[name]?.readonly
    );
  };

  // Helper function to check if a field should be completely hidden (unused or readonly fields)
  const isHidden = (name) => {
    if (!editObject?.permissions) {
      return false; // Show field if no permissions (fallback)
    }
    return editObject.permissions[name]?.unused || editObject.permissions[name]?.readonly || false;
  };

  // Parse editObject data into form state when modal opens
  // Use a unique key to track if we've already initialized this specific object
  useEffect(() => {
    if (!editObject) {
      // Reset the ref when modal closes
      initializedObjectRef.current = null;
      return;
    }

    // Create a unique key for this object (use _id if available, otherwise id)
    const objectKey = editObject._id || editObject.id;

    // Skip if we've already initialized this exact object
    // This prevents the useEffect from re-running and overwriting user input
    if (initializedObjectRef.current === objectKey) {
      return;
    }

    // Mark this object as initialized
    initializedObjectRef.current = objectKey;

    // Parse communication_address (knx_address field): "4:40001"
    // Note: We ignore the protocolId from knx_address and use widgetProtocolId instead
    const addressData = parseCommunicationAddress(editObject.knx_address || '');

    // Parse data_type field: "HOLDING_REGISTER:INT16:SCALE=1:OFFSET=0:SLAVEID=1:BYTEORDER=ABCD"
    const dataTypeData = parseModbusDataType(editObject.data_type || '');

    // Parse notification type from notif field (can be number or JSON string)
    let notifType = 0;
    if (editObject.notif) {
      if (typeof editObject.notif === 'string' && editObject.notif.startsWith('{')) {
        try {
          notifType = JSON.parse(editObject.notif).type || 0;
        } catch (e) {
          notifType = parseInt(editObject.notif) || 0;
        }
      } else {
        notifType = parseInt(editObject.notif) || 0;
      }
    }

    // Set form data from parsed values
    // Use widgetProtocolId from widget instead of parsing from knx_address
    setFormData({
      name: editObject.name || '',
      protocolId: widgetProtocolId, // Use widget's protocol_id instead of object's stored value
      registerAddress: addressData.registerAddress,
      registerType: dataTypeData.registerType,
      dataType: dataTypeData.dataType,
      scale: dataTypeData.scale,
      offset: dataTypeData.offset,
      slaveId: dataTypeData.slaveId,
      byteOrder: dataTypeData.byteOrder,
      digits: editObject.digits ?? MODBUS_DEFAULTS.digits,
      min: editObject.min ?? '',
      max: editObject.max ?? '',
      min_label: editObject.min_label ?? '',
      max_label: editObject.max_label ?? '',
      units: editObject.units ?? '',
      value_out: editObject.value_out ?? '',
      notif: notifType,
      notif_value_raw: editObject.notif_value_raw ?? '',
      notif_interval: editObject.notif_interval ?? '',
      log: !!editObject.log
    });

    // Clear errors/warnings
    setErrors({});
    setWarnings({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editObject, widgetProtocolId]);

  // Build protocol options from available Modbus TCP protocols
  const protocolOptions = useMemo(() => {
    return protocols
      .filter(p => p.name === 'Modbus TCP')
      .map(p => {
        // Show displayName if present, with protocol type in parentheses
        let label = p.name;
        if (p.displayName && p.displayName.trim() !== '') {
          label = `${p.displayName} (${p.name})`;
        }
        return {
          value: p._id,
          label,
          protocol: p
        };
      });
  }, [protocols]);

  // Get selected protocol option
  const selectedProtocol = useMemo(() => {
    return protocolOptions.find(opt => opt.value === formData.protocolId) || null;
  }, [protocolOptions, formData.protocolId]);

  // Build register type options
  const registerTypeOptions = useMemo(() => {
    return REGISTER_TYPES.map(rt => ({
      value: rt.value,
      label: `${rt.label} (${rt.readWrite === 'both' ? 'R/W' : rt.readWrite === 'read' ? 'R' : 'W'})`,
      description: rt.description
    }));
  }, []);

  // Build data type options (filtered based on register type)
  const dataTypeOptions = useMemo(() => {
    const availableTypes = getAvailableDataTypes(formData.registerType);
    return availableTypes.map(dt => ({
      value: dt.value,
      label: dt.label,
      description: dt.description,
      useCase: dt.useCase
    }));
  }, [formData.registerType]);

  // Build byte order options
  const byteOrderOptions = useMemo(() => {
    return BYTE_ORDERS.map(bo => ({
      value: bo.value,
      label: `${bo.label} (${bo.description})`
    }));
  }, []);

  // Check if byte order field should be shown
  const showByteOrder = useMemo(() => {
    return requiresByteOrder(formData.dataType);
  }, [formData.dataType]);

  // Handle form field changes
  const handleFieldChange = (fieldName, value) => {
    const newFormData = { ...formData, [fieldName]: value };

    // Auto-adjust data type when register type changes
    if (fieldName === 'registerType') {
      const isBitOnlyType = isBitOnly(value);
      if (isBitOnlyType) {
        // Force BIT data type for COIL/DISCRETE_INPUT
        newFormData.dataType = 'BIT';
      } else if (formData.dataType === 'BIT') {
        // Switch to default data type if coming from BIT
        newFormData.dataType = MODBUS_DEFAULTS.dataType;
      }
    }

    setFormData(newFormData);

    // Clear field-specific error/warning when user types
    setErrors(prev => ({ ...prev, [fieldName]: undefined }));
    setWarnings(prev => ({ ...prev, [fieldName]: undefined }));
  };

  // Handle notification field changes
  const handleNotificationFieldChange = (e) => {
    const { name: fieldName, value: fieldValue } = e.target;
    handleFieldChange(fieldName, fieldValue);
  };

  // Validate individual field on blur
  const handleFieldBlur = (fieldName) => {
    let result = { valid: true };

    switch (fieldName) {
      case 'protocolId':
        result = validateProtocolId(formData.protocolId);
        break;
      case 'registerAddress':
        result = validateRegisterAddress(formData.registerAddress);
        break;
      case 'scale':
        result = validateScale(formData.scale);
        break;
      case 'offset':
        result = validateOffset(formData.offset);
        break;
      case 'slaveId':
        result = validateSlaveId(formData.slaveId);
        break;
      case 'dataType':
        result = validateDataTypeConsistency(formData.registerType, formData.dataType);
        break;
    }

    // Update errors and warnings
    if (!result.valid) {
      setErrors(prev => ({ ...prev, [fieldName]: result.error }));
    } else {
      setErrors(prev => ({ ...prev, [fieldName]: undefined }));
    }

    if (result.warning) {
      setWarnings(prev => ({ ...prev, [fieldName]: result.warning }));
    } else {
      setWarnings(prev => ({ ...prev, [fieldName]: undefined }));
    }
  };

  // Calculate live preview of display value
  const displayValuePreview = useMemo(() => {
    // Example raw value: 2550
    const exampleRawValue = 2550;
    const displayValue = calculateDisplayValue(
      exampleRawValue,
      formData.scale,
      formData.offset
    );

    return {
      raw: exampleRawValue,
      display: displayValue.toFixed(2)
    };
  }, [formData.scale, formData.offset]);

  // Handle save
  const handleSave = () => {
    // Validate all fields
    const validation = validateAllFields(formData);

    if (!validation.valid) {
      setErrors(validation.errors);
      setWarnings(validation.warnings);
      return;
    }

    // Build database strings from form data
    const knx_address = buildCommunicationAddress(
      formData.protocolId,
      formData.registerAddress
    );

    const data_type = buildModbusDataType({
      registerType: formData.registerType,
      dataType: formData.dataType,
      scale: formData.scale,
      offset: formData.offset,
      slaveId: formData.slaveId,
      byteOrder: formData.byteOrder
    });

    // Update editObject with new values
    // Note: direction is not saved because it's determined by the register type
    const updatedObject = {
      ...editObject,
      name: formData.name,
      knx_address,
      data_type,
      digits: formData.digits,
      min: formData.min,
      max: formData.max,
      min_label: formData.min_label,
      max_label: formData.max_label,
      units: formData.units,
      value_out: formData.value_out,
      notif: formData.notif,
      notif_value_raw: formData.notif_value_raw,
      notif_interval: formData.notif_interval,
      log: formData.log
    };

    // Call parent save handler with the updated object directly
    onSaveWidgetObject(updatedObject);

    // Close modal
    setEditObject(undefined);
  };

  // Handle cancel
  const handleCancel = () => {
    setEditObject(undefined);
  };

  if (!editObject) return null;

  return (
    <Modal
      show={!!editObject}
      dialogClassName="modal-dialog-centered"
      className="modal-form"
      size="lg"
    >
      <button
        type="button"
        className="cl-btn-close btn-icn"
        onClick={handleCancel}
      >
        <img src="/assets/images/icons/modal-close.svg" alt="Close" />
      </button>

      <div className="modal-body">
        <h3 className="fw-bold txt-color-dark-1 mb-4">
          <T s="Edit Modbus Widget Object" />
        </h3>

        {/* Object Name */}
        <div className="mb-4">
          <label htmlFor="inp-obname" className="h5 fw-medium mb-2">
            <T s="Object Name" />
          </label>
          <input
            type="text"
            name="name"
            id="inp-obname"
            className="form-control"
            value={formData.name}
            disabled={isDisable("name")}
            onChange={(e) => handleFieldChange('name', e.target.value)}
          />
        </div>

        {/* Connection Section */}
        <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h5 className="fw-bold mb-3">
            <T s="Connection" />
          </h5>

          {/* Slave ID */}
          <div className="mb-3">
            <label className="h6 fw-medium mb-2">
              <T s="Slave ID" /> <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              className="form-control"
              style={{ backgroundColor: 'white' }}
              value={formData.slaveId}
              onChange={(e) => handleFieldChange('slaveId', e.target.value)}
              onBlur={() => handleFieldBlur('slaveId')}
              onWheel={(e) => e.target.blur()}
              placeholder="1"
              min="1"
              max="247"
            />
            {errors.slaveId && (
              <small className="text-danger d-block mt-1">{errors.slaveId}</small>
            )}
            {warnings.slaveId && (
              <small className="text-warning d-block mt-1">{warnings.slaveId}</small>
            )}
            <small className="text-muted d-block mt-1">
              <T s="Modbus slave device ID (1-247)" />
            </small>
          </div>
        </div>

        {/* Data Configuration Section */}
        <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h5 className="fw-bold mb-3">
            <T s="Data Configuration" />
          </h5>

          {/* Register Type */}
          <div className="mb-3">
            <label className="h6 fw-medium mb-2">
              <T s="Register Type" /> <span className="text-danger">*</span>
            </label>
            <ReactSelect
              value={registerTypeOptions.find(opt => opt.value === formData.registerType)}
              onChange={(option) => handleFieldChange('registerType', option?.value || MODBUS_DEFAULTS.registerType)}
              options={registerTypeOptions}
              placeholder="Select register type..."
            />
            <small className="text-muted d-block mt-1">
              {REGISTER_TYPES.find(rt => rt.value === formData.registerType)?.description}
            </small>
          </div>

          {/* Register Address */}
          <div className="mb-3">
            <label className="h6 fw-medium mb-2">
              <T s="Register Address" /> <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              className="form-control"
              style={{ backgroundColor: 'white' }}
              value={formData.registerAddress}
              onChange={(e) => handleFieldChange('registerAddress', e.target.value)}
              onBlur={() => handleFieldBlur('registerAddress')}
              onWheel={(e) => e.target.blur()} // Prevent scroll from changing value
              placeholder="40001"
              min="0"
              max="65535"
            />
            {errors.registerAddress && (
              <small className="text-danger d-block mt-1">{errors.registerAddress}</small>
            )}
            <small className="text-muted d-block mt-1">
              <T s="Modbus register address (0-65535)" />
            </small>
          </div>

          {/* Data Type */}
          <div className="mb-3">
            <label className="h6 fw-medium mb-2">
              <T s="Data Type" /> <span className="text-danger">*</span>
            </label>
            <ReactSelect
              value={dataTypeOptions.find(opt => opt.value === formData.dataType)}
              onChange={(option) => handleFieldChange('dataType', option?.value || MODBUS_DEFAULTS.dataType)}
              onBlur={() => handleFieldBlur('dataType')}
              options={dataTypeOptions}
              placeholder="Select data type..."
              isDisabled={isBitOnly(formData.registerType)}
            />
            {errors.dataType && (
              <small className="text-danger d-block mt-1">{errors.dataType}</small>
            )}
            <small className="text-muted d-block mt-1">
              {DATA_TYPES.find(dt => dt.value === formData.dataType)?.useCase}
            </small>
          </div>

          {/* Byte Order (conditional) */}
          {showByteOrder && (
            <div className="mb-3">
              <label className="h6 fw-medium mb-2">
                <T s="Byte Order" /> <span className="text-danger">*</span>
              </label>
              <ReactSelect
                value={byteOrderOptions.find(opt => opt.value === formData.byteOrder)}
                onChange={(option) => handleFieldChange('byteOrder', option?.value || MODBUS_DEFAULTS.byteOrder)}
                options={byteOrderOptions}
                placeholder="Select byte order..."
              />
              <small className="text-muted d-block mt-1">
                <T s="Byte order for multi-register values (32-bit and above)" />
              </small>
            </div>
          )}
        </div>

        {/* Scaling & Conversion Section */}
        <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h5 className="fw-bold mb-3">
            <T s="Scaling & Conversion" />
          </h5>

          {/* Scale */}
          <div className="mb-3">
            <label className="h6 fw-medium mb-2">
              <T s="Scale" /> <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              step="any"
              className="form-control"
              style={{ backgroundColor: 'white' }}
              value={formData.scale}
              onChange={(e) => handleFieldChange('scale', e.target.value)}
              onBlur={() => handleFieldBlur('scale')}
              onWheel={(e) => e.target.blur()}
              placeholder="1"
            />
            {errors.scale && (
              <small className="text-danger d-block mt-1">{errors.scale}</small>
            )}
            {warnings.scale && (
              <small className="text-warning d-block mt-1">{warnings.scale}</small>
            )}
            <small className="text-muted d-block mt-1">
              <T s="Multiply raw value by this factor (e.g., 0.1 for divide by 10)" />
            </small>
          </div>

          {/* Offset */}
          <div className="mb-3">
            <label className="h6 fw-medium mb-2">
              <T s="Offset" /> <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              step="any"
              className="form-control"
              style={{ backgroundColor: 'white' }}
              value={formData.offset}
              onChange={(e) => handleFieldChange('offset', e.target.value)}
              onBlur={() => handleFieldBlur('offset')}
              onWheel={(e) => e.target.blur()}
              placeholder="0"
            />
            {errors.offset && (
              <small className="text-danger d-block mt-1">{errors.offset}</small>
            )}
            {warnings.offset && (
              <small className="text-warning d-block mt-1">{warnings.offset}</small>
            )}
            <small className="text-muted d-block mt-1">
              <T s="Add this value after scaling (e.g., -273.15 for Kelvin to Celsius)" />
            </small>
          </div>

          {/* Decimal Places and Units */}
          {(!isHidden("digits") || !isHidden("units")) && (
            <div className="row mb-3">
              {!isHidden("digits") && (
                <div className={isHidden("units") ? "col-md-12" : "col-md-6"}>
                  <div>
                    <label className="h6 fw-medium mb-2">
                      <T s="Decimal Places" />
                    </label>
                    <input
                      type="number"
                      name="digits"
                      className="form-control"
                      style={{ backgroundColor: isDisable("digits") ? undefined : 'white' }}
                      value={formData.digits}
                      disabled={isDisable("digits")}
                      onChange={(e) => handleFieldChange('digits', parseInt(e.target.value) || 0)}
                      onWheel={(e) => e.target.blur()}
                      placeholder="0"
                      min="0"
                      max="10"
                    />
                    <small className="text-muted d-block mt-1">
                      <T s="Number of decimal places to display" />
                    </small>
                  </div>
                </div>
              )}
              {!isHidden("units") && (
                <div className={isHidden("digits") ? "col-md-12" : "col-md-6"}>
                  <div>
                    <label className="h6 fw-medium mb-2">
                      <T s="Units" />
                    </label>
                    <input
                      type="text"
                      name="units"
                      className="form-control"
                      style={{ backgroundColor: isDisable("units") ? undefined : 'white' }}
                      value={formData.units}
                      disabled={isDisable("units")}
                      onChange={(e) => handleFieldChange('units', e.target.value)}
                      placeholder="e.g., °C, kW, V"
                    />
                    <small className="text-muted d-block mt-1">
                      <T s="Unit of measurement" />
                    </small>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Range Values (Min/Max) */}
          {(!isHidden("min") || !isHidden("max")) && (
            <div className="row mb-3">
              {!isHidden("min") && (
                <div className={isHidden("max") ? "col-md-12" : "col-md-6"}>
                  <div>
                    <label htmlFor="inp-obrmin" className="h6 fw-medium mb-2">
                      <T s="Range - Min" />
                    </label>
                    <input
                      type="text"
                      name="min"
                      id="inp-obrmin"
                      className="form-control"
                      style={{ backgroundColor: isDisable("min") ? undefined : 'white' }}
                      value={formData.min}
                      disabled={isDisable("min")}
                      onChange={(e) => handleFieldChange('min', e.target.value)}
                    />
                  </div>
                </div>
              )}
              {!isHidden("max") && (
                <div className={isHidden("min") ? "col-md-12" : "col-md-6"}>
                  <div>
                    <label htmlFor="inp-obrmax" className="h6 fw-medium mb-2">
                      <T s="Range - Max" />
                    </label>
                    <input
                      type="text"
                      name="max"
                      id="inp-obrmax"
                      className="form-control"
                      style={{ backgroundColor: isDisable("max") ? undefined : 'white' }}
                      value={formData.max}
                      disabled={isDisable("max")}
                      onChange={(e) => handleFieldChange('max', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Range Labels (Min/Max Labels) */}
          {(!isHidden("min_label") || !isHidden("max_label")) && (
            <div className="row mb-3">
              {!isHidden("min_label") && (
                <div className={isHidden("max_label") ? "col-md-12" : "col-md-6"}>
                  <div>
                    <label htmlFor="inp-oblabmin" className="h6 fw-medium mb-2">
                      <T s="Label - Min" />
                    </label>
                    <input
                      type="text"
                      name="min_label"
                      id="inp-oblabmin"
                      className="form-control"
                      style={{ backgroundColor: isDisable("min_label") ? undefined : 'white' }}
                      value={formData.min_label}
                      disabled={isDisable("min_label")}
                      onChange={(e) => handleFieldChange('min_label', e.target.value)}
                    />
                  </div>
                </div>
              )}
              {!isHidden("max_label") && (
                <div className={isHidden("min_label") ? "col-md-12" : "col-md-6"}>
                  <div>
                    <label htmlFor="inp-oblabmax" className="h6 fw-medium mb-2">
                      <T s="Label - Max" />
                    </label>
                    <input
                      type="text"
                      name="max_label"
                      id="inp-oblabmax"
                      className="form-control"
                      style={{ backgroundColor: isDisable("max_label") ? undefined : 'white' }}
                      value={formData.max_label}
                      disabled={isDisable("max_label")}
                      onChange={(e) => handleFieldChange('max_label', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Live Formula Preview */}
          <div className="p-3 mt-3" style={{ backgroundColor: '#e9ecef', borderRadius: '6px' }}>
            <div className="mb-2">
              <strong><T s="Formula" />:</strong>{' '}
              <code>Display = (Raw × {formData.scale}) + {formData.offset}</code>
            </div>
            <div>
              <strong><T s="Example" />:</strong>{' '}
              <span>
                Raw value {displayValuePreview.raw} → Display value{' '}
                <strong>{displayValuePreview.display}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Value (for push button widgets) */}
        {editObject?.isValueVisible && (
          <div className="mb-4">
            <label htmlFor="inp-pbvalue" className="h5 fw-medium mb-2">
              <T s="Value" />
            </label>
            <input
              type="number"
              name="value_out"
              id="inp-pbvalue"
              className="form-control"
              style={{ backgroundColor: isDisable("value_out") ? undefined : 'white' }}
              value={formData.value_out}
              disabled={isDisable("value_out")}
              onChange={(e) => handleFieldChange('value_out', e.target.value)}
              onWheel={(e) => e.target.blur()}
            />
          </div>
        )}

        {/* Notifications Section */}
        <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h5 className="fw-bold mb-3">
            <T s="Notifications" />
          </h5>

          <div className="row">
            <div className="col-md-4">
              <div className="mb-3">
                <label className="h6 fw-medium mb-2" htmlFor="notif-type">
                  <T s="Type" />
                </label>
                <select
                  className="form-select"
                  style={{ backgroundColor: isDisable("notif") ? undefined : 'white' }}
                  name="notif"
                  id="notif-type"
                  value={formData.notif}
                  disabled={isDisable("notif")}
                  onChange={handleNotificationFieldChange}
                >
                  <option value={0}><T s="No" /></option>
                  <option value={1}><T s="Equal" /></option>
                  <option value={2}><T s="Greater than" /></option>
                  <option value={3}><T s="Lower than" /></option>
                </select>
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="inp-obnotifval" className="h6 fw-medium mb-2">
                  <T s="Value" />
                </label>
                <input
                  type="number"
                  name="notif_value_raw"
                  id="inp-obnotifval"
                  className="form-control"
                  style={{ backgroundColor: (isDisable("notif_value_raw") || parseInt(formData.notif) === 0) ? undefined : 'white' }}
                  value={formData.notif_value_raw}
                  disabled={isDisable("notif_value_raw") || parseInt(formData.notif) === 0}
                  onChange={handleNotificationFieldChange}
                  onWheel={(e) => e.target.blur()}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="inp-obinterval" className="h6 fw-medium mb-2">
                  <T s="Interval (s)" />
                </label>
                <input
                  type="number"
                  name="notif_interval"
                  id="inp-obinterval"
                  className="form-control"
                  style={{ backgroundColor: (isDisable("notif_interval") || parseInt(formData.notif) === 0) ? undefined : 'white' }}
                  value={formData.notif_interval}
                  disabled={isDisable("notif_interval") || parseInt(formData.notif) === 0}
                  onChange={handleNotificationFieldChange}
                  onWheel={(e) => e.target.blur()}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Log Historical Values */}
        <div className="mb-4">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="ob-ch-log"
              name="log"
              checked={formData.log}
              disabled={isDisable("log")}
              onChange={(e) => handleFieldChange('log', e.target.checked)}
            />
            <label className="form-check-label ms-2" htmlFor="ob-ch-log">
              <T s="Log historical values" />
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex gap-2 mt-4">
          <button onClick={handleSave} className="cl-btn flex-grow-1">
            <T s="Save" />
          </button>
          <button onClick={handleCancel} className="cl-btn-outline flex-grow-1">
            <T s="Cancel" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
