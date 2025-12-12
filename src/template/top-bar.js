import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useParams } from "react-router";
import { deleteActiveProject } from "../reducers/active-project";
import { logoutApi } from "../api";
import { Dropdown } from "react-bootstrap";
import contactListSvg from "./images/contact-list.svg";
import ImageAlt from "../components/Helpers/ImageAlt";
import toInitials from "../libs/toInitials";

import T from "../libs/translate/Component";
import t from "../libs/translate/function";

const CustomToggle = React.forwardRef(({ children, onClick }, ref) => (
  <a
    href=""
    ref={ref}
    onClick={(e) => {
      e.preventDefault();
      onClick(e);
    }}
  >
    {children}
    &#x25bc;
  </a>
));

function TopBar({ onMobileMenuToggle, isMobileMenuOpen }) {
  const {
    active_project = {},
    buildings = [],
    account = {},
  } = useSelector((select) => select);
  const { project_id = "*", building_id } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const dispatch = useDispatch();

  const closeProject = () => {
    dispatch(deleteActiveProject());
    navigate("/projects");
  };

  const createUrl = (_id) => {
    const s = pathname.split("/").reverse();
    if (s.length < 2) {
      return "/";
    }
    if (s[1] === "buildings") {
      return `/projects/${project_id}/buildings/${_id}`;
    }
    return `/projects/${project_id}/buildings/${_id}/${s[0]}`;
  };

  const building = useMemo(() => {
    if (building_id === "*" && buildings.length > 0) {
      const url = createUrl(buildings[0]._id);
      navigate(url);
      return { ...buildings[0] };
    }
    return buildings.find((f) => f._id === building_id);
  }, [buildings, building_id]);

  const onLogout = () => {
    logoutApi().finally(() => {
      window.location = "/login";
    });
  };

  return (
    <section className="topbar">
      {/* Mobile hamburger menu button */}
      <button
        className={`hamburger-menu ${isMobileMenuOpen ? 'active' : ''}`}
        onClick={onMobileMenuToggle}
        aria-label="Toggle mobile menu"
        aria-expanded={isMobileMenuOpen}
      >
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
      </button>

      <div className="cl-tabs-line column-gap-3" id={"left_top_menu"}>
        {active_project._id && (
          <div className="cl-tabs-line">
            <div className="cl-tab  pe-0">
              {active_project?.name || "Project Noname"}
              <button onClick={closeProject} className="btn btn-link">
                <img src={"/assets/images/icons/close.svg"} />
              </button>
            </div>
          </div>
        )}
        {building && (
          <div className="cl-tabs-line ml-2">
            <div className="cl-tab  pe-0">
              <Dropdown style={{ marginLeft: 10 }}>
                <Dropdown.Toggle
                  as={CustomToggle}
                  id="dropdown-custom-components"
                >
                  <span className="txt-color-info">{building?.name || ""}</span>
                </Dropdown.Toggle>

                <Dropdown.Menu renderOnMount={true} defaultValue={building._id}>
                  {buildings.map((b) => {
                    return (
                      <Dropdown.Item
                        eventKey={b._id}
                        key={b._id}
                        onClick={(e) => navigate(createUrl(b._id))}
                      >
                        {b.name}
                      </Dropdown.Item>
                    );
                  })}
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        )}
      </div>
      <div className="dropdown dropdown-settings ms-auto">
        <button
          className="btn-icn size-42 dropdown-toggle menu-arrow"
          type="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeMiterlimit="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 12.8799V11.1199C2 10.0799 2.85 9.21994 3.9 9.21994C5.71 9.21994 6.45 7.93994 5.54 6.36994C5.02 5.46994 5.33 4.29994 6.24 3.77994L7.97 2.78994C8.76 2.31994 9.78 2.59994 10.25 3.38994L10.36 3.57994C11.26 5.14994 12.74 5.14994 13.65 3.57994L13.76 3.38994C14.23 2.59994 15.25 2.31994 16.04 2.78994L17.77 3.77994C18.68 4.29994 18.99 5.46994 18.47 6.36994C17.56 7.93994 18.3 9.21994 20.11 9.21994C21.15 9.21994 22.01 10.0699 22.01 11.1199V12.8799C22.01 13.9199 21.16 14.7799 20.11 14.7799C18.3 14.7799 17.56 16.0599 18.47 17.6299C18.99 18.5399 18.68 19.6999 17.77 20.2199L16.04 21.2099C15.25 21.6799 14.23 21.3999 13.76 20.6099L13.65 20.4199C12.75 18.8499 11.27 18.8499 10.36 20.4199L10.25 20.6099C9.78 21.3999 8.76 21.6799 7.97 21.2099L6.24 20.2199C5.33 19.6999 5.02 18.5299 5.54 17.6299C6.45 16.0599 5.71 14.7799 3.9 14.7799C2.85 14.7799 2 13.9199 2 12.8799Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeMiterlimit="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="dropdown-menu">
          <nav className="nav-dropdown">
            <Link className="nav-item" disabled={true}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 12.8799V11.1199C2 10.0799 2.85 9.21994 3.9 9.21994C5.71 9.21994 6.45 7.93994 5.54 6.36994C5.02 5.46994 5.33 4.29994 6.24 3.77994L7.97 2.78994C8.76 2.31994 9.78 2.59994 10.25 3.38994L10.36 3.57994C11.26 5.14994 12.74 5.14994 13.65 3.57994L13.76 3.38994C14.23 2.59994 15.25 2.31994 16.04 2.78994L17.77 3.77994C18.68 4.29994 18.99 5.46994 18.47 6.36994C17.56 7.93994 18.3 9.21994 20.11 9.21994C21.15 9.21994 22.01 10.0699 22.01 11.1199V12.8799C22.01 13.9199 21.16 14.7799 20.11 14.7799C18.3 14.7799 17.56 16.0599 18.47 17.6299C18.99 18.5399 18.68 19.6999 17.77 20.2199L16.04 21.2099C15.25 21.6799 14.23 21.3999 13.76 20.6099L13.65 20.4199C12.75 18.8499 11.27 18.8499 10.36 20.4199L10.25 20.6099C9.78 21.3999 8.76 21.6799 7.97 21.2099L6.24 20.2199C5.33 19.6999 5.02 18.5299 5.54 17.6299C6.45 16.0599 5.71 14.7799 3.9 14.7799C2.85 14.7799 2 13.9199 2 12.8799Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <T s="Settings" />
            </Link>
            <Link to={`/contact-list`} className="nav-item gap-2">
              <img src={contactListSvg} />
              <T s="Contact List" />
            </Link>
          </nav>
        </div>
      </div>
      <div className="dropdown dropdown-profile ms-2">
        <button
          className="btn-icn size-42 dropdown-toggle has-arrow menu-arrow"
          type="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <div className="image-avatar">
            <ImageAlt
              src="/api/v1/account/image/show"
              alt={toInitials(
                `${account?.profile?.firstName} ${account?.profile?.lastName}`,
              )}
            />
          </div>
        </button>
        <div className="dropdown-menu">
          <div className="user-info">
            <div className="row g-0 align-items-center">
              <div className="col-auto ">
                <div className="image-avatar" style={{ width: 48, height: 48 }}>
                  <ImageAlt
                    src="/api/v1/account/image/show"
                    alt={toInitials(
                      `${account?.profile?.firstName} ${account?.profile?.lastName}`,
                    )}
                  />
                </div>
              </div>
              <div className="col ps-3">
                <h4 className="fw-bold mb-0">
                  {account?.profile?.firstName || "User X"}
                </h4>
                <div className="ph-4 fw-medium user-email">
                  {account?.login}
                </div>
              </div>
            </div>
          </div>
          <nav className="nav-dropdown">
            <Link to={`account`} className="nav-item">
              <svg
                width="22"
                height="23"
                viewBox="0 0 22 23"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.9998 11.8735C13.5311 11.8735 15.5832 9.82143 15.5832 7.29012C15.5832 4.75882 13.5311 2.70679 10.9998 2.70679C8.46853 2.70679 6.4165 4.75882 6.4165 7.29012C6.4165 9.82143 8.46853 11.8735 10.9998 11.8735Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M18.8743 21.0402C18.8743 17.4927 15.3451 14.6235 11.0001 14.6235C6.65514 14.6235 3.12598 17.4927 3.12598 21.0402"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <T s="View Account" />
            </Link>
            <a
              className="nav-item"
              disabled={true}
              href="https://elausys.com/elaupro-files/guide/elaupro_quickstart_guide.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="22"
                height="23"
                viewBox="0 0 22 23"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15.5835 17.7678H11.9168L7.83765 20.4811C7.23265 20.8844 6.41683 20.4536 6.41683 19.7203V17.7678C3.66683 17.7678 1.8335 15.9345 1.8335 13.1845V7.68441C1.8335 4.93441 3.66683 3.10107 6.41683 3.10107H15.5835C18.3335 3.10107 20.1668 4.93441 20.1668 7.68441V13.1845C20.1668 15.9345 18.3335 17.7678 15.5835 17.7678Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M11.0002 11.2869V11.0944C11.0002 10.4711 11.3852 10.1411 11.7702 9.87522C12.146 9.61855 12.5218 9.28856 12.5218 8.68356C12.5218 7.84023 11.8435 7.16187 11.0002 7.16187C10.1568 7.16187 9.47852 7.84023 9.47852 8.68356"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.9957 13.4776H11.004"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <T s="Quick Start Guide" />
            </a>

            <a
              href="https://elausys.com/docs-category/elaupro/"
              target="_blank"
              className="nav-item"
            >
              <svg
                width="22"
                height="23"
                viewBox="0 0 22 23"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15.5835 17.7678H11.9168L7.83765 20.4811C7.23265 20.8844 6.41683 20.4536 6.41683 19.7203V17.7678C3.66683 17.7678 1.8335 15.9345 1.8335 13.1845V7.68441C1.8335 4.93441 3.66683 3.10107 6.41683 3.10107H15.5835C18.3335 3.10107 20.1668 4.93441 20.1668 7.68441V13.1845C20.1668 15.9345 18.3335 17.7678 15.5835 17.7678Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M11.0002 11.2869V11.0944C11.0002 10.4711 11.3852 10.1411 11.7702 9.87522C12.146 9.61855 12.5218 9.28856 12.5218 8.68356C12.5218 7.84023 11.8435 7.16187 11.0002 7.16187C10.1568 7.16187 9.47852 7.84023 9.47852 8.68356"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.9957 13.4776H11.004"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <T s="Help" />
            </a>
            <hr className="divider" />
            <a href="#" className="nav-item" onClick={onLogout}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7.4165 6.29995C7.67484 3.29995 9.2165 2.07495 12.5915 2.07495H12.6998C16.4248 2.07495 17.9165 3.56662 17.9165 7.29162V12.725C17.9165 16.45 16.4248 17.9416 12.6998 17.9416H12.5915C9.2415 17.9416 7.69984 16.7333 7.42484 13.7833"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12.4999 10H3.0166"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4.87516 7.20825L2.0835 9.99992L4.87516 12.7916"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <T s="Log Out" />
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}

export default TopBar;
