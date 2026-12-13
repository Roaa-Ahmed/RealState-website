import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"];

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const monthLabel = (date) =>
  date.toLocaleDateString("en-GB", { month: "long" });

const fullDate = (date) =>
  date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const toastOptions = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "colored",
  style: {
    borderRadius: "16px",
    fontWeight: "600",
    fontSize: "calc(14px * var(--type-scale))",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
  },
};

const Booking = ({ property = null, embedded = false }) => {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState("10:00 AM");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error("Please fill in your name, email and phone number.", toastOptions);
      return;
    }
    if (!emailOk) {
      toast.error("Please enter a valid email address.", toastOptions);
      return;
    }

    toast.success(
      `${property ? `Visit requested for ${property.title}` : "Visit requested"} on ${fullDate(
        selectedDate
      )} at ${selectedTime}. We'll contact you to confirm.`,
      toastOptions
    );

    setFormData({ fullName: "", email: "", phone: "", message: "" });
  };

  const handleAddToCalendar = () => {
    const [time, meridiem] = selectedTime.split(" ");
    const [hourText] = time.split(":");
    let hour = Number(hourText) % 12;
    if (meridiem === "PM") hour += 12;

    const start = new Date(selectedDate);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const stamp = (date) =>
      date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Hub Estate Real//Viewing//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@hubestatereal`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:Property viewing${property ? ` — ${property.title}` : ""}`,
      `DESCRIPTION:${
        property ? `${property.title} · ${property.address}` : "Property viewing"
      }`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "property-viewing.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.info(
      `Calendar file downloaded for ${fullDate(selectedDate)} at ${selectedTime}.`,
      toastOptions
    );
  };

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i += 1) days.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      days.push(new Date(year, month, day));
    }
    return days;
  }, [visibleMonth]);

  const canGoPrevious =
    visibleMonth.getFullYear() > today.getFullYear() ||
    (visibleMonth.getFullYear() === today.getFullYear() &&
      visibleMonth.getMonth() > today.getMonth());

  const shiftMonth = (delta) => {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + delta, 1)
    );
  };

  return (
    <div
      className={
        embedded
          ? "max-w-4xl mx-auto py-6"
          : "max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen"
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-2xl shadow-xl p-8"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {property ? "Book a viewing" : "Book a viewing"}
          </h2>
          <p className="text-gray-600 mt-1">
            {property
              ? `${property.title} · ${property.address}`
              : "Pick a day and time that suits you and we'll confirm by email."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Booking Form */}
          <div className="lg:col-span-2">
            {/* Time Slot Selection */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Select a Time Slot</h2>
              <div className="grid grid-cols-3 gap-4">
                {TIME_SLOTS.map((time) => (
                  <motion.button
                    key={time}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedTime(time)}
                    className={`py-3 px-4 rounded-lg border-2 transition-all duration-200 font-medium ${
                      selectedTime === time
                        ? "bg-blue-600 text-white border-blue-600 shadow-lg"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    {time}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Form Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">Your Information</h3>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="booking-fullName"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="booking-fullName"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="+20 100 000 0000"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-message"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Message (Optional)
                  </label>
                  <textarea
                    id="booking-message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    placeholder="Any special requests or questions?"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <motion.button
                    type="button"
                    onClick={handleSubmit}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 shadow-lg"
                  >
                    Confirm Booking
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleAddToCalendar}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <Plus size={16} />
                    Add to Calendar
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Section - Calendar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="bg-gray-50 rounded-xl p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">
                  {monthLabel(visibleMonth)}
                </h4>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => shiftMonth(-1)}
                    disabled={!canGoPrevious}
                    className={`p-1 rounded-full transition-colors ${
                      canGoPrevious
                        ? "text-gray-600 hover:bg-gray-200"
                        : "text-gray-300 cursor-not-allowed"
                    }`}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-sm text-gray-600">
                    {visibleMonth.getFullYear()}
                  </span>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => shiftMonth(1)}
                    className="p-1 rounded-full text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {WEEK_DAYS.map((day, index) => (
                  <div
                    key={`${day}-${index}`}
                    className="text-center text-xs font-medium text-gray-500 py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((date, index) => {
                  const isPast = date ? date < today : false;
                  const isSelected = date ? isSameDay(date, selectedDate) : false;

                  return (
                    <motion.button
                      key={date ? date.toISOString() : `empty-${index}`}
                      type="button"
                      whileHover={date && !isPast ? { scale: 1.1 } : {}}
                      whileTap={date && !isPast ? { scale: 0.9 } : {}}
                      onClick={() => date && !isPast && setSelectedDate(date)}
                      disabled={!date || isPast}
                      aria-label={date ? fullDate(date) : undefined}
                      aria-pressed={isSelected}
                      className={`
                        aspect-square rounded-full text-sm font-medium transition-all duration-200
                        ${
                          !date
                            ? "invisible"
                            : isSelected
                              ? "bg-blue-600 text-white shadow-lg"
                              : isPast
                                ? "text-gray-300 cursor-not-allowed"
                                : "text-gray-700 hover:bg-blue-100"
                        }
                      `}
                    >
                      {date ? date.getDate() : ""}
                    </motion.button>
                  );
                })}
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 p-4 bg-white rounded-lg border border-gray-200"
              >
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar size={16} />
                  <span>
                    Selected: {fullDate(selectedDate)} at {selectedTime}
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        toastStyle={{
          fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
          fontSize: "calc(14px * var(--type-scale))",
          fontWeight: "600",
          borderRadius: "16px",
          padding: "16px 20px",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 16px rgba(0, 0, 0, 0.08)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      />
    </div>
  );
};

export default Booking;
