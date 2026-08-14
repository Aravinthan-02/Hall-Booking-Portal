import {
    useEffect,
    useMemo,
    useState,
  } from "react";
  
  import {
    ArrowLeft,
    Building2,
    CalendarDays,
    CheckCircle2,
    Clock3,
    LayoutDashboard,
    RefreshCw,
    ShieldCheck,
    XCircle,
  } from "lucide-react";
  
  import {
    collection,
    getDocs,
  } from "firebase/firestore";
  
  import {
    Link,
  } from "react-router-dom";
  
  import { db } from "../lib/firebase";
  
  
  interface Booking {
    id: string;
  
    event_date: string;
  
    event_time: string;
  
    event_end_time: string;
  
    team_name: string;
  
    hall_name: string;
  
    meeting_title: string;
  
    organizer_name: string;
  
    organizer_email: string;
  
    attendee_count: number;
  
    purpose: string;
  
    status?: "confirmed" | "cancelled";
  }
  
  
  export default function AdminDashboard() {
    const [bookings, setBookings] =
      useState<Booking[]>([]);
  
    const [loading, setLoading] =
      useState(true);
  
    const [refreshing, setRefreshing] =
      useState(false);
  
  
    /*
     * Fetch bookings
     */
    const fetchBookings = async () => {
        try {
          console.log("Admin dashboard: fetching bookings...");
      
          const snapshot = await getDocs(
            collection(db, "bookings")
          );
      
          console.log(
            "Admin dashboard booking count:",
            snapshot.size
          );
      
          const data: Booking[] =
            snapshot.docs.map((document) => ({
              id: document.id,
      
              ...(document.data() as Omit<
                Booking,
                "id"
              >),
            }));
      
          /*
           * Sort bookings locally
           */
          data.sort((a, b) => {
            const first =
              `${a.event_date || ""} ${a.event_time || ""}`;
      
            const second =
              `${b.event_date || ""} ${b.event_time || ""}`;
      
            return first.localeCompare(second);
          });
      
          console.log(
            "Admin dashboard bookings:",
            data
          );
      
          setBookings(data);
      
        } catch (error) {
          console.error(
            "Error loading admin dashboard:",
            error
          );
      
        } finally {
          setLoading(false);
        }
      };
  
  
    /*
     * Initial load
     */
    useEffect(() => {
      fetchBookings();
  
      const interval =
        setInterval(
          () => {
            fetchBookings();
          },
          10000
        );
  
      return () =>
        clearInterval(interval);
  
    }, []);
  
  
    /*
     * Refresh
     */
    const handleRefresh =
      async () => {
        setRefreshing(true);
  
        await fetchBookings();
  
        setRefreshing(false);
      };
  
  
    /*
     * Today's date
     */
    const today =
      new Date()
        .toISOString()
        .split("T")[0];
  
  
    /*
     * Statistics
     */
    const stats =
      useMemo(() => {
        const total =
          bookings.length;
  
  
        const cancelled =
          bookings.filter(
            (booking) =>
              booking.status ===
              "cancelled"
          ).length;
  
  
        const confirmed =
          bookings.filter(
            (booking) =>
              booking.status !==
              "cancelled"
          );
  
  
        const todayBookings =
          confirmed.filter(
            (booking) =>
              booking.event_date ===
              today
          ).length;
  
  
        const upcoming =
          confirmed.filter(
            (booking) =>
              booking.event_date >
              today
          ).length;
  
  
        return {
          total,
          todayBookings,
          upcoming,
          cancelled,
        };
  
      }, [
        bookings,
        today,
      ]);
  
  
    /*
     * Recent / upcoming bookings
     */
    const recentBookings =
      useMemo(() => {
        return bookings
          .filter(
            (booking) =>
              booking.event_date >=
              today
          )
  
          .sort(
            (a, b) => {
              const first =
                `${a.event_date} ${a.event_time}`;
  
              const second =
                `${b.event_date} ${b.event_time}`;
  
              return first.localeCompare(
                second
              );
            }
          )
  
          .slice(
            0,
            6
          );
  
      }, [
        bookings,
        today,
      ]);
  
  
    /*
     * Format date
     */
    const formatDate = (
      date: string
    ) => {
      return new Date(
        `${date}T00:00:00`
      ).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      );
    };
  
  
    /*
     * Format time
     */
    const formatTime = (
      time: string
    ) => {
      return new Date(
        `2000-01-01T${time}`
      ).toLocaleTimeString(
        "en-IN",
        {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }
      );
    };
  
  
    if (loading) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center">
  
          <div className="flex items-center gap-3 text-slate-500">
  
            <RefreshCw className="w-5 h-5 animate-spin" />
  
            Loading admin dashboard...
  
          </div>
  
        </div>
      );
    }
  
  
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-8">
  
        <div className="max-w-7xl mx-auto">
  
  
          {/* BACK */}
  
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-7"
          >
            <ArrowLeft className="w-4 h-4" />
  
            Dashboard
          </Link>
  
  
          {/* HEADER */}
  
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
  
            <div className="flex items-center gap-4">
  
              <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center shadow-sm">
  
                <ShieldCheck className="w-7 h-7 text-white" />
  
              </div>
  
  
              <div>
  
                <h1 className="text-3xl font-bold text-slate-900">
                  Admin Dashboard
                </h1>
  
                <p className="text-slate-500 mt-1">
                  Manage hall bookings and monitor reservations.
                </p>
  
              </div>
  
            </div>
  
  
            <button
              onClick={
                handleRefresh
              }
              disabled={
                refreshing
              }
              className="flex items-center gap-2 border border-slate-300 bg-white px-4 py-2.5 rounded-xl hover:bg-slate-50 disabled:opacity-50"
            >
  
              <RefreshCw
                className={`w-4 h-4 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />
  
              Refresh
  
            </button>
  
          </div>
  
  
          {/* STAT CARDS */}
  
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
  
  
            {/* TOTAL */}
  
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
  
              <div className="flex items-center justify-between">
  
                <div>
  
                  <p className="text-sm text-slate-500">
                    Total Bookings
                  </p>
  
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {stats.total}
                  </p>
  
                </div>
  
  
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
  
                  <LayoutDashboard className="w-6 h-6 text-blue-600" />
  
                </div>
  
              </div>
  
            </div>
  
  
            {/* TODAY */}
  
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
  
              <div className="flex items-center justify-between">
  
                <div>
  
                  <p className="text-sm text-slate-500">
                    Today's Bookings
                  </p>
  
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {
                      stats.todayBookings
                    }
                  </p>
  
                </div>
  
  
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
  
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
  
                </div>
  
              </div>
  
            </div>
  
  
            {/* UPCOMING */}
  
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
  
              <div className="flex items-center justify-between">
  
                <div>
  
                  <p className="text-sm text-slate-500">
                    Upcoming
                  </p>
  
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {
                      stats.upcoming
                    }
                  </p>
  
                </div>
  
  
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
  
                  <Clock3 className="w-6 h-6 text-orange-600" />
  
                </div>
  
              </div>
  
            </div>
  
  
            {/* CANCELLED */}
  
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
  
              <div className="flex items-center justify-between">
  
                <div>
  
                  <p className="text-sm text-slate-500">
                    Cancelled
                  </p>
  
                  <p className="text-3xl font-bold text-slate-900 mt-2">
                    {
                      stats.cancelled
                    }
                  </p>
  
                </div>
  
  
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
  
                  <XCircle className="w-6 h-6 text-red-600" />
  
                </div>
  
              </div>
  
            </div>
  
          </div>
  
  
          {/* QUICK ACTIONS */}
  
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm mb-8">
  
            <h2 className="text-xl font-bold text-slate-900 mb-5">
              Quick Actions
            </h2>
  
  
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
  
  
              {/* BOOKINGS */}
  
              <Link
                to="/bookings"
                className="border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:bg-blue-50 transition"
              >
  
                <CalendarDays className="w-8 h-8 text-blue-600 mb-3" />
  
                <h3 className="font-bold text-slate-900">
                  Manage Bookings
                </h3>
  
                <p className="text-sm text-slate-500 mt-1">
                  View and cancel hall reservations.
                </p>
  
              </Link>
  
  
              {/* CALENDAR */}
  
              <Link
                to="/calendar"
                className="border border-slate-200 rounded-xl p-5 hover:border-purple-300 hover:bg-purple-50 transition"
              >
  
                <CalendarDays className="w-8 h-8 text-purple-600 mb-3" />
  
                <h3 className="font-bold text-slate-900">
                  Hall Calendar
                </h3>
  
                <p className="text-sm text-slate-500 mt-1">
                  View hall availability by date and time.
                </p>
  
              </Link>
  
  
              {/* MANAGE HALLS */}
  
              <Link
                to="/admin/halls"
                className="border border-slate-200 rounded-xl p-5 hover:border-green-300 hover:bg-green-50 transition"
              >
  
                <Building2 className="w-8 h-8 text-green-600 mb-3" />
  
                <h3 className="font-bold text-slate-900">
                  Manage Halls
                </h3>
  
                <p className="text-sm text-slate-500 mt-1">
                  Add and manage company halls.
                </p>
  
              </Link>
  
            </div>
  
          </div>
  
  
          {/* UPCOMING BOOKINGS */}
  
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
  
            <div className="px-6 md:px-8 py-6 border-b border-slate-200 flex items-center justify-between">
  
              <div>
  
                <h2 className="text-xl font-bold text-slate-900">
                  Upcoming Bookings
                </h2>
  
                <p className="text-sm text-slate-500 mt-1">
                  Next scheduled hall reservations.
                </p>
  
              </div>
  
  
              <Link
                to="/bookings"
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                View all
              </Link>
  
            </div>
  
  
            {recentBookings.length ===
            0 ? (
  
              <div className="text-center py-14">
  
                <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-4" />
  
                <p className="text-slate-500">
                  No upcoming bookings.
                </p>
  
              </div>
  
            ) : (
  
              <div className="overflow-x-auto">
  
                <table className="w-full min-w-[850px]">
  
                  <thead className="bg-slate-50">
  
                    <tr>
  
                      <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Meeting
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Team
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Hall
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Date
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Time
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Status
                      </th>
  
                    </tr>
  
                  </thead>
  
  
                  <tbody>
  
                    {recentBookings.map(
                      (booking) => (
  
                        <tr
                          key={
                            booking.id
                          }
                          className="border-t border-slate-100 hover:bg-slate-50"
                        >
  
                          <td className="px-6 py-4">
  
                            <div className="font-semibold text-slate-900">
                              {
                                booking.meeting_title
                              }
                            </div>
  
                            <div className="text-xs text-slate-500 mt-1">
                              {
                                booking.organizer_name
                              }
                            </div>
  
                          </td>
  
  
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {
                              booking.team_name
                            }
                          </td>
  
  
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {
                              booking.hall_name
                            }
                          </td>
  
  
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {
                              formatDate(
                                booking.event_date
                              )
                            }
                          </td>
  
  
                          <td className="px-6 py-4 text-sm text-slate-600">
  
                            {
                              formatTime(
                                booking.event_time
                              )
                            }
  
                            {" - "}
  
                            {
                              formatTime(
                                booking.event_end_time
                              )
                            }
  
                          </td>
  
  
                          <td className="px-6 py-4">
  
                            {booking.status ===
                            "cancelled" ? (
  
                              <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                Cancelled
                              </span>
  
                            ) : (
  
                              <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                Confirmed
                              </span>
  
                            )}
  
                          </td>
  
                        </tr>
  
                      )
                    )}
  
                  </tbody>
  
                </table>
  
              </div>
  
            )}
  
          </div>
  
        </div>
  
      </div>
    );
  }