import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  Calendar,
  Clock,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  Users,
} from "lucide-react";

import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "../lib/firebase";

import { useAuth } from "../context/AuthContext";

import {
  sendCancellationEmail,
} from "../services/emailService";


interface Booking {
  id: string;

  event_date: string;

  event_time: string;

  event_end_time: string;

  team_name: string;

  hall_name: string;

  meeting_title: string;

  purpose: string;

  organizer_name: string;

  organizer_email: string;

  attendee_count: number;

  booked_by_uid: string;

  booked_by_email: string;

  status?:
    | "confirmed"
    | "cancelled";

  cancel_reason?: string;

  created_at?: Timestamp;
}


export default function BookingsList() {
  const {
    isAdmin,
  } = useAuth();


  const [bookings, setBookings] =
    useState<Booking[]>([]);


  const [loading, setLoading] =
    useState(true);


  const [refreshing, setRefreshing] =
    useState(false);


  const [filterHall, setFilterHall] =
    useState("all");


  /*
   * Fetch all bookings
   */
  const fetchBookings = async () => {
    try {
      console.log("Fetching bookings...");
  
      const snapshot = await getDocs(
        collection(db, "bookings")
      );
  
      console.log(
        "Number of Firestore documents:",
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
  
      console.log(
        "Bookings from Firestore:",
        data
      );
  
      /*
       * Sort locally instead of using
       * multiple Firestore orderBy calls.
       */
      data.sort((a, b) => {
        const first =
          `${a.event_date || ""} ${a.event_time || ""}`;
  
        const second =
          `${b.event_date || ""} ${b.event_time || ""}`;
  
        return first.localeCompare(second);
      });
  
      setBookings(data);
  
    } catch (error) {
      console.error(
        "Error fetching bookings:",
        error
      );
  
      alert(
        "Unable to load bookings. Check the browser console for details."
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


    /*
     * Refresh every 30 seconds
     */
    const interval =
      setInterval(
        () => {
          fetchBookings();
        },

        30000
      );


    return () =>
      clearInterval(
        interval
      );

  }, []);


  /*
   * Manual refresh
   */
  const handleRefresh =
    async () => {
      setRefreshing(true);


      await fetchBookings();


      setRefreshing(false);
    };


  /*
   * ADMIN CANCEL BOOKING
   */
  const handleCancelBooking =
    async (
      booking: Booking
    ) => {

      /*
       * Admin check
       */
      if (!isAdmin) {
        alert(
          "Only administrators can cancel bookings."
        );

        return;
      }


      /*
       * Already cancelled
       */
      if (
        booking.status ===
        "cancelled"
      ) {
        alert(
          "This booking has already been cancelled."
        );

        return;
      }


      /*
       * Ask admin for cancellation reason
       */
      const reason =
        window.prompt(
          `Enter the reason for cancelling "${booking.meeting_title}":`
        );


      if (
        !reason ||
        reason.trim() === ""
      ) {
        return;
      }


      /*
       * Confirmation
       */
      const confirmCancel =
        window.confirm(
          `Are you sure you want to cancel this booking?

Meeting: ${booking.meeting_title}

Hall: ${booking.hall_name}

Date: ${booking.event_date}

Time: ${booking.event_time} - ${booking.event_end_time}

Reason: ${reason.trim()}`
        );


      if (!confirmCancel) {
        return;
      }


      try {

        /*
         * STEP 1
         *
         * Update Firestore
         */
        await updateDoc(
          doc(
            db,
            "bookings",
            booking.id
          ),
          {
            status:
              "cancelled",

            cancel_reason:
              reason.trim(),

            cancelled_at:
              serverTimestamp(),
          }
        );


        /*
         * STEP 2
         *
         * Update UI immediately
         */
        setBookings(
          (
            previousBookings
          ) =>
            previousBookings.map(
              (item) =>

                item.id ===
                booking.id

                  ? {
                      ...item,

                      status:
                        "cancelled",

                      cancel_reason:
                        reason.trim(),
                    }

                  : item
            )
        );


        /*
         * STEP 3
         *
         * Send cancellation email
         */
        const emailSent =
          await sendCancellationEmail({
            meeting_title:
              booking.meeting_title,

            team_name:
              booking.team_name,

            hall_name:
              booking.hall_name,

            event_date:
              booking.event_date,

            event_time:
              booking.event_time,

            event_end_time:
              booking.event_end_time,

            organizer_name:
              booking.organizer_name,

            organizer_email:
              booking.organizer_email,

            cancel_reason:
              reason.trim(),
          });


        /*
         * Email failed,
         * booking remains cancelled
         */
        if (!emailSent) {
          alert(
            "Booking cancelled successfully, but the cancellation email could not be sent."
          );

          return;
        }


        alert(
          "Booking cancelled successfully. A cancellation email was sent to the employee."
        );

      } catch (error) {
        console.error(
          "Error cancelling booking:",
          error
        );


        alert(
          "Unable to cancel the booking. Please try again."
        );
      }
    };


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
        hour:
          "numeric",

        minute:
          "2-digit",

        hour12:
          true,
      }
    );
  };


  /*
   * Hall names
   */
  const hallNames =
    useMemo(() => {
      const names =
        bookings
          .map(
            (booking) =>
              booking.hall_name
          )
          .filter(Boolean);


      return Array.from(
        new Set(names)
      );

    }, [bookings]);


  /*
   * Filter bookings
   */
  const filteredBookings =
    useMemo(() => {

      if (
        filterHall ===
        "all"
      ) {
        return bookings;
      }


      return bookings.filter(
        (booking) =>
          booking.hall_name ===
          filterHall
      );

    }, [
      bookings,
      filterHall,
    ]);


  /*
   * Hall badge colors
   */
  const getHallColor = (
    hall: string
  ) => {
    const colors:
      Record<
        string,
        string
      > = {

      "Seminar Hall ":
        "bg-blue-100 text-blue-700",

      " Meeting Room":
        "bg-green-100 text-green-700",

      " Board Room":
        "bg-purple-100 text-purple-700",

      " Conference Room":
        "bg-orange-100 text-orange-700",
    };


    return (
      colors[hall] ||
      "bg-slate-100 text-slate-700"
    );
  };


  /*
   * Loading screen
   */
  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">

        <div className="flex items-center gap-3 text-slate-500">

          <RefreshCw className="w-5 h-5 animate-spin" />

          Loading bookings...

        </div>

      </div>
    );
  }


  return (
    <div className="w-full max-w-6xl mx-auto">

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">


        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">


          <div className="flex items-center gap-4">

            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">

              <Calendar className="w-6 h-6 text-white" />

            </div>


            <div>

              <h2 className="text-2xl font-bold text-slate-900">
                Hall Bookings
              </h2>


              <p className="text-sm text-slate-500">

                {bookings.length}
                {" "}
                booking
                {bookings.length !== 1
                  ? "s"
                  : ""
                }

              </p>

            </div>

          </div>


          <div className="flex flex-wrap gap-3">


            {/* FILTER */}

            <select
              value={
                filterHall
              }
              onChange={(e) =>
                setFilterHall(
                  e.target.value
                )
              }
              className="border border-slate-300 rounded-lg px-3 py-2 bg-white"
            >

              <option value="all">
                All halls
              </option>


              {hallNames.map(
                (hall) => (
                  <option
                    key={
                      hall
                    }
                    value={
                      hall
                    }
                  >
                    {hall}
                  </option>
                )
              )}

            </select>


            {/* REFRESH */}

            <button
              onClick={
                handleRefresh
              }
              disabled={
                refreshing
              }
              className="flex items-center gap-2 border border-slate-300 rounded-lg px-4 py-2 hover:bg-slate-50 disabled:opacity-50"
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

        </div>


        {/* EMPTY */}

        {filteredBookings.length ===
        0 ? (

          <div className="text-center py-16">

            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />


            <h3 className="font-semibold text-slate-700">
              No bookings found
            </h3>


            <p className="text-slate-500 text-sm mt-1">
              No reservations match the selected hall.
            </p>

          </div>

        ) : (

          <div className="space-y-4">


            {filteredBookings.map(
              (booking) => (

                <div
                  key={
                    booking.id
                  }
                  className={`border rounded-2xl p-5 transition ${
                    booking.status ===
                    "cancelled"

                      ? "border-red-200 bg-red-50"

                      : "border-slate-200 hover:border-blue-300"
                  }`}
                >


                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">


                    <div className="flex-1">


                      {/* TITLE */}

                      <div className="flex flex-wrap items-center gap-3 mb-2">


                        <h3 className="text-xl font-bold text-slate-900">
                          {
                            booking.meeting_title
                          }
                        </h3>


                        {/* HALL */}

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getHallColor(
                            booking.hall_name
                          )}`}
                        >
                          {
                            booking.hall_name
                          }
                        </span>


                        {/* CANCELLED */}

                        {booking.status ===
                          "cancelled" && (

                          <span className="px-3 py-1 rounded-full bg-red-200 text-red-700 text-xs font-bold">

                            CANCELLED

                          </span>
                        )}

                      </div>


                      {/* PURPOSE */}

                      <p className="text-slate-500 mb-5">
                        {
                          booking.purpose
                        }
                      </p>


                      {/* DETAILS */}

                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">


                        {/* DATE */}

                        <div className="flex items-center gap-2 text-slate-600">

                          <Calendar className="w-4 h-4 text-blue-500" />

                          {
                            formatDate(
                              booking.event_date
                            )
                          }

                        </div>


                        {/* TIME */}

                        <div className="flex items-center gap-2 text-slate-600">

                          <Clock className="w-4 h-4 text-blue-500" />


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

                        </div>


                        {/* TEAM */}

                        <div className="flex items-center gap-2 text-slate-600">

                          <Building2 className="w-4 h-4 text-blue-500" />

                          {
                            booking.team_name
                          }

                        </div>


                        {/* ORGANIZER */}

                        <div className="flex items-center gap-2 text-slate-600">

                          <User className="w-4 h-4 text-blue-500" />

                          {
                            booking.organizer_name
                          }

                        </div>


                        {/* ATTENDEES */}

                        <div className="flex items-center gap-2 text-slate-600">

                          <Users className="w-4 h-4 text-blue-500" />

                          {
                            booking.attendee_count
                          }

                          {" attendees"}

                        </div>


                        {/* ADMIN EMAIL */}

                        {isAdmin && (

                          <div className="flex items-center gap-2 text-slate-600">

                            <ShieldCheck className="w-4 h-4 text-purple-500" />

                            {
                              booking.organizer_email
                            }

                          </div>

                        )}

                      </div>


                      {/* CANCELLATION REASON */}

                      {booking.status ===
                        "cancelled" &&
                        booking.cancel_reason && (

                        <div className="mt-5 bg-red-100 text-red-700 rounded-xl px-4 py-3 text-sm">

                          <strong>
                            Cancellation reason:
                          </strong>

                          {" "}

                          {
                            booking.cancel_reason
                          }

                        </div>
                      )}

                    </div>


                    {/* ADMIN CANCEL BUTTON */}

                    {isAdmin &&
                      booking.status !==
                        "cancelled" && (

                        <button
                          onClick={() =>
                            handleCancelBooking(
                              booking
                            )
                          }
                          className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2.5"
                        >

                          <Trash2 className="w-4 h-4" />

                          Cancel

                        </button>

                      )}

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