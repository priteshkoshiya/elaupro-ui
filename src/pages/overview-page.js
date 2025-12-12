import React from 'react';
import Helmet from "react-helmet";
import Overview from "../components/Overview";

import {APP_DESCRIPTION, APP_TITLE} from "../app-config";
import {Slide, ToastContainer} from "react-toastify";

function OverviewPage(props) {
    return (
        <>
            <Helmet>
                <meta name="title" content={`${APP_TITLE} Overview`}/>
                <meta name="description" content={APP_DESCRIPTION}/>
                <title>{`${APP_TITLE} Overview`}</title>
            </Helmet>
            <Overview/>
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

export default OverviewPage;