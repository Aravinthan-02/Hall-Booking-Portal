import {
    useEffect,
    useMemo,
    useState,
  } from "react";
  
  import FullCalendar from "@fullcalendar/react";
  
  import dayGridPlugin from "@fullcalendar/react/daygrid";
  import timeGridPlugin from "@fullcalendar/react/timegrid";
  import interactionPlugin from "@fullcalendar/react/interaction";
  
  import themePlugin from "@fullcalendar/react/themes/classic";
  
  import "@fullcalendar/react/skeleton.css";
  import "@fullcalendar/react/themes/classic/theme.css";
  import "@fullcalendar/react/themes/classic/palette.css";
  
  import {
    collection,
    getDocs,
  } from "firebase/firestore";
  
  import {
    ArrowLeft,
    CalendarDays,
    RefreshCw,
  } from "lucide-react";
  
  import {
    Link,
  } from "react-router-dom";
  
  import { db } from "../lib/firebase";
  
  
  interface Booking {
    id: string;
  
    event_date: string;
    event_time: string;
    event_end_time: string;
  
    hall_name: string;
  
    meeting_title: string;
    team_name: string;
  
    organizer_name?: string;
  
    attendee_count?: number;
  
    status?: "confirmed" | "cancelled";
  }
  
  
  interface Hall {
    id: string;
  
    name: string;
  
    capacity: number;
  
    active: boolean;
  
    color: string;
  }
  
  
  export default function HallCalendar() {
    const [bookings, setBookings] =
      useState<Booking[]>([]);
  
    const [halls, setHalls] =
      useState<Hall[]>([]);
  
    const [selectedHall, setSelectedHall] =
      useState("all");
  
    const [loading, setLoading] =
      useState(true);
  
    const [error, setError] =
      useState("");
  
    const [refreshing, setRefreshing] =
      useState(false);
  
  
    /*
     * Fetch bookings + halls
     */
    const fetchData = async () => {
      try {
        setError("");
  
        const [
          bookingSnapshot,
          hallSnapshot,
        ] = await Promise.all([
          getDocs(
            collection(
              db,
              "bookings"
            )
          ),
  
          getDocs(
            collection(
              db,
              "halls"
            )
          ),
        ]);
  
  
        const bookingData: Booking[] =
          bookingSnapshot.docs.map(
            (document) => ({
              id:
                document.id,
  
              ...(document.data() as Omit<
                Booking,
                "id"
              >),
            })
          );
  
  
        const hallData: Hall[] =
          hallSnapshot.docs.map(
            (document) => ({
              id:
                document.id,
  
              ...(document.data() as Omit<
                Hall,
                "id"
              >),
            })
          );
  
  
        setBookings(
          bookingData
        );
  
  
        setHalls(
          hallData
        );
  
      } catch (error) {
        console.error(
          "Error loading calendar:",
          error
        );
  
        setError(
          "Unable to load hall calendar."
        );
  
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };
  
  
    /*
     * Initial load
     */
    useEffect(() => {
      fetchData();
    }, []);
  
  
    /*
     * Manual refresh
     */
    const handleRefresh =
      async () => {
        setRefreshing(true);
  
        await fetchData();
      };
  
  
    /*
     * Active halls only
     */
    const activeHalls =
      useMemo(() => {
        return halls
          .filter(
            (hall) =>
              hall.active
          )
          .sort(
            (a, b) =>
              a.name.localeCompare(
                b.name
              )
          );
  
      }, [halls]);
  
  
    /*
     * Get hall color
     */
    const getHallColor = (
      hallName: string
    ) => {
      const hall =
        halls.find(
          (item) =>
            item.name ===
            hallName
        );
  
      return (
        hall?.color ||
        "#475569"
      );
    };
  
  
    /*
     * Convert Firestore bookings
     * into FullCalendar events
     */
    const calendarEvents =
      useMemo(() => {
        return bookings
  
          /*
           * Cancelled bookings
           * should not appear
           */
          .filter(
            (booking) =>
              booking.status !==
              "cancelled"
          )
  
          /*
           * Hall filter
           */
          .filter(
            (booking) =>
              selectedHall ===
                "all" ||
              booking.hall_name ===
                selectedHall
          )
  
          /*
           * Ignore incomplete old records
           */
          .filter(
            (booking) =>
              booking.event_date &&
              booking.event_time &&
              booking.event_end_time
          )
  
          .map(
            (booking) => ({
              id:
                booking.id,
  
              title:
                selectedHall ===
                "all"
                  ? `${booking.hall_name} • ${booking.meeting_title}`
                  : `${booking.meeting_title} • ${booking.team_name}`,
  
              start:
                `${booking.event_date}T${booking.event_time}`,
  
              end:
                `${booking.event_date}T${booking.event_end_time}`,
  
              backgroundColor:
                getHallColor(
                  booking.hall_name
                ),
  
              borderColor:
                getHallColor(
                  booking.hall_name
                ),
  
              extendedProps: {
                hall:
                  booking.hall_name,
  
                team:
                  booking.team_name,
  
                organizer:
                  booking.organizer_name,
  
                attendees:
                  booking.attendee_count,
              },
            })
          );
  
      }, [
        bookings,
        selectedHall,
        halls,
      ]);
  
  
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10">
  
        <div className="max-w-7xl mx-auto">
  
  
          {/* BACK */}
  
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-7"
          >
            <ArrowLeft className="w-4 h-4" />
  
            Back to dashboard
          </Link>
  
  
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8">
  
  
            {/* HEADER */}
  
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-7">
  
              <div className="flex items-center gap-4">
  
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
  
                  <CalendarDays className="w-6 h-6 text-white" />
  
                </div>
  
  
                <div>
  
                  <h1 className="text-2xl font-bold text-slate-900">
                    Hall Availability
                  </h1>
  
                  <p className="text-slate-500 text-sm">
                    View confirmed hall reservations by date and time.
                  </p>
  
                </div>
  
              </div>
  
  
              <div className="flex flex-wrap items-center gap-3">
  
  
                {/* HALL FILTER */}
  
                <select
                  value={
                    selectedHall
                  }
                  onChange={(e) =>
                    setSelectedHall(
                      e.target.value
                    )
                  }
                  className="border border-slate-300 rounded-xl px-4 py-3 bg-white"
                >
  
                  <option value="all">
                    All halls
                  </option>
  
  
                  {activeHalls.map(
                    (hall) => (
                      <option
                        key={
                          hall.id
                        }
                        value={
                          hall.name
                        }
                      >
                        {hall.name}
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
                  className="flex items-center gap-2 border border-slate-300 px-4 py-3 rounded-xl hover:bg-slate-50 disabled:opacity-50"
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
  
  
            {/* LEGEND */}
  
            <div className="flex flex-wrap gap-4 mb-6 text-sm">
  
              {activeHalls.map(
                (hall) => (
  
                  <div
                    key={
                      hall.id
                    }
                    className="flex items-center gap-2"
                  >
  
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor:
                          hall.color ||
                          "#475569",
                      }}
                    />
  
  
                    <span className="text-slate-600">
                      {hall.name}
                    </span>
  
                  </div>
  
                )
              )}
  
            </div>
  
  
            {/* ERROR */}
  
            {error && (
  
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5">
  
                {error}
  
              </div>
  
            )}
  
  
            {/* LOADING */}
  
            {loading ? (
  
              <div className="flex items-center justify-center py-20 gap-3 text-slate-500">
  
                <RefreshCw className="w-5 h-5 animate-spin" />
  
                Loading hall calendar...
  
              </div>
  
            ) : (
  
              <div className="w-full overflow-x-auto">
  
                <div className="min-w-[850px]">
  
  
                  <FullCalendar
                    plugins={[
                      themePlugin,
                      dayGridPlugin,
                      timeGridPlugin,
                      interactionPlugin,
                    ]}
  
                    initialView="timeGridWeek"
  
                    headerToolbar={{
                      left:
                        "prev,next today",
  
                      center:
                        "title",
  
                      right:
                        "dayGridMonth,timeGridWeek,timeGridDay",
                    }}
  
                    events={
                      calendarEvents
                    }
  
                    height={700}
  
                    nowIndicator={true}
  
                    allDaySlot={false}
  
                    slotMinTime="08:00:00"
  
                    slotMaxTime="20:00:00"
  
                    slotDuration="00:30:00"
  
                    scrollTime="09:00:00"
  
                    eventTimeFormat={{
                      hour:
                        "numeric",
  
                      minute:
                        "2-digit",
                    }}
  
                    eventClick={(info) => {
                      const props =
                        info.event.extendedProps;
  
  
                      const start =
                        info.event.start
                          ? info.event.start.toLocaleString(
                              "en-IN",
                              {
                                dateStyle:
                                  "medium",
  
                                timeStyle:
                                  "short",
                              }
                            )
                          : "";
  
  
                      const end =
                        info.event.end
                          ? info.event.end.toLocaleTimeString(
                              "en-IN",
                              {
                                hour:
                                  "numeric",
  
                                minute:
                                  "2-digit",
                              }
                            )
                          : "";
  
  
                      alert(
                        `Meeting: ${info.event.title}
  
  Hall: ${props.hall}
  
  Team: ${props.team}
  
  Organizer: ${props.organizer || "Not specified"}
  
  Attendees: ${props.attendees || "Not specified"}
  
  Start: ${start}
  
  End: ${end}`
                      );
                    }}
                  />
  
                </div>
  
              </div>
  
            )}
  
          </div>
  
        </div>
  
      </div>
    );
  }