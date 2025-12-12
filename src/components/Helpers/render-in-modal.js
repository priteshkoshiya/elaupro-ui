import React, {useEffect, useState} from 'react';
import {createPortal} from "react-dom";

function RenderInModal({children}) {
    const [containerToLoad, setContainerToLoad] = useState(null);
    const id = document.getElementById('modal_container');
    useEffect(() => {
        setContainerToLoad(document.getElementById('modal_container'));
    }, []);
    return containerToLoad && createPortal(children, containerToLoad);
}

export default RenderInModal;