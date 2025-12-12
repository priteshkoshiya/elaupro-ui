function ArrowDown({ index, reorder }) {
	return (
		<div
			onClick={() => reorder(index + 1)}
			className="btn-icn size-30 bord-circle ms-2"
			role="button"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				fill="none"
				viewBox="0 0 24 24"
				strokeWidth={1.5}
				stroke="currentColor"
				className="w-6 h-6"
				height="15"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3"
				/>
			</svg>
		</div>
	);
}

function ArrowUp({ index, reorder }) {
	return (
		<div
			onClick={() => reorder(index - 1)}
			className="btn-icn size-30 bord-circle ms-2"
			role="button"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				fill="none"
				viewBox="0 0 24 24"
				strokeWidth={1.5}
				stroke="currentColor"
				className="w-6 h-6"
				height="15"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18"
				/>
			</svg>
		</div>
	);
}

export default function OrderArrows({
	isMovable,
	isFirst,
	isLast,
	index,
	reorder,
}) {
	const shouldShowDown = !isLast;
	const shouldShowUp = !isFirst;

	if (!isMovable) {
		return <></>;
	}

	return (
		<>
			{shouldShowUp && <ArrowUp index={index} reorder={reorder} />}
			{shouldShowDown && <ArrowDown index={index} reorder={reorder} />}
		</>
	);
}
