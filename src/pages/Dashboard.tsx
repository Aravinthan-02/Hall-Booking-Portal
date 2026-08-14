import {
    Building2,
    CalendarDays,
    ClipboardList,
    LogOut,
    ShieldCheck,
    UserRound,
  } from "lucide-react";
  
  import {
    Link,
  } from "react-router-dom";
  
  import {
    useAuth,
  } from "../context/AuthContext";
  
  export default function Dashboard() {
    const {
      userProfile,
      isAdmin,
      logout,
    } = useAuth();
  
    return (
      <div className="min-h-screen bg-slate-100">
  
        <header className="bg-white border-b border-slate-200">
  
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
  
            <div className="flex items-center gap-3">
  
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
  
                <Building2 className="w-5 h-5 text-white" />
              </div>
  
              <div>
                <h1 className="font-bold text-slate-900">
                  Hall Booking Portal
                </h1>
  
                <p className="text-xs text-slate-500">
                  Internal Workspace
                  Reservation
                </p>
              </div>
            </div>
  
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <LogOut className="w-4 h-4" />
  
              Logout
            </button>
          </div>
        </header>
  
        <main className="max-w-7xl mx-auto px-6 py-10">
  
          <div className="mb-9">
  
            <h2 className="text-3xl font-bold text-slate-900">
              Welcome,{" "}
              {userProfile?.name ||
                "Employee"}
            </h2>
  
            <p className="text-slate-500 mt-2">
              {userProfile?.team}
            </p>
  
            {isAdmin && (
              <div className="inline-flex items-center gap-2 mt-3 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
  
                <ShieldCheck className="w-4 h-4" />
  
                Administrator
              </div>
            )}
          </div>
  
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
  
            <Link
              to="/book"
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md hover:border-blue-300 transition"
            >
              <Building2 className="w-10 h-10 text-blue-600 mb-4" />
  
              <h3 className="font-bold text-xl text-slate-900">
                Book a Hall
              </h3>
  
              <p className="text-slate-500 mt-2">
                Reserve a room or hall
                for your team.
              </p>
            </Link>
  
            <Link
              to="/calendar"
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md hover:border-blue-300 transition"
            >
              <CalendarDays className="w-10 h-10 text-blue-600 mb-4" />
  
              <h3 className="font-bold text-xl text-slate-900">
                Hall Calendar
              </h3>
  
              <p className="text-slate-500 mt-2">
                Check available dates
                and reserved time slots.
              </p>
            </Link>
  
            <Link
              to="/my-bookings"
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md hover:border-blue-300 transition"
            >
              <UserRound className="w-10 h-10 text-blue-600 mb-4" />
  
              <h3 className="font-bold text-xl text-slate-900">
                My Bookings
              </h3>
  
              <p className="text-slate-500 mt-2">
                View reservations created
                by you.
              </p>
            </Link>
  
            <Link
              to="/bookings"
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md hover:border-blue-300 transition"
            >
              <ClipboardList className="w-10 h-10 text-blue-600 mb-4" />
  
              <h3 className="font-bold text-xl text-slate-900">
                All Bookings
              </h3>
  
              <p className="text-slate-500 mt-2">
                View scheduled hall
                reservations.
              </p>
            </Link>
  
            {isAdmin && (
              <Link
                to="/admin"
                className="bg-white rounded-2xl border border-purple-200 p-6 hover:shadow-md hover:border-purple-400 transition"
              >
                <ShieldCheck className="w-10 h-10 text-purple-600 mb-4" />
  
                <h3 className="font-bold text-xl text-slate-900">
                  Admin Dashboard
                </h3>
  
                <p className="text-slate-500 mt-2">
                  Manage halls,
                  bookings and users.
                </p>
              </Link>
            )}
  
          </div>
        </main>
      </div>
    );
  }