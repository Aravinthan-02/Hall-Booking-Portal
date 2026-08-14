import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useState,
} from "react";

import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";

import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  RefreshCw,
  Users,
} from "lucide-react";

import { db } from "../lib/firebase";

import { useAuth } from "../context/AuthContext";

import {
  sendBookingEmails,
} from "../services/emailService";


interface BookingFormData {
  event_date: string;

  event_time: string;

  event_end_time: string;

  team_name: string;

  hall_name: string;

  meeting_title: string;

  purpose: string;

  organizer_name: string;

  attendee_count: string;
}


interface ExistingBooking {
  event_time: string;

  event_end_time: string;

  status?: "confirmed" | "cancelled";
}


interface Hall {
  id: string;

  name: string;

  capacity: number;

  active: boolean;

  color: string;
}


export default function BookingForm() {
  const {
    user,
    userProfile,
  } = useAuth();


  const [halls, setHalls] =
    useState<Hall[]>([]);


  const [hallsLoading, setHallsLoading] =
    useState(true);


  const [formData, setFormData] =
    useState<BookingFormData>({
      event_date: "",

      event_time: "",

      event_end_time: "",

      team_name:
        userProfile?.team || "",

      hall_name: "",

      meeting_title: "",

      purpose: "",

      organizer_name:
        userProfile?.name || "",

      attendee_count: "",
    });


  const [loading, setLoading] =
    useState(false);


  const [error, setError] =
    useState("");


  const [success, setSuccess] =
    useState(false);


  const [emailWarning, setEmailWarning] =
    useState(false);


  /*
   * Load active halls
   */
  useEffect(() => {
    const fetchHalls = async () => {
      try {
        setHallsLoading(true);


        const snapshot =
          await getDocs(
            collection(
              db,
              "halls"
            )
          );


        const data: Hall[] =
          snapshot.docs.map(
            (document) => ({
              id:
                document.id,

              ...(document.data() as Omit<
                Hall,
                "id"
              >),
            })
          );


        const activeHalls =
          data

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


        setHalls(
          activeHalls
        );

      } catch (error) {
        console.error(
          "Unable to load halls:",
          error
        );


        setError(
          "Unable to load available halls."
        );

      } finally {
        setHallsLoading(false);
      }
    };


    fetchHalls();

  }, []);


  /*
   * Keep profile fields updated
   * after AuthContext finishes loading
   */
  useEffect(() => {
    if (!userProfile) {
      return;
    }


    setFormData(
      (previous) => ({
        ...previous,

        team_name:
          previous.team_name ||
          userProfile.team ||
          "",

        organizer_name:
          previous.organizer_name ||
          userProfile.name ||
          "",
      })
    );

  }, [userProfile]);


  /*
   * Selected hall
   */
  const selectedHall =
    halls.find(
      (hall) =>
        hall.name ===
        formData.hall_name
    );


  /*
   * Form input changes
   */
  const handleChange = (
    e: ChangeEvent<
      | HTMLInputElement
      | HTMLSelectElement
      | HTMLTextAreaElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target;


    setFormData(
      (previous) => ({
        ...previous,

        [name]:
          value,
      })
    );


    /*
     * Automatically set
     * end time +1 hour
     */
    if (
      name === "event_time" &&
      !formData.event_end_time
    ) {
      const start =
        new Date(
          `2000-01-01T${value}`
        );


      start.setHours(
        start.getHours() + 1
      );


      const end =
        start
          .toTimeString()
          .slice(
            0,
            5
          );


      setFormData(
        (previous) => ({
          ...previous,

          event_time:
            value,

          event_end_time:
            end,
        })
      );
    }
  };


  /*
   * Submit
   */
  const handleSubmit = async (
    e: FormEvent
  ) => {
    e.preventDefault();


    setError("");

    setSuccess(false);

    setEmailWarning(false);


    if (!user) {
      setError(
        "You must be logged in to book a hall."
      );

      return;
    }


    /*
     * Make sure selected hall
     * still exists / active
     */
    if (!selectedHall) {
      setError(
        "Please select a valid active hall."
      );

      return;
    }


    try {
      setLoading(true);


      /*
       * Attendee validation
       */
      const attendeeCount =
        parseInt(
          formData.attendee_count
        );


      if (
        isNaN(
          attendeeCount
        ) ||
        attendeeCount <= 0
      ) {
        throw new Error(
          "Please enter a valid number of attendees."
        );
      }


      /*
       * Capacity validation
       */
      if (
        attendeeCount >
        selectedHall.capacity
      ) {
        throw new Error(
          `${selectedHall.name} has a maximum capacity of ${selectedHall.capacity} people.`
        );
      }


      /*
       * Time validation
       */
      if (
        formData.event_time >=
        formData.event_end_time
      ) {
        throw new Error(
          "End time must be later than the start time."
        );
      }


      /*
       * Date validation
       */
      const today =
        new Date();


      today.setHours(
        0,
        0,
        0,
        0
      );


      const selectedDate =
        new Date(
          `${formData.event_date}T00:00:00`
        );


      if (
        selectedDate <
        today
      ) {
        throw new Error(
          "You cannot create a booking for a past date."
        );
      }


      /*
       * Query same hall + date
       */
      const bookingQuery =
        query(
          collection(
            db,
            "bookings"
          ),

          where(
            "hall_name",
            "==",
            formData.hall_name
          ),

          where(
            "event_date",
            "==",
            formData.event_date
          )
        );


      const snapshot =
        await getDocs(
          bookingQuery
        );


      const existingBookings:
        ExistingBooking[] =
          snapshot.docs.map(
            (document) =>
              document.data() as ExistingBooking
          );


      /*
       * Conflict checking
       */
      const hasConflict =
        existingBookings.some(
          (booking) => {

            /*
             * Cancelled booking
             * should not block slot
             */
            if (
              booking.status ===
              "cancelled"
            ) {
              return false;
            }


            return !(
              formData.event_end_time <=
                booking.event_time ||

              formData.event_time >=
                booking.event_end_time
            );
          }
        );


      if (hasConflict) {
        throw new Error(
          "This hall is already booked during the selected time. Please choose another time."
        );
      }


      /*
       * Save booking
       */
      await addDoc(
        collection(
          db,
          "bookings"
        ),
        {
          event_date:
            formData.event_date,

          event_time:
            formData.event_time,

          event_end_time:
            formData.event_end_time,

          team_name:
            formData.team_name.trim(),

          hall_name:
            formData.hall_name,

          /*
           * Save hall ID too.
           * This will help us later
           * if hall name changes.
           */
          hall_id:
            selectedHall.id,

          meeting_title:
            formData.meeting_title.trim(),

          purpose:
            formData.purpose.trim(),

          organizer_name:
            formData.organizer_name.trim(),

          organizer_email:
            user.email ||
            "",

          attendee_count:
            attendeeCount,

          booked_by_uid:
            user.uid,

          booked_by_email:
            user.email ||
            "",

          status:
            "confirmed",

          created_at:
            serverTimestamp(),
        }
      );


      /*
       * Email employee + admin
       */
      const emailSent =
        await sendBookingEmails({
          meeting_title:
            formData.meeting_title.trim(),

          team_name:
            formData.team_name.trim(),

          hall_name:
            formData.hall_name,

          event_date:
            formData.event_date,

          event_time:
            formData.event_time,

          event_end_time:
            formData.event_end_time,

          organizer_name:
            formData.organizer_name.trim(),

          organizer_email:
            user.email ||
            "",

          attendee_count:
            attendeeCount,

          purpose:
            formData.purpose.trim(),
        });


      if (!emailSent) {
        setEmailWarning(
          true
        );
      }


      setSuccess(
        true
      );


      /*
       * Reset form
       */
      setFormData({
        event_date: "",

        event_time: "",

        event_end_time: "",

        team_name:
          userProfile?.team ||
          "",

        hall_name: "",

        meeting_title: "",

        purpose: "",

        organizer_name:
          userProfile?.name ||
          "",

        attendee_count: "",
      });

    } catch (error) {
      console.error(
        "Booking error:",
        error
      );


      setError(
        error instanceof Error
          ? error.message
          : "Unable to create booking."
      );

    } finally {
      setLoading(
        false
      );
    }
  };


  return (
    <div className="w-full max-w-3xl mx-auto">


      <form
        onSubmit={
          handleSubmit
        }
        className="bg-white rounded-2xl shadow-xl p-6 md:p-10"
      >


        {/* HEADER */}

        <div className="flex items-center gap-3 mb-8">

          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">

            <Calendar className="w-6 h-6 text-white" />

          </div>


          <div>

            <h2 className="text-2xl font-bold text-slate-900">
              Book a Hall
            </h2>

            <p className="text-slate-500 text-sm">
              Reserve a workspace for your team
            </p>

          </div>

        </div>


        {/* ERROR */}

        {error && (

          <div className="mb-6 flex items-start gap-3 bg-red-50 text-red-700 border border-red-200 p-4 rounded-xl">

            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />

            <span>
              {error}
            </span>

          </div>

        )}


        {/* SUCCESS */}

        {success && (

          <div className="mb-6 flex items-start gap-3 bg-green-50 text-green-700 border border-green-200 p-4 rounded-xl">

            <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />


            <div>

              <p className="font-semibold">
                Hall booked successfully!
              </p>


              {!emailWarning && (

                <p className="text-sm mt-1">
                  A confirmation email has been sent to your registered email address.
                </p>

              )}

            </div>

          </div>

        )}


        {/* EMAIL WARNING */}

        {emailWarning && (

          <div className="mb-6 flex items-start gap-3 bg-yellow-50 text-yellow-700 border border-yellow-200 p-4 rounded-xl">

            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />


            <div>

              <p className="font-semibold">
                Booking saved successfully.
              </p>

              <p className="text-sm mt-1">
                However, the email notification could not be sent.
              </p>

            </div>

          </div>

        )}


        {/* HALL LOADING */}

        {hallsLoading && (

          <div className="mb-6 flex items-center gap-3 bg-blue-50 text-blue-700 border border-blue-200 p-4 rounded-xl">

            <RefreshCw className="w-4 h-4 animate-spin" />

            Loading available halls...

          </div>

        )}


        <div className="grid md:grid-cols-2 gap-5">


          {/* DATE */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Booking Date
            </label>


            <input
              type="date"
              name="event_date"
              value={
                formData.event_date
              }
              onChange={
                handleChange
              }
              required
              min={
                new Date()
                  .toISOString()
                  .split("T")[0]
              }
              className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            />

          </div>


          {/* HALL */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Hall / Meeting Room
            </label>


            <select
              name="hall_name"
              value={
                formData.hall_name
              }
              onChange={
                handleChange
              }
              required
              disabled={
                hallsLoading
              }
              className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none bg-white disabled:bg-slate-100"
            >

              <option value="">

                {hallsLoading
                  ? "Loading halls..."
                  : halls.length === 0
                    ? "No active halls available"
                    : "Select a hall"
                }

              </option>


              {halls.map(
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
                    {" "}
                    (Capacity:{" "}
                    {hall.capacity})
                  </option>

                )
              )}

            </select>

          </div>


          {/* START */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Start Time
            </label>


            <div className="relative">

              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />


              <input
                type="time"
                name="event_time"
                value={
                  formData.event_time
                }
                onChange={
                  handleChange
                }
                required
                className="w-full border border-slate-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />

            </div>

          </div>


          {/* END */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              End Time
            </label>


            <div className="relative">

              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />


              <input
                type="time"
                name="event_end_time"
                value={
                  formData.event_end_time
                }
                onChange={
                  handleChange
                }
                required
                className="w-full border border-slate-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />

            </div>

          </div>


          {/* TEAM */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Team / Department
            </label>


            <input
              type="text"
              name="team_name"
              value={
                formData.team_name
              }
              onChange={
                handleChange
              }
              required
              placeholder="Example: Engineering"
              className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            />

          </div>


          {/* ORGANIZER */}

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Organizer
            </label>


            <input
              type="text"
              name="organizer_name"
              value={
                formData.organizer_name
              }
              onChange={
                handleChange
              }
              required
              placeholder="Organizer name"
              className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            />

          </div>


          {/* TITLE */}

          <div className="md:col-span-2">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Meeting / Event Title
            </label>


            <input
              type="text"
              name="meeting_title"
              value={
                formData.meeting_title
              }
              onChange={
                handleChange
              }
              required
              placeholder="Example: Sprint Planning"
              className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            />

          </div>


          {/* PURPOSE */}

          <div className="md:col-span-2">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Purpose
            </label>


            <textarea
              name="purpose"
              value={
                formData.purpose
              }
              onChange={
                handleChange
              }
              required
              rows={3}
              placeholder="Briefly describe the purpose of this booking"
              className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />

          </div>


          {/* ATTENDEES */}

          <div className="md:col-span-2">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Number of Attendees
            </label>


            <div className="relative">

              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />


              <input
                type="number"
                name="attendee_count"
                value={
                  formData.attendee_count
                }
                onChange={
                  handleChange
                }
                required
                min="1"
                max={
                  selectedHall?.capacity
                }
                placeholder="Expected attendees"
                className="w-full border border-slate-300 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />

            </div>


            {selectedHall && (

              <p className="text-xs text-slate-500 mt-2">

                Maximum capacity:{" "}
                {
                  selectedHall.capacity
                }{" "}
                people

              </p>

            )}

          </div>

        </div>


        {/* BUTTON */}

        <div className="mt-8">

          <button
            type="submit"
            disabled={
              loading ||
              hallsLoading ||
              halls.length === 0
            }
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-5 py-3.5 flex items-center justify-center gap-2 transition disabled:opacity-60"
          >

            <Building2 className="w-5 h-5" />


            {loading
              ? "Checking availability..."
              : "Book Hall"
            }

          </button>

        </div>

      </form>

    </div>
  );
}