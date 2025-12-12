import React from 'react';
import EditButton from "../../../components/common/Buttons/EditButton";
import DeleteButton from "../../../components/common/Buttons/DeleteButton";
import { toast } from "react-toastify";

const TitleCell = ({ value, onClick }) => {
  return (
    <div 
      className="fw-bold"
      style={{ 
        color: '#212529',
        cursor: 'pointer',
        padding: '8px 0',        width: '100%'
      }}
      onClick={onClick}
    >
      {value || ""}
    </div>
  );
};

export const formatRefreshRate = (refresh) => {
  if (refresh === undefined || refresh === null) return "";
  
  if (typeof refresh === 'string') {
    return refresh;
  }
  
  const seconds = parseInt(refresh, 10);
  if (isNaN(seconds)) return "";
  
  if (seconds < 60) {
    return `${seconds} seconds`;
  } else if (seconds < 3600) {
    return `${Math.floor(seconds / 60)} minutes`;
  } else {
    return `${Math.floor(seconds / 3600)} hours`;
  }
};

export const processDashboards = (dashboardsData) => {
  if (!dashboardsData || !Array.isArray(dashboardsData)) {
    console.warn("Invalid dashboards data - using empty array instead");
    return [];
  }
  
  return dashboardsData.map(dashboard => {
    if (!dashboard || typeof dashboard !== 'object') {
      console.warn("Invalid dashboard object:", dashboard);
      return null;
    }
    
    const _id = dashboard._id ? dashboard._id.toString() : `temp-${Date.now()}`;
    
    let refresh = dashboard.refresh;
    if (typeof refresh === 'string') {
      const match = refresh.match(/^(\d+)/);
      if (match && match[1]) {
        refresh = parseInt(match[1], 10);
      } else {
        refresh = 30;
      }
    } else if (typeof refresh !== 'number') {
      refresh = 30;
    }
    
    return {
      _id,
      title: dashboard.title,
      description: dashboard.description,
      roomId: dashboard.roomId,
      category: dashboard.category,
      from: dashboard.from,
      to: dashboard.to,
      refresh
    };
  }).filter(dashboard => dashboard !== null);
};

export const createCellUpdateHandler = (dashboards, setDashboards) => {
  return async (id, columnName, value) => {
    try {
      if (!['title', 'description'].includes(columnName)) {
        return false;
      }

      const dashboardToUpdate = dashboards.find(d => d._id.toString() === id.toString());
      if (!dashboardToUpdate) {
        toast.error("Dashboard not found");
        return false;
      }

      setDashboards(prevDashboards => 
        prevDashboards.map(dashboard => 
          dashboard._id.toString() === id.toString() 
            ? { ...dashboard, [columnName]: value } 
            : dashboard
        )
      );
      
      toast.success("Dashboard updated successfully");
      return true;
    } catch (err) {
      console.error("Error updating dashboard:", err);
      toast.error("Failed to update dashboard");
      return false;
    }
  };
};

export const getDashboardColumns = ({ 
  onDeleteDashboard, 
  editDashboard, 
  handleRowClick 
}) => {
  const ActionCell = ({ row }) => {
    return (
      <div className="d-flex justify-content-start gap-2">
        <EditButton 
          onClick={(e) => {
            e.stopPropagation();
            editDashboard(row._id);
          }} 
          title="Edit Dashboard"
        />
        <DeleteButton
          onClick={(e) => {
            e.stopPropagation();
            onDeleteDashboard(row._id);
          }}
          title="Delete"
        />
      </div>
    );
  };
  
  return [
    {
      accessorKey: "title",
      header: "Title",
      size: "25%",
      cell: (info) => (
        <TitleCell 
          value={info.getValue()} 
          onClick={() => handleRowClick(info.row.original._id)}
        />
      )
    },
    {
      accessorKey: "description",
      header: "Description",
      size: "30%",
      cell: (info) => <div>{info.getValue()}</div>
    },
    {
      accessorKey: "from",
      header: "From",
      size: "10%",
      cell: (info) => <div>{info.getValue() || "now-6h"}</div>
    },
    {
      accessorKey: "to",
      header: "To",
      size: "10%",
      cell: (info) => <div>{info.getValue() || "now"}</div>
    },
    {
      accessorKey: "refresh",
      header: "Refresh Rate",
      size: "10%",
      cell: (info) => <div>{formatRefreshRate(info.getValue())}</div>
    },
    {
      accessorKey: "actions",
      header: "Actions",
      size: "15%", 
      cell: (info) => <ActionCell row={info.row.original} />
    }
  ];
};

export default getDashboardColumns;