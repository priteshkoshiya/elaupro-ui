import React from "react";
import { Link } from "react-router-dom";
import T from "../../../libs/translate/Component";

function DeviceCategoryButton({ project_id, checkPermission }) {
  return (
    <Link
      to={`/projects/${project_id}/device-categories`}
      className="cl-btn c-transp c-dark-3 s-sm ms-3"
      data-permission={"categories"}
      onClick={checkPermission}
    >
      <CategoryIcon />
      <T s="Categories" />
    </Link>
  );
}

function CategoryIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      className="pr-3"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10.3081 7.3999H14.6831"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.31689 7.3999L5.94189 8.0249L7.81689 6.1499"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.3081 13.2334H14.6831"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.31689 13.2334L5.94189 13.8584L7.81689 11.9834"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.49984 18.3334H12.4998C16.6665 18.3334 18.3332 16.6667 18.3332 12.5001V7.50008C18.3332 3.33341 16.6665 1.66675 12.4998 1.66675H7.49984C3.33317 1.66675 1.6665 3.33341 1.6665 7.50008V12.5001C1.6665 16.6667 3.33317 18.3334 7.49984 18.3334Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export { DeviceCategoryButton };