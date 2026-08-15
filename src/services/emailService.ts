import emailjs from "@emailjs/browser";


const SERVICE_ID =
  import.meta.env.VITE_EMAILJS_SERVICE_ID;

const USER_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_USER_TEMPLATE_ID;

const ADMIN_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_ADMIN_TEMPLATE_ID;

const PUBLIC_KEY =
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY;


/*
 * Booking confirmation data
 */
export interface BookingEmailData {
  meeting_title: string;

  team_name: string;

  hall_name: string;

  event_date: string;

  event_time: string;

  event_end_time: string;

  organizer_name: string;

  organizer_email: string;

  attendee_count: number;

  purpose: string;
}


/*
 * Cancellation email data
 */
export interface CancellationEmailData {
  meeting_title: string;

  team_name: string;

  hall_name: string;

  event_date: string;

  event_time: string;

  event_end_time: string;

  organizer_name: string;

  organizer_email: string;

  cancel_reason: string;
}


/*
 * SEND BOOKING EMAILS
 *
 * Sends:
 *
 * 1. Confirmation email to employee
 * 2. New booking notification to admin
 */
export async function sendBookingEmails(
  booking: BookingEmailData
) {
  /*
   * Employee template parameters
   */
  const userTemplateParams = {
    to_email:
      booking.organizer_email,

    organizer_name:
      booking.organizer_name,

    organizer_email:
      booking.organizer_email,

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

    attendee_count:
      booking.attendee_count,

    purpose:
      booking.purpose,

    /*
     * Dynamic email content
     */
    email_subject:
      `Hall Booking Confirmed - ${booking.meeting_title}`,

    message_title:
      "Your hall booking has been confirmed successfully.",

    extra_message:
      `Number of Attendees: ${booking.attendee_count}

Purpose: ${booking.purpose}`,
  };


  /*
   * Admin template parameters
   */
  const adminTemplateParams = {
    organizer_name:
      booking.organizer_name,

    organizer_email:
      booking.organizer_email,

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

    attendee_count:
      booking.attendee_count,

    purpose:
      booking.purpose,
  };


  try {
    /*
     * Employee confirmation
     */
    await emailjs.send(
      SERVICE_ID,
      USER_TEMPLATE_ID,
      userTemplateParams,
      PUBLIC_KEY
    );


    /*
     * Admin notification
     */
    await emailjs.send(
      SERVICE_ID,
      ADMIN_TEMPLATE_ID,
      adminTemplateParams,
      PUBLIC_KEY
    );


    console.log(
      "Booking emails sent successfully."
    );

    return true;

  } catch (error) {

    console.error(
      "Unable to send booking emails:",
      error
    );

    return false;
  }
}


/*
 * SEND CANCELLATION EMAIL
 *
 * Uses the SAME user template.
 */
export async function sendCancellationEmail(
  booking: CancellationEmailData
) {
  const templateParams = {
    to_email:
      booking.organizer_email,

    organizer_name:
      booking.organizer_name,

    organizer_email:
      booking.organizer_email,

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


    /*
     * Dynamic content for cancellation
     */
    email_subject:
      `Hall Booking Cancelled - ${booking.meeting_title}`,

    message_title:
      "Your hall booking has been cancelled.",

    extra_message:
      `Cancellation Reason: ${booking.cancel_reason}`,
  };


  try {

    await emailjs.send(
      SERVICE_ID,
      USER_TEMPLATE_ID,
      templateParams,
      PUBLIC_KEY
    );


    console.log(
      "Cancellation email sent successfully."
    );

    return true;

  } catch (error) {

    console.error(
      "Unable to send cancellation email:",
      error
    );

    return false;
  }
}