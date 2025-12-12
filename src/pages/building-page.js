import React, { useEffect } from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import { useParams } from "react-router";
import Building from "../components/Buldings/building";
import { useDispatch, useSelector } from "react-redux";
import { getAllBuildingsAPI } from "../api";
import { loadBuildings } from "../reducers/buildings";

function BuildingPage() {
  const { building_id = "*", project_id = "*" } = useParams();
  const dispatch = useDispatch();
  const { active_project = {} } = useSelector((select) => select);

  useEffect(() => {
    if (active_project._id) {
      getAllBuildingsAPI(active_project._id)
        .then(({ error, data }) => {
          if (error) {
            return console.error(error);
          }
          dispatch(loadBuildings(data));
        })
        .catch(console.error);
    }
  }, [active_project]);

  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} Building`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} Building`}</title>
      </Helmet>
      <Building building_id={building_id} project_id={project_id} />
      <ToastContainer
        position="bottom-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable={false}
        pauseOnHover={false}
        transition={Slide}
      />
    </>
  );
}

export default BuildingPage;
