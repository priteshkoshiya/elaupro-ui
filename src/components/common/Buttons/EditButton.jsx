import React from "react";
import { Link } from "react-router-dom";
import defaultEditIcon from "./images/edit.svg";

/**
 * Reusable edit button component
 * @param {Object} props - Component props
 * @param {string} props.icon - Image source for the icon (defaults to edit icon)
 * @param {function} props.onClick - Click handler function
 * @param {string} props.to - URL for Link component (required if isLink=true)
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.hidden - Whether button should be hidden
 * @param {string} props.alt - Alt text for the icon
 * @param {React.ReactNode} props.children - Optional child elements
 */
const EditButton = ({
  icon = defaultEditIcon,
  onClick,
  to = "",
  className = "",
  hidden = false,
  alt = "edit",
  children,
  ...rest
}) => {
  const baseClasses = "btn-icn size-30 bord-circle ms-2";
  const buttonClasses = `${baseClasses} ${className}`;
  const style = hidden ? { visibility: "hidden" } : {};

  if (to !== "") {
    return (
      <Link to={to} className={buttonClasses} style={style} {...rest}>
        {icon && <img src={icon} alt={alt} />}
        {children}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={buttonClasses} style={style} {...rest}>
      {icon && <img src={icon} alt={alt} />}
      {children}
    </button>
  );
};

export default EditButton;