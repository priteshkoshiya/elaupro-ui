import React from "react";
import TableCard from "./TableCard";
import { useState, useEffect } from "react";
import Title from "./Title";
import { toast } from "react-toastify";
import t from "../../../libs/translate/function";

// gets time in ms, returns fromatted date as string
function formatTimestamp(timestamp) {
  // Create a new Date object from the timestamp
  const date = new Date(timestamp);

  // Extract the components
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // Months are 0-based
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();

  // Pad single-digit months, days, hours, and minutes with a leading zero
  const paddedMonth = month < 10 ? "0" + month : month;
  const paddedDay = day < 10 ? "0" + day : day;
  const paddedHours = hours < 10 ? "0" + hours : hours;
  const paddedMinutes = minutes < 10 ? "0" + minutes : minutes;

  // Construct the formatted date string
  const formattedDate = `${year}/${paddedMonth}/${paddedDay} ${paddedHours}:${paddedMinutes}`;

  return formattedDate;
}

function Files() {
  // data passed to table (filterred by filter + pagination)
  const [data, setData] = useState([]);
  // fall unfiltered data
  const [fullData, setFullData] = useState([]);
  // N of files per page
  const [fileNumber, setFileNumber] = useState(5);
  // data filtered by filter only
  const [filteredData, setFilteredData] = useState([]);
  // current page we are on
  const [page, setPage] = useState(0);

  // fetch data form backend and fill variable
  const refreshData = async () => {
    let users = await fetch(`/api/v1/superAdmin/users`)
      .then((r) => {
        if (!r.ok) {
          toast.error("Could not fetch users data");
          return { users: [] };
        }
        return r.json();
      })
      .then((json) => json?.users);

    users = await Promise.all(
      users.map(async (u) => {
        const userType = await (async () => {
          switch (u.profile?.userType) {
            case "owner":
              return await t("Company Owner");
            case "member":
              return await t("Company Member");
            case "private":
              return await t("Private Person");
            default:
              return await t("Unknown");
          }
        })();

        const fullName = await (async () => {
          if (u.profile?.firstName && u.profile?.lastName) {
            return `${u.profile.firstName} ${u.profile.lastName}`;
          }
          if (u.profile?.firstName) {
            return String(u.profile?.firstName);
          }
          if (u.profile?.lastName) {
            return String(u.profile?.lastName);
          }
          return await t("<anonymous>");
        })();

        const [fileStorage, projectCount] = await Promise.all([
          fetch(`/api/V1/superAdmin/s3Storage/${u._id}`)
            .then((r) => r.json())
            .then((json) => json.size),
          fetch(`/api/V1/superAdmin/projects/count/${u._id}`)
            .then((r) => r.json())
            .then((json) => json.count),
        ]);

        // formatted date user has been created at
        const date = formatTimestamp(u.createdAt);

        return {
          id: u._id,
          fullName,
          email: u.login,
          projects: projectCount,
          files: fileStorage,
          active: u.active,
          role: userType,
          date,
        };
      }),
    );

    setFullData(users);
    setFilteredData(users);
    setData(users);
  };

  // fetch once the data
  useEffect(() => {
    refreshData();
  }, []);

  // order rows using this function
  const [orderFunction, setOrderFunction] = useState(() => (a, b) => {
    return Number(a.date < b.date) * 2 - 1;
  });

  return (
    <>
      <Title
        setFilteredData={setFilteredData}
        fileNumber={fileNumber}
        fullData={[...fullData].sort(orderFunction)}
        setData={setData}
        page={page}
      />
      <div className="my-5 w-100">
        <TableCard
          setFileNumber={setFileNumber}
          filteredData={filteredData}
          data={data}
          refreshData={refreshData}
          fileNumber={fileNumber}
          page={page}
          setPage={setPage}
          setOrderFunction={setOrderFunction}
        />
      </div>
    </>
  );
}

export default Files;
