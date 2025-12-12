"use strict";

/**
 * This component replaces an image by a div on error
 * This was made to simulate the "alt" effect, but guaranteeing
 * the text to be dark (and thus readable)
 */

import { useState } from "react";

const ImageAlt = ({ src, alt }) => {
	const [imageLoadFailed, setImageLoadFailed] = useState(true);

	const handleSuccess = () => {
		setImageLoadFailed(false);
	};

	const handleError = () => {
		setImageLoadFailed(true);
	};

	const image = (
		<img src={src} alt={alt} onLoad={handleSuccess} onError={handleError} />
	);

	// Render a div or any other fallback UI here
	if (imageLoadFailed) {
		return (
			<>
				<div className="member-without-picture" style={{ color: "#666" }}>
					{alt}
				</div>

				{/* Try to fetch image (and hide it) */}
				<div style={{ display: "none" }}>{image}</div>
			</>
		);
	}

	// image loaded - is not hidden anymore
	return image;
};

export default ImageAlt;
