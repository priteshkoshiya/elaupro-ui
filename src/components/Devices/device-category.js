import React, { useMemo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteCategory, updateCategory } from "../../reducers/categories";
import ReactTable, { selectColumn } from "../ReactTable";
import confirmModal from "../Modals/Confirm";

import {
	addDeviceCategoryAPI,
	deleteDeviceCategoryAPI,
	updateDeviceCategoryAPI,
} from "../../api";
import { useParams } from "react-router";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import { DeviceCategoryModal} from "../common/Modal/DeviceCategoryModal";

const defaultColumns = (props) => [
	selectColumn,
	{
		accessorFn: (row) => ({ name: row.name, id: row._id, icon: row.icon }),
		id: "name",
		cell: (info) => {
			const { icon, name } = info.getValue();
			return (
				<div className="row g-0 align-items-center flex-nowrap">
					<div className="col-auto">
						<div className="mini-ava">
							{icon ? (
								<i className={icon}></i>
							) : (
								<img src="/assets/images/icons/opened-door-aperture.svg" />
							)}
						</div>
					</div>
					<span className="fw-bold txt-color-dark-2 pl-1">{name}</span>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="CATEGORY" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "description",
		cell: (info) => info.getValue(),
		header: () => (
			<span>
				<T s="Description" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ light: row.light, _id: row._id }),
		id: "light",
		cell: (info) => {
			const { light, _id } = info.getValue();
			return (
				<div className="form-switch">
					<input
						className="form-check-input s-sm"
						name="light"
						checked={!!light}
						onChange={(e) => {
							props.updateSwitchers(e, _id);
						}}
						type="checkbox"
						role="switch"
					/>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Lights" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ shutter: row.shutter, _id: row._id }),
		id: "shutter",
		cell: (info) => {
			const { shutter, _id } = info.getValue();
			return (
				<div className="form-switch">
					<input
						className="form-check-input s-sm"
						name="shutter"
						checked={!!shutter}
						onChange={(e) => {
							props.updateSwitchers(e, _id);
						}}
						type="checkbox"
						role="switch"
					/>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Shutters" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => row,
		id: "permissions",
		cell: (info) => {
			const row = info.getValue();
			return (
				<div className="form-number">
					<button
						className="num-contrls ctr-minus"
						onClick={(e) => props.updatePermissions(-1, row)}
					>
						-
					</button>
					<input
						type="number"
						min="1"
						max="999"
						step="1"
						name="permissions"
						value={row?.permissions || 0}
					/>
					<button
						className="num-contrls ctr-plus"
						onClick={() => props.updatePermissions(1, row)}
					>
						+
					</button>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Permissions" />
			</span>
		),
		footer: (props) => props.column.id,
	},

	{
		id: "action",
		accessorFn: (row) => row,
		cell: (info) => {
			const row = info.getValue();
			return (
				<>
					<a
						onClick={() => props.onEdit({ ...row })}
						className="btn-icn size-30 bord-circle"
					>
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
					</a>
					<a
						href="#"
						className="btn-icn size-30 bord-circle ms-2"
						onClick={() => props.onDelete(row._id)}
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
					</a>
				</>
			);
		},
		header: () => (
			<span>
				<T s="ACTION" />
			</span>
		),
		footer: (props) => props.column.id,
	},
];
function DeviceCategory() {
	const { project_id = "*" } = useParams();
	const { categories = [] } = useSelector((s) => s);
	const dispatch = useDispatch();
	const [editCategory, setEditCategory] = useState();
	const [filter, setFilter] = useState({});
	const applyFilter = ({ target: { name, value } }) => {
		setFilter({ ...filter, [name]: value });
	};
	const categoriesFormatted = useMemo(() => {
		let cat = categories.map((m, index) => ({ ...m, index: index + 1 }));
		if (filter.search && filter.search.length > 0) {
			return cat.filter(
				(f) =>
					f.name.toLowerCase().indexOf(filter.search.toLowerCase()) > -1 ||
					(f.description &&
						f.description.toLowerCase().indexOf(filter.search.toLowerCase()) >
							-1),
			);
		}
		return cat;
	}, [categories, filter]);
	const onChangeInput = (event) => {
		const isInteger = (str) => /^(-)?\d+$/.test(str);

		const { name, value } = event.target;
		const _value = isInteger(value) ? parseInt(value) : value;
		if (name !== undefined && name.length > 1 && value !== undefined) {
			setEditCategory({
				...editCategory,
				[name]: _value,
			});
		}
	};
	const updateSwitchers = ({ target: { name, checked } }, categoryId) => {
		saveToServer({ _id: categoryId, [name]: checked }).catch(console.error);
	};
	const updatePermissions = (value, category) => {
		let permissions = category.permissions || 0;
		if (permissions + value < 1) {
			permissions = 1;
		} else {
			permissions += value;
		}
		saveToServer({ ...category, permissions }).catch(console.error);
	};
	const onDelete = async (_id) => {
		if (
			!(await confirmModal(
				await t("Do you really want to delete this category?"),
			))
		) {
			return;
		}
		try {
			await deleteDeviceCategoryAPI(project_id, _id);
			dispatch(deleteCategory(_id));
		} catch (e) {}
	};
	const saveToServer = async (updates) => {
		try {
			const { data, error } = updates._id
				? await updateDeviceCategoryAPI(project_id, updates._id, updates)
				: await addDeviceCategoryAPI(project_id, updates);
			if (!error) {
				dispatch(updateCategory(data));
				setEditCategory();
			} else {
				throw new Error(error);
			}
		} catch (e) {
			return e;
		}
	};

	const [searchPH, setSearchPH] = useState("");
	useEffect(() => {
		t("Search Filter").then(setSearchPH);
	}, []);

	return (
		<>
			<section className="sec-main sec-default">
				<div className="row align-items-center mb-4">
					<div className="col-6">
						<h3 className="fw-black">
							<T s="Categories" />
						</h3>
					</div>
					<div className="col-6 text-end d-flex align-items-center justify-content-end">
						<button
							className="cl-btn c-transp c-dark-3 s-sm has-plus"
							onClick={(e) => setEditCategory({})}
						>
							<T s="Add Category" />
						</button>
						<div className="search-block search-filter ms-3">
							<div className="inp-bl has-icn-s">
								<input
									type="text"
									name="search"
									placeholder={searchPH}
									onChange={applyFilter}
									className="form-control search-inp"
								/>
								<div className="icn icn-pos-s">
									<svg
										width="17"
										height="18"
										viewBox="0 0 17 18"
										fill="none"
										xmlns="http://www.w3.org/2000/svg"
									>
										<path
											d="M7.4375 13.25C10.3715 13.25 12.75 10.8715 12.75 7.9375C12.75 5.00349 10.3715 2.625 7.4375 2.625C4.50349 2.625 2.125 5.00349 2.125 7.9375C2.125 10.8715 4.50349 13.25 7.4375 13.25Z"
											stroke="currentColor"
											strokeWidth="1.5"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
										<path
											d="M14.8752 15.3749L11.3335 11.8333"
											stroke="currentColor"
											strokeWidth="1.5"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
								</div>
							</div>
						</div>
					</div>
				</div>
				<ReactTable
					columns={defaultColumns({
						updateSwitchers,
						updatePermissions,
						onEdit: setEditCategory,
						onDelete,
					})}
					data={categoriesFormatted || []}
				/>
				<div className="cl-card card-table"></div>
			</section>
			{editCategory && (
				<DeviceCategoryModal 
					category={editCategory}
					onClose={() => setEditCategory(undefined)}
				/>
			)}
		</>
	);
}

export default DeviceCategory;
