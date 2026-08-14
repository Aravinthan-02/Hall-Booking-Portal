import {
    ArrowLeft,
  } from "lucide-react";
  
  import {
    Link,
  } from "react-router-dom";
  
  import BookingsList from "../components/BookingsList";
  
  export default function BookingsPage() {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="max-w-6xl mx-auto">
  
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
  
            Back to dashboard
          </Link>
  
          <BookingsList />
        </div>
      </div>
    );
  }