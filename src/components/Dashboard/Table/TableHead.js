"use strict";

import { useState } from "react";

import T from "../../../libs/translate/Component";
import SortButton from "./SortButton";

const TableHead = ({ setOrderFunction }) => {
	const [isAscending, setIsAscending] = useState(false);

	return (
		<thead>
			<tr>
				<th scope="col" className="check-col">
					<input type="checkbox" className="form-check-input s-md" />
				</th>
				<th scope="col">
					<T s="Date" />
					<SortButton
						onClick={() => {
							setIsAscending(!isAscending);
							setOrderFunction(() => (a, b) => {
								let condition = a.date < b.date;
								if (!isAscending) {
									condition = !condition;
								}
								return condition * 2 - 1;
							});
						}}
					/>
				</th>
				<th scope="col">
					<T s="FULL NAME" />
					<SortButton
						onClick={() => {
							setIsAscending(!isAscending);
							setOrderFunction(() => (a, b) => {
								let condition = a.fullName < b.fullName;
								if (!isAscending) {
									condition = !condition;
								}
								return condition * 2 - 1;
							});
						}}
					/>
				</th>
				<th scope="col">
					<T s="EMAIL" />
					<SortButton
						onClick={() => {
							setIsAscending(!isAscending);
							setOrderFunction(() => (a, b) => {
								let condition = a.email < b.email;
								if (!isAscending) {
									condition = !condition;
								}
								return condition * 2 - 1;
							});
						}}
					/>
				</th>
				<th scope="col">
					<T s="PROJECTS" />
					<SortButton
						onClick={() => {
							setIsAscending(!isAscending);
							setOrderFunction(() => (a, b) => {
								let condition = a.projects < b.projects;
								if (!isAscending) {
									condition = !condition;
								}
								return condition * 2 - 1;
							});
						}}
					/>
				</th>
				<th scope="col">
					<T s="FILES" />
					<SortButton
						onClick={() => {
							setIsAscending(!isAscending);
							setOrderFunction(() => (a, b) => {
								let condition = a.files < b.files;
								if (!isAscending) {
									condition = !condition;
								}
								return condition * 2 - 1;
							});
						}}
					/>
				</th>
				<th scope="col">
					<T s="ACTIVE" />
				</th>
				<th scope="col">
					<T s="ROLE" />
					<SortButton
						onClick={() => {
							setIsAscending(!isAscending);
							setOrderFunction(() => (a, b) => {
								let condition = a.role < b.role;
								if (!isAscending) {
									condition = !condition;
								}
								return condition * 2 - 1;
							});
						}}
					/>
				</th>
				<th scope="col">
					<T s="Action" />
				</th>
			</tr>
		</thead>
	);
};

export default TableHead;
