export default function SortButton({ onClick }) {
	return (
		<span onClick={onClick} style={{ cursor: "pointer" }} className="sort-btn">
			<svg
				width="14"
				height="14"
				viewBox="0 0 14 14"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<path d="M10 6H4L7 2L10 6Z" fill="currentColor" />
				<path d="M4 8H10L7 12L4 8Z" fill="currentColor" />
			</svg>
		</span>
	);
}
