import Pagination from "./Pagination";
import TableHead from "./TableHead";
import TableBody from "./TableBody";

const TableCard = ({
	setFileNumber, // change N of files per page
	data, // data filtered by filter + pagination
	filteredData, // data filtered by filter only
	refreshData, // refetch data
	fileNumber, // N of files per page
	page, // current page we are on
	setPage, // change pagination page
	setOrderFunction, // set function to order rows
}) => {
	// return table html
	return (
		<div className="cl-card card-table w-100">
			<table className="table">
				<TableHead setOrderFunction={setOrderFunction} />
				<TableBody data={data} refreshData={refreshData} />
			</table>
			<Pagination
				filteredData={filteredData}
				setFileNumber={setFileNumber}
				fileNumber={fileNumber}
				page={page}
				setPage={setPage}
			/>
		</div>
	);
};

export default TableCard;
