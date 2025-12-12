import {  createPortal } from 'react-dom';
 const RenderInRoot = ({children}) => {
    return createPortal(
        children,
        document.getElementById('root')
    );
};
 export default RenderInRoot;
