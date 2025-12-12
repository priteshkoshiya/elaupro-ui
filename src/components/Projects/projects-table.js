import React, { useState, useEffect } from "react";
import ReactTable, { selectColumn } from "../ReactTable";
import { Link } from "react-router-dom";
import { getMembersWithAva } from "./index";
import ImageAlt from "../Helpers/ImageAlt";
import ProjectDropdown from "./ProjectDropdown";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const defaultColumns = async (props) => [
  {
    accessorFn: (row) => ({ name: row.name, id: row._id }),
    id: "name",
    cell: (info) => (
      <Link
        to={`/projects/${info.getValue().id}`}
        className="fw-bold txt-color-dark-2"
      >
        {info.getValue().name}
      </Link>
    ),
    header: () => (
      <span>
        <T s="PROJECT NAME" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "description",
    cell: (info) => info.getValue(),
    header: () => (
      <span>
        <T s="DESCRIPTION" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "createdAt",
    cell: (info) => {
      const ts = info.getValue();
      if (!ts) {
        return "";
      }
      return new Date(ts).toLocaleDateString();
    },
    header: () => (
      <span>
        <T s="CREATED" />
      </span>
    ),
    footer: (props) => props.column.id,
    meta: {
      className: "mobile-hidden",
    },
  },
  {
    accessorKey: "members",
    header: () => (
      <span>
        <T s="MEMBERS" />
      </span>
    ),
    footer: (props) => props.column.id,
    cell: (info) => {
      const value = info.getValue();
      const { members, membersPlus } = getMembersWithAva(value);
      return (
        <div className="members-list">
          {members.map(({ ava, FL }, index) => (
            <ImageAlt key={index} src={ava} alt={FL} />
          ))}
          {membersPlus > 0 && (
            <div className="more-members">+{membersPlus}</div>
          )}
        </div>
      );
    },
    meta: {
      className: "mobile-hidden",
    },
  },

  {
    accessorKey: "status",
    cell: (info) => {
      const status = info.getValue();
      if (status !== "Completed") {
        return <div className="cl-status st-2 c-warning">{status}</div>;
      }
      return <div className="cl-status st-2 c-success">{status}</div>;
    },
    header: () => (
      <span>
        <T s="STATUS" />
      </span>
    ),
    footer: (props) => props.column.id,
    meta: {
      className: "mobile-hidden",
    },
  },

  {
    id: "action",
    accessorFn: (row) => row,
    cell: (info) => {
      const project = info.getValue();
      return (
        <>
          <div className="col-auto">
            <ProjectDropdown
              project={project}
              copy={props.copy}
              deleteProject={props.deleteProject}
            />
          </div>
        </>
      );
    },
    header: () => (
      <span>
        <T s="ACTION" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
];

const createSharedColumns = async (props) => [
  {
    accessorFn: (row) => ({ name: row.name, id: row._id }),
    id: "name",
    cell: (info) => (
      <Link
        to={`/projects/${info.getValue().id}`}
        className="fw-bold txt-color-dark-2"
      >
        {info.getValue().name}
      </Link>
    ),
    header: () => (
      <span>
        <T s="PROJECT NAME" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "members",
    cell: (info) => {
      const members = info.getValue() || [];
      const owner = members.find(member => member.isOwner);
      return owner ? (
        <span title={`Owner initials: ${owner.FL}`}>
          {owner.FL}
        </span>
      ) : "";
    },
    header: () => (
      <span>
        <T s="SHARED BY" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "createdAt",
    cell: (info) => {
      const ts = info.getValue();
      if (!ts) {
        return "";
      }
      return new Date(ts).toLocaleDateString();
    },
    header: () => (
      <span>
        <T s="CREATED" />
      </span>
    ),
    footer: (props) => props.column.id,
    meta: {
      className: "mobile-hidden",
    },
  },
  {
    accessorKey: "members",
    header: () => (
      <span>
        <T s="MEMBERS" />
      </span>
    ),
    footer: (props) => props.column.id,
    cell: (info) => {
      const value = info.getValue();
      const { members, membersPlus } = getMembersWithAva(value);
      return (
        <div className="members-list">
          {members.map(({ ava, FL }, index) => (
            <ImageAlt key={index} src={ava} alt={FL} />
          ))}
          {membersPlus > 0 && (
            <div className="more-members">+{membersPlus}</div>
          )}
        </div>
      );
    },
    meta: {
      className: "mobile-hidden",
    },
  },

  {
    accessorKey: "status",
    cell: (info) => {
      const status = info.getValue();
      if (status !== "Completed") {
        return <div className="cl-status st-2 c-warning">{status}</div>;
      }
      return <div className="cl-status st-2 c-success">{status}</div>;
    },
    header: () => (
      <span>
        <T s="STATUS" />
      </span>
    ),
    footer: (props) => props.column.id,
    meta: {
      className: "mobile-hidden",
    },
  },

  {
    id: "action",
    accessorFn: (row) => row,
    cell: (info) => {
      const project = info.getValue();
      return (
        <>
          <div className="col-auto">
            <ProjectDropdown
              project={project}
              copy={props.copy}
              deleteProject={props.deleteProject}
            />
          </div>
        </>
      );
    },
    header: () => (
      <span>
        <T s="ACTION" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
];

function ProjectsTable({ projects, deleteProject, copy }) {
  const [columns, setColumns] = useState([]);
  const [sharedColumns, setSharedColumns] = useState([]);

  useEffect(() => {
    defaultColumns({ deleteProject, copy }).then(setColumns);
    createSharedColumns({ deleteProject, copy }).then(setSharedColumns);
  }, []);

  return (
    <>
      <ReactTable
        columns={columns}
        data={projects.filter((f) => !f.isShared)}
      />
      <h3 className="fw-black mb-4 mt-4">
        <T s="Projects Shared With Me" />
      </h3>
      <ReactTable
        columns={sharedColumns}
        data={projects.filter((f) => !!f.isShared)}
      />
    </>
  );
}

export default ProjectsTable;
