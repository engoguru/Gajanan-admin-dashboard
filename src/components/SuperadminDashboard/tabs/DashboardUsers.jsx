// ... All your imports ...
import React, { useState, useEffect } from "react";
import axios from "axios";

// ------------ CONFIG ------------ //
const API_BASE = "https://api.gajananskilltech.com/api/auth";
const USERS_API = `${API_BASE}/all`;
const REGISTER_API = `${API_BASE}/register`;
const VERIFY_API = `${API_BASE}/verify-otp`;
const ACTIVATE_API = id => `${API_BASE}/activate/${id}`;
const DEACTIVATE_API = id => `${API_BASE}/deactivate/${id}`;
const DELETE_API = id => `${API_BASE}/delete-account/${id}`;
const ACCESS_API = "https://api.gajananskilltech.com/api/access/assign-registeras";

const roleOptions = [
  { label: "Superadmin", value: "superadmin" },
  { label: "Admin", value: "admin" },
  { label: "Subadmin", value: "subadmin" },
];

const getAuthToken = () => localStorage.getItem('token');
const CURRENT_USER_ROLE = "superadmin"; // TODO: Use real value from auth

// ---- Pagination Config ---- //
const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const DashboardUsers = () => {
  // Users state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // ----------- SEARCH STATE ----------- //
  const [search, setSearch] = useState("");
  // ------------------------------------ //

  // Add User Modal state
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    registerAs: "admin",
    acceptTerms: false,
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Show/hide password
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP Modal state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpMsg, setOtpMsg] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  // Toast
  const [toast, setToast] = useState({ msg: "", type: "" });

  // Delete confirmation tooltip
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Assign Access Modal State
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [accessAssignUser, setAccessAssignUser] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [accessSubmitting, setAccessSubmitting] = useState(false);

  // Fetch all users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch users
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await axios.get(USERS_API);
      setUsers(res.data?.users || res.data || []);
    } catch (err) {
      setUsers([]);
    }
    setLoadingUsers(false);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add User submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.fullName || !form.email || !form.phone || !form.password || !form.confirmPassword) {
      setFormError("All fields are required.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    if (!form.acceptTerms) {
      setFormError("You must accept the terms.");
      return;
    }
    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = form;
      const res = await axios.post(REGISTER_API, payload);
      if (res.data && res.data.success) {
        setShowModal(false);
        setOtpEmail(form.email);
        setShowOtpModal(true);
        fetchUsers();
      } else {
        setFormError(res.data.message || "Registration failed. Try again.");
      }
    } catch (err) {
      setFormError(err.response?.data?.message || "Error occurred. Try again.");
    }
    setSubmitting(false);
  };

  // OTP Verification
  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setVerifyingOtp(true);
    setOtpMsg("");
    try {
      const res = await axios.post(VERIFY_API, { email: otpEmail, otp });
      if (res.data && res.data.success) {
        setOtpMsg("✅ OTP verified! Registration complete.");
        setTimeout(() => setShowOtpModal(false), 1400);
        fetchUsers();
      } else {
        setOtpMsg(res.data.message || "OTP verification failed.");
      }
    } catch (err) {
      setOtpMsg(err.response?.data?.message || "Error. Try again.");
    }
    setVerifyingOtp(false);
  };

  // Activate/deactivate account
  const handleActivateDeactivate = async (userId, isActive) => {
    try {
      const token = getAuthToken();
      if (!token) {
        showTempToast("You are not authenticated.", "error");
        return;
      }
      if (isActive) {
        await axios.put(DEACTIVATE_API(userId), {}, {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        showTempToast("User deactivated.", "success");
      } else {
        await axios.put(ACTIVATE_API(userId), {}, {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        showTempToast("User activated.", "success");
      }
      fetchUsers();
    } catch (err) {
      showTempToast(
        err.response?.data?.message || "Action failed.",
        "error"
      );
    }
  };

  // DELETE USER with tooltip confirmation
  const handleDeleteUser = async (userId) => {
    try {
      const token = getAuthToken();
      if (!token) {
        showTempToast("You are not authenticated.", "error");
        return;
      }
      await axios.delete(DELETE_API(userId), {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      showTempToast("User deleted.", "success");
      fetchUsers();
      setDeleteConfirmId(null);
    } catch (err) {
      showTempToast(
        err.response?.data?.message || "Delete action failed.",
        "error"
      );
    }
  };

  // Reset form on modal close
  useEffect(() => {
    if (!showModal) {
      setForm({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        registerAs: "admin",
        acceptTerms: false,
      });
      setFormError("");
      setSubmitting(false);
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [showModal]);
  useEffect(() => {
    if (!showOtpModal) {
      setOtp("");
      setOtpMsg("");
      setVerifyingOtp(false);
    }
  }, [showOtpModal]);

  // Toast handler
  function showTempToast(msg, type = "info") {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 2200);
  }

  // For clicking outside to close tooltip
  useEffect(() => {
    if (deleteConfirmId === null) return;
    const onClick = (e) => {
      if (!e.target.closest(".delete-tooltip-pop")) {
        setDeleteConfirmId(null);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [deleteConfirmId]);

  // ----------- FILTER USERS BASED ON SEARCH ----------- //
  const filteredUsers = users.filter(user => {
    if (!search.trim()) return true;
    const searchStr = search.trim().toLowerCase();
    return (
      (user.fullName && user.fullName.toLowerCase().includes(searchStr)) ||
      (user.email && user.email.toLowerCase().includes(searchStr)) ||
      (user.phone && user.phone.toLowerCase().includes(searchStr))
    );
  });

  // ------ Pagination Logic ------ //
  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / pageSize);

  // When user or page size changes, reset to page 1
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredUsers.length, pageSize]);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Pagination Handlers
  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // ------- UI ------- //
  return (
    <div className="max-full mx-auto p-3 md:p-8">
      {/* Toast */}
      {toast.msg && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded shadow-lg text-white font-semibold
          ${toast.type === "success" ? "bg-green-600" : toast.type === "error" ? "bg-red-600" : "bg-gray-700"}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold">Dashboard Users</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow font-semibold transition w-full md:w-auto"
        >
          + Add User
        </button>
      </div>

      {/* -------------- SEARCH FILTER --------------- */}
      <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="w-full md:w-1/3">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email or phone"
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400"
          />
        </div>
        <div className="text-gray-500 text-sm mt-1 md:mt-0">
          Showing {paginatedUsers.length} of {filteredUsers.length} users
        </div>
      </div>
      {/* -------------------------------------------- */}

      {/* Table */}
      <div className="rounded-xl overflow-x-auto border border-gray-200 bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-700 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-2 text-left whitespace-nowrap">S. No.</th>
              <th className="py-3 px-2 text-left whitespace-nowrap">Full Name</th>
              <th className="py-3 px-2 text-left">Email</th>
              <th className="py-3 px-2 text-left">Phone</th>
              <th className="py-3 px-2 text-left">Role</th>
              <th className="py-3 px-2 text-left">Active</th>
              <th className="py-3 px-2 text-left">Verified</th>
              <th className="py-3 px-2 text-left">Created</th>
              {(CURRENT_USER_ROLE === "admin" || CURRENT_USER_ROLE === "superadmin") && (
                <th className="py-3 px-2 text-center">Actions</th>
              )}
            </tr> 
          </thead>
          <tbody className="divide-y">
            {loadingUsers ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-gray-400">
                  Loading users...
                </td>
              </tr>
            ) : paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-gray-400">
                  No users found.
                </td>
              </tr>
            ) : (
              paginatedUsers.map((user, idx) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  {/* Serial Number */}
                  <td className="px-2 py-2 font-medium text-gray-500">
                    {(currentPage - 1) * pageSize + idx + 1}
                  </td>
                  <td className="px-2 py-2">{user.fullName}</td>
                  <td className="px-2 py-2"><a href={`mailto:${user?.email}`} className="text-blue-500">{user.email}</a></td>
                  <td className="px-2 py-2">{user.phone}</td>
                  <td className="px-2 py-2 capitalize">
                    {user.registerAs}
                    {["admin", "subadmin"].includes(user.registerAs) && user.accessibleRegisterAs?.length > 0 && (
                      <span className="block text-xs text-gray-500 font-normal mt-1">
                        Access: {user.accessibleRegisterAs.join(", ")}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    <span
                      className={`inline-block w-3 h-3 rounded-full mr-1 align-middle ${
                        user.isActive ? "bg-green-500" : "bg-red-400"
                      }`}
                    ></span>
                    {user.isActive ? "Active" : "Inactive"}
                  </td>
                  <td className="px-2 py-2">
                    {user.isVerified ? (
                      <span className="text-green-600 font-medium">Yes</span>
                    ) : (
                      <span className="text-gray-400">No</span>
                    )}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleString()
                      : ""}
                  </td>
                  {(CURRENT_USER_ROLE === "admin" || CURRENT_USER_ROLE === "superadmin") && (
                    <td className="px-2 py-2 text-center flex flex-col gap-1 items-center md:flex-row md:justify-center relative">
                      {user.isActive ? (
                        <button
                          onClick={() => handleActivateDeactivate(user._id, true)}
                          className="bg-red-50 hover:bg-red-200 text-red-700 px-3 py-1 rounded shadow-sm font-semibold transition text-xs"
                          title="Deactivate user"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivateDeactivate(user._id, false)}
                          className="bg-green-50 hover:bg-green-200 text-green-700 px-3 py-1 rounded shadow-sm font-semibold transition text-xs"
                          title="Activate user"
                        >
                          Activate
                        </button>
                      )}

                      {/* Assign Access Button */}
                      {["admin", "subadmin"].includes(user.registerAs) && (
                        <button
                          onClick={() => {
                            setAccessAssignUser(user);
                            setSelectedRoles(user.accessibleRegisterAs || []);
                            setShowAccessModal(true);
                          }}
                          className="bg-yellow-50 hover:bg-yellow-200 text-yellow-700 px-3 py-1 rounded shadow-sm font-semibold transition text-xs ml-0 md:ml-2"
                          title="Assign accessible roles"
                        >
                          Assign Access
                        </button>
                      )}

                      {/* Delete Button with Tooltip */}
                      <div className="relative delete-tooltip-pop">
                        <button
                          onClick={() =>
                            setDeleteConfirmId(
                              deleteConfirmId === user._id ? null : user._id
                            )
                          }
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded shadow-sm font-semibold transition text-xs ml-0 md:ml-2"
                          title="Delete user"
                        >
                          Delete
                        </button>
                        {/* Tooltip shown if this user's id matches */}
                        {deleteConfirmId === user._id && (
                          <div className="absolute z-50 -left-1 -translate-x-1/2 top-[110%] bg-white border border-gray-200 shadow-xl rounded p-3 min-w-[170px] text-xs flex flex-col items-center animate-fade-in-up">
                            <div className="mb-2 text-gray-800 font-medium">Delete this user?</div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs"
                              >
                                Yes, Delete
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mt-4 gap-4">
        {/* Page Size */}
        <div>
          <label className="mr-2 text-sm text-gray-600">Rows per page:</label>
          <select
            value={pageSize}
            onChange={e => setPageSize(Number(e.target.value))}
            className="border px-2 py-1 rounded"
          >
            {PAGE_SIZE_OPTIONS.map(sz => (
              <option key={sz} value={sz}>{sz}</option>
            ))}
          </select>
        </div>
        {/* Pagination */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => goToPage(1)}
            disabled={currentPage === 1}
            className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40"
          >
            {"<<"}
          </button>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40"
          >
            {"<"}
          </button>
          <span className="mx-2 text-sm">
            Page {currentPage} of {totalPages || 1}
          </span>
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40"
          >
            {">"}
          </button>
          <button
            onClick={() => goToPage(totalPages)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40"
          >
            {">>"}
          </button>
        </div>
        {/* Total users */}
        <div className="text-sm text-gray-500">
          Total users: <span className="font-semibold">{filteredUsers.length}</span>
        </div>
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-30 backdrop-blur">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md relative animate-fade-in-up">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-gray-700"
              aria-label="Close"
            >
              ×
            </button>
            <h3 className="text-lg font-semibold mb-4">Add User</h3>
            <form onSubmit={handleFormSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block mb-1 font-medium">Full Name</label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400"
                />
              </div>
              <div className="flex gap-2">
                <div className="w-1/2">
                  <label className="block mb-1 font-medium">Password</label>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400 pr-10"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9-3.75-9-7.5C3 8.75 7 5 12 5c.497 0 .985.025 1.463.074M15 12a3 3 0 11-6 0 3 3 0 016 0zm4.728 4.728C20.819 15.537 21 14.78 21 14.5c0-3.75-4-7.5-9-7.5-.685 0-1.356.058-2.01.17"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18"/>
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm6 0c0-3.75-4-7.5-9-7.5S3 8.25 3 12s4 7.5 9 7.5 9-3.75 9-7.5z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="w-1/2">
                  <label className="block mb-1 font-medium">Confirm Password</label>
                  <div className="relative">
                    <input
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400 pr-10"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowConfirmPassword(v => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirmPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9-3.75-9-7.5C3 8.75 7 5 12 5c.497 0 .985.025 1.463.074M15 12a3 3 0 11-6 0 3 3 0 016 0zm4.728 4.728C20.819 15.537 21 14.78 21 14.5c0-3.75-4-7.5-9-7.5-.685 0-1.356.058-2.01.17"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18"/>
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm6 0c0-3.75-4-7.5-9-7.5S3 8.25 3 12s4 7.5 9 7.5 9-3.75 9-7.5z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <label className="block mb-1 font-medium">Register As</label>
                <select
                  name="registerAs"
                  value={form.registerAs}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400"
                >
                  {roleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={form.acceptTerms}
                  onChange={handleChange}
                  className="h-4 w-4"
                />
                <label className="ml-2 text-sm text-gray-600">I accept the Terms &amp; Conditions</label>
              </div>
              {formError && (
                <div className="text-red-600 font-medium">{formError}</div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-semibold mt-1 transition"
              >
                {submitting ? "Registering..." : "Register"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-30 backdrop-blur">
          <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-sm relative animate-fade-in-up">
            <button
              onClick={() => setShowOtpModal(false)}
              className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-gray-700"
              aria-label="Close"
            >
              ×
            </button>
            <h3 className="text-lg font-semibold mb-2">OTP Verification</h3>
            <p className="text-sm mb-2">
              Enter the OTP sent to <b>{otpEmail}</b>
            </p>
            <form onSubmit={handleOtpVerify} className="flex items-center gap-2">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP"
                required
                maxLength={6}
                className="px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-400 w-32"
              />
              <button
                type="submit"
                disabled={verifyingOtp || !otp}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-semibold transition"
              >
                {verifyingOtp ? "Verifying..." : "Verify"}
              </button>
            </form>
            {otpMsg && (
              <div className={`mt-3 ${otpMsg.includes("verified") ? "text-green-600" : "text-red-600"} font-medium`}>
                {otpMsg}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Assign Access Modal */}
      {showAccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-30 backdrop-blur">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-sm relative animate-fade-in-up">
            <button
              onClick={() => setShowAccessModal(false)}
              className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-gray-700"
              aria-label="Close"
            >
              ×
            </button>
            <h3 className="text-lg font-semibold mb-4">
              Assign Access for {accessAssignUser?.fullName}
            </h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAccessSubmitting(true);
                try {
                  const token = getAuthToken();
                  await axios.post(
                    ACCESS_API,
                    {
                      adminId: accessAssignUser._id,
                      registerAsList: selectedRoles,
                    },
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    }
                  );
                  showTempToast("Access updated!", "success");
                  setShowAccessModal(false);
                  fetchUsers();
                } catch (err) {
                  showTempToast(
                    err?.response?.data?.error ||
                      err?.response?.data?.message ||
                      "Failed to assign access.",
                    "error"
                  );
                }
                setAccessSubmitting(false);
              }}
              className="space-y-5"
            >
              <label className="block mb-2 font-medium text-sm">
                Which user types can this admin/subadmin view/manage?
              </label>
              <div className="flex flex-wrap gap-3">
                {["employer", "jobseeker", "college", "agency"].map((role) => (
                  <label
                    key={role}
                    className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer border ${
                      selectedRoles.includes(role)
                        ? "bg-blue-100 border-blue-400"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role)}
                      onChange={() => {
                        setSelectedRoles((prev) =>
                          prev.includes(role)
                            ? prev.filter((r) => r !== role)
                            : [...prev, role]
                        );
                      }}
                    />
                    <span className="capitalize">{role}</span>
                  </label>
                ))}
              </div>
              <button
                type="submit"
                disabled={accessSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-semibold mt-2 transition"
              >
                {accessSubmitting ? "Updating..." : "Save"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardUsers;
