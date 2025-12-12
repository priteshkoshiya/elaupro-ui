import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import T from "../../libs/translate/Component";
import confirmModal from "../Modals/Confirm";
import t from "../../libs/translate/function";

function Servers() {
  const navigate = useNavigate();
  const [canSee, setCanSee] = useState(false);
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5); // Fixed at 5 per requirements
  const [totalServers, setTotalServers] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // "", "online", or "offline"

  // Lazy loading state for server details
  const [serverDetails, setServerDetails] = useState(new Map()); // Map<serverId, detailsObject>
  const [loadingDetails, setLoadingDetails] = useState(new Set()); // Set of server IDs being loaded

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
  }, [navigate]);

  // Debounce search input - wait 300ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to page 1 when search changes
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch servers when pagination or filters change
  useEffect(() => {
    if (canSee) {
      fetchServers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canSee, currentPage, debouncedSearch, statusFilter]);

  // Lazy load details for displayed servers
  useEffect(() => {
    if (servers.length > 0) {
      // Fetch details for all servers on current page (only online servers have details)
      servers.forEach(server => {
        if (server.status === 'online' && server.hasConfiguration) {
          fetchServerDetails(server.id);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servers]);

  const fetchServers = async () => {
    try {
      setLoading(true);

      // Build query parameters
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
      });

      // Add optional search parameter
      if (debouncedSearch.trim()) {
        params.append('search', debouncedSearch.trim());
      }

      // Add optional status filter
      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/v1/superAdmin/frp/servers?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // Check for success flag
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch servers');
      }

      // Backend already processes the data - no need for processServerData()
      setServers(result.data || []);

      // Update pagination state
      if (result.pagination) {
        setTotalServers(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
        setHasNext(result.pagination.hasNext);
        setHasPrev(result.pagination.hasPrev);
      }

    } catch (error) {
      console.error('Error fetching servers:', error);
      toast.error('Failed to fetch servers: ' + error.message);
      setServers([]);
      // Reset pagination on error
      setTotalServers(0);
      setTotalPages(0);
      setHasNext(false);
      setHasPrev(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchServerDetails = async (serverId) => {
    // Don't fetch if already loading or already loaded
    if (loadingDetails.has(serverId) || serverDetails.has(serverId)) {
      return;
    }

    try {
      setLoadingDetails(prev => new Set(prev).add(serverId));

      const response = await fetch(`/api/v1/superAdmin/frp/servers/${serverId}/details`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.details) {
        setServerDetails(prev => new Map(prev).set(serverId, result.details));
      } else {
        // Server offline or no details available
        setServerDetails(prev => new Map(prev).set(serverId, null));
      }

    } catch (error) {
      console.error(`Error fetching details for server ${serverId}:`, error);
      // Set null to prevent retry loop
      setServerDetails(prev => new Map(prev).set(serverId, null));
    } finally {
      setLoadingDetails(prev => {
        const newSet = new Set(prev);
        newSet.delete(serverId);
        return newSet;
      });
    }
  };

  const onImportLinkClicked = (e) => {
    e.preventDefault();
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast('Please select a CSV file.');
      event.target.value = null;
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/v1/superAdmin/import", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        toast("Servers imported successfully!");
        // Refresh servers list after import
        window.location.reload();
      } else {
        toast("Server import failed: " + response.status);
      }
    } catch (error) {
      toast("Error during server import: " + error.message);
    }

    // Clear the file input
    event.target.value = null;
  };

  const handleServerUpdate = async (serverSerial) => {
    try {
      const confirmMsg = await t("Are you sure you want to update server") + ` ${serverSerial}?`;
      if (!(await confirmModal(confirmMsg))) {
        return;
      }

      // Show loading state
      toast.info(`Initiating update for server ${serverSerial}...`);

      const response = await fetch(`/api/v1/superAdmin/frp/servers/${serverSerial}/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Update failed');
      }

      // Handle different status responses
      switch (data.status) {
        case 'updating':
          toast.success(`Server ${serverSerial} is updating...`);
          break;
        case 'updated':
          toast.success(`Server ${serverSerial} has been updated successfully!`);
          break;
        case 'up_to_date':
          toast.info(`Server ${serverSerial} is already up to date.`);
          break;
        case 'no_internet':
          toast.error(`Server ${serverSerial} has no internet connection.`);
          break;
        case 'update_error':
          toast.error(`Update failed for server ${serverSerial}.`);
          break;
        default:
          toast.error(`Unknown response status for server ${serverSerial}: ${data.status}`);
      }

      // Refresh the server list to show any status changes
      await fetchServers();

    } catch (error) {
      console.error('Server update error:', error);
      toast.error(`Error updating server ${serverSerial}: ${error.message}`);
    }
  };

  if (!canSee) {
    return null;
  }

  return (
    <section className="sec-main">
      <div className="row align-items-center mb-4">
        <div className="col-8">
          <h2>
            <T s="Servers Management" />
          </h2>
        </div>
        <div className="col-4 text-end">
          <input
            type="file"
            style={{ display: "none" }}
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv"
          />
          <button
            onClick={() => {
              setCurrentPage(1);
              setSearchQuery("");
              setStatusFilter("");
              fetchServers();
            }}
            className="cl-btn c-transp c-dark-3 s-sm has-expr me-2"
            disabled={loading}
          >
            <T s="Refresh" />
          </button>
          <button
            onClick={onImportLinkClicked}
            className="cl-btn c-transp c-dark-3 s-sm has-expr"
          >
            <T s="Import Servers" />
          </button>
        </div>
      </div>

      <div className="sec-content">
        {/* Search and Filter Controls */}
        <div className="row align-items-center mb-3">
          <div className="col-md-5">
            <div className="input-group">
              <span className="input-group-text">
                🔍
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by Server SN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={loading}
              />
              {searchQuery && (
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setSearchQuery("")}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              disabled={loading}
            >
              <option value="">
                <T s="All Status" />
              </option>
              <option value="online">
                <T s="Online" />
              </option>
              <option value="offline">
                <T s="Offline" />
              </option>
            </select>
          </div>
          <div className="col-md-4 text-end">
            <small className="text-muted">
              <T s="Showing" /> {servers.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} - {Math.min(currentPage * pageSize, totalServers)} <T s="of" /> {totalServers} <T s="servers" />
            </small>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <div className="mt-2">
              <T s="Loading servers..." />
            </div>
          </div>
        ) : servers.length === 0 ? (
          <div className="text-center py-4">
            <div className="text-muted">
              {searchQuery || statusFilter ? (
                <>
                  <div style={{ fontSize: '2rem' }}>🔍</div>
                  <div className="mt-2">
                    <T s="No servers match your search criteria" />
                  </div>
                  <button
                    className="btn btn-sm btn-outline-secondary mt-2"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("");
                      setCurrentPage(1);
                    }}
                  >
                    <T s="Clear filters" />
                  </button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '2rem' }}>🖥️</div>
                  <div className="mt-2">
                    <T s="No servers found" />
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th><T s="Server Name" /></th>
                  <th><T s="Owner" /></th>
                  <th><T s="Project" /></th>
                  <th><T s="Status" /></th>
                  <th><T s="Services" /></th>
                  <th><T s="IP Address" /></th>
                  <th><T s="Server Version" /></th>
                  <th><T s="Update" /></th>
                  <th><T s="SSH Port" /></th>
                  <th><T s="FRP Version" /></th>
                  <th><T s="Last Start" /></th>
                </tr>
              </thead>
              <tbody>
                {servers.map((server) => {
                  const details = serverDetails.get(server.id);
                  const isLoadingDetails = loadingDetails.has(server.id);

                  return (
                    <tr key={server.id}>
                      <td>
                        <code className="text-primary">{server.name}</code>
                      </td>
                      <td>
                        {server.ownerId ? (
                          <Link to={`/account?show=${server.ownerId}`} className="text-decoration-none">
                            {server.owner}
                          </Link>
                        ) : (
                          <span className="text-muted">{server.owner}</span>
                        )}
                      </td>
                      <td>{server.projectName}</td>
                      <td>
                        <span
                          className={`badge ${
                            server.status === "online" ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {server.status}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {server.services.map((service, index) => (
                            <span key={index} className="badge bg-secondary text-uppercase">
                              {service}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        {isLoadingDetails ? (
                          <span className="spinner-border spinner-border-sm text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </span>
                        ) : details ? (
                          details.ipAddress || 'N/A'
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td>
                        {isLoadingDetails ? (
                          <span className="spinner-border spinner-border-sm text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </span>
                        ) : details ? (
                          details.serverVersion || 'N/A'
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td>
                        {server.status === 'online' ? (
                          <button
                            className="cl-btn s-sm"
                            onClick={() => handleServerUpdate(server.name)}
                            title="Update server"
                          >
                            <T s="Update" />
                          </button>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>{server.sshRemotePort}</td>
                      <td>{server.clientVersion}</td>
                      <td>
                        <small>{server.lastStartTime}</small>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {!loading && servers.length > 0 && totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-4">
                <div>
                  <small className="text-muted">
                    <T s="Page" /> {currentPage} <T s="of" /> {totalPages}
                  </small>
                </div>

                <nav aria-label="Server pagination">
                  <ul className="pagination mb-0">
                    {/* First Page Button */}
                    <li className={`page-item ${!hasPrev ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(1)}
                        disabled={!hasPrev || loading}
                        aria-label="First page"
                      >
                        ««
                      </button>
                    </li>

                    {/* Previous Page Button */}
                    <li className={`page-item ${!hasPrev ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={!hasPrev || loading}
                        aria-label="Previous page"
                      >
                        « <T s="Previous" />
                      </button>
                    </li>

                    {/* Page Numbers */}
                    {(() => {
                      const pageNumbers = [];
                      const showPages = 5; // Show 5 page numbers at a time
                      let startPage = Math.max(1, currentPage - Math.floor(showPages / 2));
                      let endPage = Math.min(totalPages, startPage + showPages - 1);

                      // Adjust start if we're near the end
                      if (endPage - startPage < showPages - 1) {
                        startPage = Math.max(1, endPage - showPages + 1);
                      }

                      // Show first page + ellipsis if needed
                      if (startPage > 1) {
                        pageNumbers.push(
                          <li key="page-1" className="page-item">
                            <button
                              className="page-link"
                              onClick={() => setCurrentPage(1)}
                              disabled={loading}
                            >
                              1
                            </button>
                          </li>
                        );
                        if (startPage > 2) {
                          pageNumbers.push(
                            <li key="ellipsis-start" className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          );
                        }
                      }

                      // Show page numbers
                      for (let i = startPage; i <= endPage; i++) {
                        pageNumbers.push(
                          <li key={`page-${i}`} className={`page-item ${i === currentPage ? 'active' : ''}`}>
                            <button
                              className="page-link"
                              onClick={() => setCurrentPage(i)}
                              disabled={loading}
                            >
                              {i}
                            </button>
                          </li>
                        );
                      }

                      // Show ellipsis + last page if needed
                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pageNumbers.push(
                            <li key="ellipsis-end" className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          );
                        }
                        pageNumbers.push(
                          <li key={`page-${totalPages}`} className="page-item">
                            <button
                              className="page-link"
                              onClick={() => setCurrentPage(totalPages)}
                              disabled={loading}
                            >
                              {totalPages}
                            </button>
                          </li>
                        );
                      }

                      return pageNumbers;
                    })()}

                    {/* Next Page Button */}
                    <li className={`page-item ${!hasNext ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={!hasNext || loading}
                        aria-label="Next page"
                      >
                        <T s="Next" /> »
                      </button>
                    </li>

                    {/* Last Page Button */}
                    <li className={`page-item ${!hasNext ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={!hasNext || loading}
                        aria-label="Last page"
                      >
                        »»
                      </button>
                    </li>
                  </ul>
                </nav>

                <div>
                  {/* Jump to page input */}
                  <div className="input-group input-group-sm" style={{ width: '150px' }}>
                    <span className="input-group-text">
                      <T s="Go to" />
                    </span>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      max={totalPages}
                      placeholder="Page"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          const page = parseInt(e.target.value);
                          if (page >= 1 && page <= totalPages) {
                            setCurrentPage(page);
                            e.target.value = '';
                          }
                        }
                      }}
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default Servers;