import React from 'react';

// Base SVG component that all icons will use
const IconBase = ({ children, width = "20", height = "20" }) => (
  <svg
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {children}
  </svg>
);

// Reusable path components
const SvgPath = ({ d, ...props }) => (
  <path
    d={d}
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  />
);

// Protocol paths
const ProtocolPaths = () => (
  <>
    <SvgPath 
      d="M16.6665 10.1665V11.5833C16.6665 14.2083 15.1665 15.3333 12.9165 15.3333H5.4165C3.1665 15.3333 1.6665 14.2083 1.6665 11.5833V7.08325C1.6665 4.45825 3.1665 3.33325 5.4165 3.33325H7.6665C7.55817 3.64992 7.49984 3.99992 7.49984 4.37492V7.62494C7.49984 8.43327 7.7665 9.11659 8.2415 9.59159C8.7165 10.0666 9.39984 10.3333 10.2082 10.3333V11.4916C10.2082 11.9166 10.6915 12.1749 11.0498 11.9415L13.4582 10.3333H15.6248C15.9998 10.3333 16.3498 10.2749 16.6665 10.1665Z"
      strokeMiterlimit="10"
    />
    <SvgPath 
      d="M18.3333 4.37508V7.6251C18.3333 8.86677 17.7 9.80004 16.6667 10.1667C16.35 10.275 16 10.3334 15.625 10.3334H13.4583L11.05 11.9417C10.6917 12.175 10.2083 11.9168 10.2083 11.4918V10.3334C9.4 10.3334 8.71667 10.0668 8.24167 9.59176C7.76667 9.11676 7.5 8.43343 7.5 7.6251V4.37508C7.5 4.00008 7.55833 3.65008 7.66667 3.33341C8.03333 2.30008 8.96667 1.66675 10.2083 1.66675H15.625C17.25 1.66675 18.3333 2.75008 18.3333 4.37508Z"
      strokeMiterlimit="10"
    />
    <SvgPath 
      d="M6.1665 18.3333H12.1665"
      strokeMiterlimit="10"
    />
    <SvgPath 
      d="M9.1665 15.3333V18.3332"
      strokeMiterlimit="10"
    />
    <SvgPath d="M15.4129 6.04167H15.4204" />
    <SvgPath d="M13.0799 6.04167H13.0874" />
    <SvgPath d="M10.7459 6.04167H10.7534" />
  </>
);

// Server/Widget paths
const ServerWidgetPaths = () => (
  <>
    <SvgPath
      d="M10.8416 2.43359L15.7583 4.61693C17.1749 5.24193 17.1749 6.27526 15.7583 6.90026L10.8416 9.08359C10.2833 9.33359 9.3666 9.33359 8.80827 9.08359L3.8916 6.90026C2.47493 6.27526 2.47493 5.24193 3.8916 4.61693L8.80827 2.43359C9.3666 2.18359 10.2833 2.18359 10.8416 2.43359Z"
    />
    <SvgPath
      d="M2.5 9.16699C2.5 9.86699 3.025 10.6753 3.66667 10.9587L9.325 13.4753C9.75833 13.667 10.25 13.667 10.675 13.4753L16.3333 10.9587C16.975 10.6753 17.5 9.86699 17.5 9.16699"
    />
    <SvgPath
      d="M2.5 13.333C2.5 14.108 2.95833 14.808 3.66667 15.1247L9.325 17.6413C9.75833 17.833 10.25 17.833 10.675 17.6413L16.3333 15.1247C17.0417 14.808 17.5 14.108 17.5 13.333"
    />
  </>
);

// Widget icon
const WidgetIcon = () => (
  <IconBase>
    <ServerWidgetPaths />
  </IconBase>
);

// User icon
const UserIcon = () => (
  <IconBase width="22" height="23">
    <SvgPath
      d="M10.9998 11.8735C13.5311 11.8735 15.5832 9.82143 15.5832 7.29012C15.5832 4.75882 13.5311 2.70679 10.9998 2.70679C8.46853 2.70679 6.4165 4.75882 6.4165 7.29012C6.4165 9.82143 8.46853 11.8735 10.9998 11.8735Z"
    />
    <SvgPath
      d="M18.8743 21.0402C18.8743 17.4927 15.3451 14.6235 11.0001 14.6235C6.65514 14.6235 3.12598 17.4927 3.12598 21.0402"
    />
  </IconBase>
);

// Protocol icon
const ProtocolIcon = () => (
  <IconBase>
    <ProtocolPaths />
  </IconBase>
);

// Server icon
const ServerIcon = () => (
  <IconBase>
    <ServerWidgetPaths />
  </IconBase>
);

// Dashboard icon
const DashboardIcon = () => (
  <IconBase>
    <ProtocolPaths />
  </IconBase>
);

// Export all icons
export { WidgetIcon, UserIcon, ProtocolIcon, ServerIcon, DashboardIcon };