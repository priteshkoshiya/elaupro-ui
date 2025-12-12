import React, { useEffect } from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import Buildings from "../components/Buldings";
import { useDispatch, useSelector } from "react-redux";
import { loadBuildings } from "../reducers/buildings";
import { getAllBuildingsAPI } from "../api";

function BuildingsPage() {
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
        <meta name="title" content={`${APP_TITLE} Buildings`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} Buildings`}</title>
      </Helmet>
      <Buildings />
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

export default BuildingsPage;
