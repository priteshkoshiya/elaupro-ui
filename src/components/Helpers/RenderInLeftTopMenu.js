import { createPortal } from "react-dom";

const RenderInLeftTopMenu = ({ children }) => {
  const id = document.getElementById("left_top_menu");
  if (!id) {
    return <div></div>;
  }
  return createPortal(children, id);
};

export default RenderInLeftTopMenu;
