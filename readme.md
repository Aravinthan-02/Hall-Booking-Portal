# Hall Booking Portal

A role-based hall and meeting-room booking portal for teams within a company. Built with **React, TypeScript, Firebase, FullCalendar, EmailJS, Tailwind CSS, and Vercel**.

## Features

- Employee registration and login with Firebase Authentication
- Admin and user role-based access
- Book halls by date and time
- Prevent overlapping bookings for the same hall
- Hall capacity validation
- Month, Week, and Day availability calendar
- Admin dashboard with booking statistics
- Add, edit, enable, disable, and manage halls
- Cancel bookings with a cancellation reason
- Email notifications for booking and cancellation
- Responsive interface for desktop and mobile

## Tech Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS  
**Backend/Database:** Firebase Authentication, Cloud Firestore  
**Calendar:** FullCalendar  
**Email:** EmailJS  
**Deployment:** Vercel  
**Version Control:** Git & GitHub

## Firestore Collections

```text
users      -> employee profiles and roles
halls      -> hall name, capacity, status and calendar color
bookings   -> booking details, time slots and booking status
```

## Booking Conflict Logic

A booking is rejected when its time overlaps an existing confirmed booking for the same hall and date. Cancelled bookings no longer block the time slot.

## Run Locally

```bash
git clone YOUR_REPOSITORY_URL
cd hall-booking-portal
npm install
npm run dev
```

Create a `.env` file and add your Firebase and EmailJS `VITE_*` environment variables. Do not commit `.env` to GitHub.

## Deployment

The application is deployed using **Vercel**. Environment variables are configured in Vercel Project Settings, and the Vercel domain is added to Firebase Authentication's authorized domains.

## Project Highlights

This project demonstrates **React development, TypeScript, Firebase authentication, Firestore security, role-based authorization, booking conflict validation, calendar integration, email automation, and cloud deployment**.

## Future Improvements

Recurring bookings, approval workflows, calendar integrations, room amenities, booking reminders, audit logs, and server-side conflict validation using Firebase Cloud Functions.


Booking Portal Link : https://hall-booking-eosin.vercel.app/
