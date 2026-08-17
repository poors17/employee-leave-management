import { CalendarDays, ChevronLeft, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Holidays.css";

function Holidays() {
  const navigate = useNavigate();

  const holidays = [
    {
      date: "January 26, 2026",
      day: "Monday",
      name: "Republic Day",
      type: "National Holiday",
    },
    {
      date: "April 14, 2026",
      day: "Tuesday",
      name: "Tamil New Year",
      type: "Festival Holiday",
    },
    {
      date: "May 1, 2026",
      day: "Friday",
      name: "Labour Day",
      type: "National Holiday",
    },
    {
      date: "August 15, 2026",
      day: "Saturday",
      name: "Independence Day",
      type: "National Holiday",
    },
    {
      date: "September 4, 2026",
      day: "Friday",
      name: "Vinayagar Chaturthi",
      type: "Festival Holiday",
    },
    {
      date: "October 2, 2026",
      day: "Friday",
      name: "Gandhi Jayanti",
      type: "National Holiday",
    },
    {
      date: "October 20, 2026",
      day: "Tuesday",
      name: "Dussehra",
      type: "Festival Holiday",
    },
    {
      date: "November 9, 2026",
      day: "Monday",
      name: "Diwali",
      type: "Festival Holiday",
    },
    {
      date: "December 25, 2026",
      day: "Friday",
      name: "Christmas",
      type: "Festival Holiday",
    },
  ];

  return (
    <div className="holidays-page">

      {/* HEADER */}
      <div className="holidays-header">

        <div className="holidays-title-section">

          <button
            className="back-button"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft size={22} />
          </button>

          <div>
            <h1>Holidays</h1>
            <p>View company holidays.</p>
          </div>

        </div>

        <div className="year-badge">
          2026
        </div>

      </div>


      {/* HERO CARD */}
      <div className="holiday-summary-card">

        <div className="summary-calendar-icon">
          <CalendarDays size={26} />
        </div>

        <div>
          <h2>Company Holidays</h2>

          <p>
            Official company holidays for the year 2026.
          </p>
        </div>

        <div className="holiday-count">
          <strong>{holidays.length}</strong>
          <span>Holidays</span>
        </div>

      </div>


      {/* HOLIDAY LIST */}
      <div className="holiday-list-card">

        <div className="holiday-list-header">

          <div>
            <h2>Holiday Calendar</h2>

            <p>
              Company holidays and important observances
            </p>
          </div>

          <div className="location-label">
            <MapPin size={16} />
            India
          </div>

        </div>


        <div className="holiday-list">

          {holidays.map((holiday, index) => (

            <div
              className="holiday-item"
              key={index}
            >

              {/* DATE */}
              <div className="holiday-date">

                <span className="holiday-month">
                  {holiday.date.split(" ")[0]}
                </span>

                <strong>
                  {holiday.date.split(" ")[1].replace(",", "")}
                </strong>

              </div>


              {/* INFO */}
              <div className="holiday-info">

                <h3>
                  {holiday.name}
                </h3>

                <p>
                  {holiday.day}
                </p>

              </div>


              {/* TYPE */}
              <div
                className={
                  holiday.type === "National Holiday"
                    ? "holiday-type national"
                    : "holiday-type festival"
                }
              >
                {holiday.type}
              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default Holidays;