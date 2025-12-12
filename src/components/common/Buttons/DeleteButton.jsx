import React from "react";
import PropTypes from "prop-types";
import deleteImg from "./images/delete.svg";

/**
 * Reusable delete button component
 * 
 * @param {Object} props Component props
 * @param {Function} props.onClick Function to call when button is clicked
 * @param {string} props.title Tooltip text for the button
 * @param {string} props.className Additional CSS classes
 * @param {boolean} props.visible Control visibility of the button
 * @param {Object} props.style Additional inline styles
 */
const DeleteButton = ({
  onClick,
  title = "Delete",
  className = "",
  visible = true,
  style = {},
  ...rest
}) => {
  const baseClass = "btn-icn size-30 bord-circle";
  
  // Combine base class with any additional classes
  const combinedClassName = `${baseClass} ${className}`.trim();
  
  // Combine style props with visibility
  const combinedStyle = {
    ...style,
    visibility: visible ? "visible" : "hidden"
  };

  return (
    <button
      type="button"
      className={combinedClassName}
      onClick={onClick}
      title={title}
      style={combinedStyle}
      {...rest}
    >
      <img alt="delete icon" src={deleteImg} />
    </button>
  );
};

DeleteButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  title: PropTypes.string,
  className: PropTypes.string,
  visible: PropTypes.bool,
  style: PropTypes.object
};

export default DeleteButton;