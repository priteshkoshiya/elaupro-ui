import React, { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";
import FolderBar from "./FolderBar";
import Table from "./Table";

function Dashboard() {
  const navigate = useNavigate();

  // only see after checking for superadmin
  const [canSee, setCanSee] = useState(false);

  useEffect(() => {
    (async () => {
      const f = await fetch("/api/v1/superAdmin/test");

      if (f.status === 403) {
        // not superAdmin - go back
        navigate("/projects");
      } else {
        // superadmin - can see page
        setCanSee(true);
      }
    })();
  }, []);

  return (
    <>
      {canSee && (
        <section className="sec-main sec-dashboard">
          <Table />
          <FolderBar />
        </section>
      )}
    </>
  );
}

export default Dashboard;
