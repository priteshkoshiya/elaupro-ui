import T from "../../libs/translate/Component";
import { Link } from "react-router-dom";

export default function ProjectDropdown({ project, copy, deleteProject }) {
	return (
		<>
			<div className="dropdown">
				<button
					className="btn-icn size-24 dropdown-toggle menu-arrow"
					type="button"
					data-bs-toggle="dropdown"
					aria-expanded="false"
				>
					<svg
						width="4"
						height="16"
						viewBox="0 0 4 16"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M2 16C1.45 16 0.979334 15.8043 0.588 15.413C0.196 15.021 0 14.55 0 14C0 13.45 0.196 12.979 0.588 12.587C0.979334 12.1957 1.45 12 2 12C2.55 12 3.021 12.1957 3.413 12.587C3.80433 12.979 4 13.45 4 14C4 14.55 3.80433 15.021 3.413 15.413C3.021 15.8043 2.55 16 2 16ZM2 10C1.45 10 0.979334 9.804 0.588 9.412C0.196 9.02067 0 8.55 0 8C0 7.45 0.196 6.979 0.588 6.587C0.979334 6.19567 1.45 6 2 6C2.55 6 3.021 6.19567 3.413 6.587C3.80433 6.979 4 7.45 4 8C4 8.55 3.80433 9.02067 3.413 9.412C3.021 9.804 2.55 10 2 10ZM2 4C1.45 4 0.979334 3.804 0.588 3.412C0.196 3.02067 0 2.55 0 2C0 1.45 0.196 0.979333 0.588 0.588C0.979334 0.196 1.45 0 2 0C2.55 0 3.021 0.196 3.413 0.588C3.80433 0.979333 4 1.45 4 2C4 2.55 3.80433 3.02067 3.413 3.412C3.021 3.804 2.55 4 2 4Z"
							fill="currentColor"
						/>
					</svg>
				</button>
				<div className="dropdown-menu dropdown-menu-end dropdown-base">
					<nav className="nav-dropdown">
						<Link to={`/projects/${project._id}`} className="nav-item">
							<svg
								width="12"
								height="12"
								viewBox="0 0 12 12"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M6.63017 1.79962L2.52517 6.14462C2.37017 6.30962 2.22017 6.63462 2.19017 6.85962L2.00517 8.47962C1.94017 9.06462 2.36017 9.46462 2.94017 9.36462L4.55017 9.08962C4.77517 9.04962 5.09017 8.88462 5.24517 8.71462L9.35017 4.36962C10.0602 3.61962 10.3802 2.76462 9.27517 1.71962C8.17517 0.68462 7.34017 1.04962 6.63017 1.79962Z"
									stroke="currentColor"
									strokeMiterlimit="10"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M5.94482 2.52539C6.15982 3.90539 7.27982 4.96039 8.66982 5.10039"
									stroke="currentColor"
									strokeMiterlimit="10"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M1.5 11H10.5"
									stroke="currentColor"
									strokeMiterlimit="10"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
							<T s="Edit Project" />
						</Link>
						<a href="#" className="nav-item" onClick={() => copy(project._id)}>
							<svg
								width="20"
								height="20"
								viewBox="0 0 20 20"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M13.3337 10.75V14.25C13.3337 17.1666 12.167 18.3333 9.25033 18.3333H5.75033C2.83366 18.3333 1.66699 17.1666 1.66699 14.25V10.75C1.66699 7.83329 2.83366 6.66663 5.75033 6.66663H9.25033C12.167 6.66663 13.3337 7.83329 13.3337 10.75Z"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M18.3337 5.74996V9.24996C18.3337 12.1666 17.167 13.3333 14.2503 13.3333H13.3337V10.75C13.3337 7.83329 12.167 6.66663 9.25033 6.66663H6.66699V5.74996C6.66699 2.83329 7.83366 1.66663 10.7503 1.66663H14.2503C17.167 1.66663 18.3337 2.83329 18.3337 5.74996Z"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
							<T s="Duplicate Project" />
						</a>
						<a
							href="#"
							className="nav-item"
							onClick={() => deleteProject(project._id)}
						>
							<svg
								width="12"
								height="12"
								viewBox="0 0 12 12"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M10.5 2.99023C8.835 2.82523 7.16 2.74023 5.49 2.74023C4.5 2.74023 3.51 2.79023 2.52 2.89023L1.5 2.99023"
									stroke="currentColor"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M4.25 2.485L4.36 1.83C4.44 1.355 4.5 1 5.345 1H6.655C7.5 1 7.565 1.375 7.64 1.835L7.75 2.485"
									stroke="currentColor"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M9.4252 4.57031L9.1002 9.60531C9.0452 10.3903 9.0002 11.0003 7.6052 11.0003H4.3952C3.0002 11.0003 2.9552 10.3903 2.9002 9.60531L2.5752 4.57031"
									stroke="currentColor"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M5.16504 8.25H6.83004"
									stroke="currentColor"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M4.75 6.25H7.25"
									stroke="currentColor"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
							<T s="Delete Project" />
						</a>
					</nav>
				</div>
			</div>
		</>
	);
}
