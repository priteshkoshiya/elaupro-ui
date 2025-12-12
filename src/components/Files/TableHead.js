"use strict";

import T from "../../libs/translate/Component";

const TableHead = () => (
	<thead>
		<tr>
			<th scope="col" className="check-col">
				<input type="checkbox" className="form-check-input s-md" />
			</th>
			<th scope="col">
				<T s="File Name" />
			</th>
			<th scope="col">
				<T s="Created By" />
			</th>
			<th scope="col">
				<T s="Folder" />
			</th>
			<th scope="col">
				<T s="Created" />
			</th>
			<th scope="col">
				<T s="Action" />
			</th>
		</tr>
	</thead>
);

export default TableHead;
