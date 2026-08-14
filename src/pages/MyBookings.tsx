import {
    useEffect,
    useState,
  } from "react";
  
  import {
    ArrowLeft,
    Calendar,
    Clock,
    Building2,
    Users,
    XCircle,
    RefreshCw,
  } from "lucide-react";
  
  import {
    collection,
    getDocs,
    query,
    where,
  } from "firebase/firestore";
  
  import {
    Link,
  } from "react-router-dom";
  
  import {
    db,
  } from "../lib/firebase";
  
  import {
    useAuth,
  } from "../context/AuthContext";
  
  interface Booking {
    id: string;
  
    event_date: string;
    event_time: string;
    event_end_time: string;
  
    team_name: string;
    hall_name: string;
  
    meeting_title: string;
    purpose: string;
  
    attendee_count: number;
  
    status?: "confirmed" | "cancelled";
  
    cancel_reason?: string;
  }
  
  export default function MyBookings() {
    const { user } = useAuth();
  
    const [bookings, setBookings] =
      useState<Booking[]>([]);
  
    const [loading, setLoading] =
      useState(true);
  
    useEffect(() => {
      const fetchMyBookings =
        async () => {
          if (!user) {
            return;
          }
  
          try {
            const myBookingsQuery =
              query(
                collection(
                  db,
                  "bookings"
                ),
  
                where(
                  "booked_by_uid",
                  "==",
                  user.uid
                )
              );
  
            const snapshot =
              await getDocs(
                myBookingsQuery
              );
  
            const data =
              snapshot.docs.map(
                (document) => ({
                  id: document.id,
                  ...(document.data() as Omit<
                    Booking,
                    "id"
                  >),
                })
              );
  
            data.sort(
              (a, b) => {
                const aValue =
                  `${a.event_date}${a.event_time}`;
  
                const bValue =
                  `${b.event_date}${b.event_time}`;
  
                return aValue.localeCompare(
                  bValue
                );
              }
            );
  
            setBookings(data);
          } catch (error) {
            console.error(
              "Error loading bookings:",
              error
            );
          } finally {
            setLoading(false);
          }
        };
  
      fetchMyBookings();
    }, [user]);
  
    const formatDate = (
      date: string
    ) => {
      return new Date(
        `${date}T00:00:00`
      ).toLocaleDateString(
        "en-IN",
        {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      );
    };
  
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
  
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="max-w-5xl mx-auto">
  
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-7"
          >
            <ArrowLeft className="w-4 h-4" />
  
            Back to dashboard
          </Link>
  
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">
              My Bookings
            </h1>
  
            <p className="text-slate-500 mt-2">
              Your hall and meeting room
              reservations.
            </p>
          </div>
  
          {loading ? (
            <div className="flex justify-center py-20">
              <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
            </div>
          ) : bookings.length ===
            0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
  
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
  
              <h2 className="font-bold text-slate-700 text-lg">
                You haven't made
                any bookings yet.
              </h2>
  
              <Link
                to="/book"
                className="inline-block mt-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 font-semibold"
              >
                Book a Hall
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
  
              {bookings.map(
                (booking) => (
                  <div
                    key={booking.id}
                    className={`bg-white rounded-2xl border p-6 ${
                      booking.status ===
                      "cancelled"
                        ? "border-red-200"
                        : "border-slate-200"
                    }`}
                  >
  
                    <div className="flex flex-col md:flex-row justify-between gap-4">
  
                      <div>
  
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="text-xl font-bold text-slate-900">
                            {
                              booking.meeting_title
                            }
                          </h2>
  
                          {booking.status ===
                            "cancelled" && (
                            <span className="bg-red-100 text-red-700 rounded-full px-3 py-1 text-xs font-bold">
                              CANCELLED
                            </span>
                          )}
                        </div>
  
                        <p className="text-slate-500 mt-2">
                          {
                            booking.purpose
                          }
                        </p>
  
                        <div className="grid sm:grid-cols-2 gap-3 mt-5 text-sm">
  
                          <div className="flex items-center gap-2 text-slate-600">
                            <Building2 className="w-4 h-4 text-blue-500" />
  
                            {
                              booking.hall_name
                            }
                          </div>
  
                          <div className="flex items-center gap-2 text-slate-600">
                            <Calendar className="w-4 h-4 text-blue-500" />
  
                            {formatDate(
                              booking.event_date
                            )}
                          </div>
  
                          <div className="flex items-center gap-2 text-slate-600">
                            <Clock className="w-4 h-4 text-blue-500" />
  
                            {formatTime(
                              booking.event_time
                            )}{" "}
                            -{" "}
                            {formatTime(
                              booking.event_end_time
                            )}
                          </div>
  
                          <div className="flex items-center gap-2 text-slate-600">
                            <Users className="w-4 h-4 text-blue-500" />
  
                            {
                              booking.attendee_count
                            }{" "}
                            attendees
                          </div>
                        </div>
  
                        {booking.status ===
                          "cancelled" &&
                          booking.cancel_reason && (
                            <div className="mt-4 flex gap-2 bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                              <XCircle className="w-4 h-4 mt-0.5" />
  
                              <span>
                                {
                                  booking.cancel_reason
                                }
                              </span>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    );
  }