import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Users,
  UserPlus,
  Trash2,
  Pencil,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  Building,
  Search,
  Sparkles,
  Database,
  X
} from "lucide-react";

const API_BASE = "http://localhost:5000/api";

interface Customer {
  Id: number;
  FirstName: string;
  LastName: string;
  Email: string;
  Phone?: string;
  Address?: string;
  City?: string;
}

export default function App() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Form State
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });

  const [editingId, setEditingId] = useState<number | null>(null);

  // Read: Fetch all customers
  const loadData = async () => {
    setLoading(true);
    try {
      const res = await axios.get<Customer[]>(`${API_BASE}/customers`);
      setCustomers(res.data);
      setDbConnected(true);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
      setDbConnected(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditClick = (customer: Customer) => {
    setEditingId(customer.Id);
    setFormData({
      firstName: customer.FirstName || "",
      lastName: customer.LastName || "",
      email: customer.Email || "",
      phone: customer.Phone || "",
      address: customer.Address || "",
      city: customer.City || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) {
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await axios.put(`${API_BASE}/customers/${editingId}`, formData);
        setEditingId(null);
      } else {
        await axios.post(`${API_BASE}/customers`, formData);
      }

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
      });
      await loadData();
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
      await axios.delete(`${API_BASE}/customers/${id}`);
      if (editingId === id) {
        handleCancelEdit();
      }
      await loadData();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // Filter customers by search term
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const fullTerm = `${c.FirstName} ${c.LastName} ${c.Email} ${c.City || ""}`.toLowerCase();
      return fullTerm.includes(searchQuery.toLowerCase());
    });
  }, [customers, searchQuery]);

  // Helper for generating avatar color gradients
  const getAvatarGradient = (name: string) => {
    const gradients = [
      "from-indigo-500 to-purple-500",
      "from-blue-500 to-cyan-500",
      "from-emerald-500 to-teal-500",
      "from-rose-500 to-pink-500",
      "from-amber-500 to-orange-500",
    ];
    const index = name.charCodeAt(0) % gradients.length;
    return gradients[index];
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      {/* Background Ambient Glow Gradients */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Navigation Bar / Top Header */}
        <header className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Customer Workspace
                </h1>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  SQL Server
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time express API integration & database state
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database Connection Status Badge */}
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md transition-all ${
                dbConnected === true
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-sm shadow-emerald-500/10"
                  : dbConnected === false
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-sm shadow-rose-500/10"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    dbConnected === true ? "bg-emerald-400" : "bg-rose-400"
                  }`}
                ></span>
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    dbConnected === true ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                ></span>
              </span>
              {dbConnected === true
                ? "Connected"
                : dbConnected === false
                ? "Offline"
                : "Connecting..."}
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="p-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white rounded-xl transition duration-200 active:scale-95 disabled:opacity-50"
              title="Refresh Records"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
            </button>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Form */}
          <div className="lg:col-span-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg ${editingId ? "bg-amber-500/10 text-amber-400" : "bg-indigo-500/10 text-indigo-400"}`}>
                  {editingId ? <Pencil className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {editingId ? "Edit Customer" : "New Customer"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {editingId ? `Modifying ID #${editingId}` : "Add record to database"}
                  </p>
                </div>
              </div>

              {editingId && (
                <button
                  onClick={handleCancelEdit}
                  className="text-slate-400 hover:text-slate-200 p-1 hover:bg-slate-800 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    First Name <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    placeholder="Alex"
                    className="w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition duration-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Last Name <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Morgan"
                    className="w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address <span className="text-indigo-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="alex.m@example.com"
                    className="w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    City
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Seattle"
                      className="w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition duration-200"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="452 Pine St"
                      className="w-full bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 outline-none transition duration-200"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`flex-1 font-medium py-3 rounded-xl text-sm transition duration-200 shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 ${
                    editingId
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/20"
                      : "bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-indigo-500/25"
                  }`}
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : editingId ? (
                    <>
                      <Pencil className="w-4 h-4" /> Save Changes
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Create Record
                    </>
                  )}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition duration-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Customer Data Table */}
          <div className="lg:col-span-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            
            {/* Table Header & Search Toolbar */}
            <div className="p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40">
              <div>
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  Directory Entries
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700/50">
                    {filteredCustomers.length}
                  </span>
                </h2>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search records..."
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none transition duration-200"
                />
              </div>
            </div>

            {/* Table Container */}
            <div className="overflow-x-auto min-h-[380px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center p-16 text-slate-500 gap-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                  <span className="text-xs font-medium">Fetching dataset...</span>
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-16 text-slate-500 gap-2">
                  <Users className="w-10 h-10 text-slate-700 stroke-1" />
                  <p className="text-sm font-medium text-slate-400">No records found</p>
                  <p className="text-xs text-slate-600">
                    {searchQuery ? "Try refining your search filter." : "Add a new customer to get started."}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-950/30">
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50 text-xs">
                    {filteredCustomers.map((c) => {
                      const isEditing = editingId === c.Id;
                      const initials = `${c.FirstName[0] || ""}${c.LastName[0] || ""}`.toUpperCase();
                      const avatarGradient = getAvatarGradient(c.FirstName);

                      return (
                        <tr
                          key={c.Id}
                          className={`group transition-colors duration-150 ${
                            isEditing ? "bg-indigo-500/10" : "hover:bg-slate-800/40"
                          }`}
                        >
                          {/* Name + Avatar */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white font-bold text-xs shadow-md shadow-black/20 shrink-0`}
                              >
                                {initials}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                                  {c.FirstName} {c.LastName}
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono">
                                  ID: #{c.Id}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Email & Phone */}
                          <td className="py-3.5 px-4 space-y-1">
                            <div className="flex items-center gap-1.5 text-slate-300">
                              <Mail className="w-3.5 h-3.5 text-slate-500" />
                              {c.Email}
                            </div>
                            {c.Phone && (
                              <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                                <Phone className="w-3.5 h-3.5 text-slate-500" />
                                {c.Phone}
                              </div>
                            )}
                          </td>

                          {/* Location Info */}
                          <td className="py-3.5 px-4 space-y-1">
                            {c.City ? (
                              <div className="flex items-center gap-1.5 text-slate-300">
                                <Building className="w-3.5 h-3.5 text-slate-500" />
                                {c.City}
                              </div>
                            ) : (
                              <span className="text-slate-600 italic">Not set</span>
                            )}
                            {c.Address && (
                              <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                                {c.Address}
                              </div>
                            )}
                          </td>

                          {/* Action Buttons */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1 opacity-90 group-hover:opacity-100 transition">
                              <button
                                onClick={() => handleEditClick(c)}
                                className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition"
                                title="Edit Record"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(c.Id)}
                                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                                title="Delete Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}