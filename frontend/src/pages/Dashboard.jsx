import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import { getUserData, logoutUser } from "../utils/auth";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUserData();

  const [date, setDate] = useState("");
  const [seats, setSeats] = useState([]);
  const [mySeat, setMySeat] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!user) navigate("/");
  }, []);

  const fetchAll = async (selectedDate) => {
    try {
      const [seatRes, myRes] = await Promise.all([
        axiosInstance.get(`/bookings/available/${selectedDate}`),
        axiosInstance.get(`/bookings/my/${selectedDate}`),
      ]);

      setSeats(seatRes.data);
      setMySeat(myRes.data);
    } catch (error) {
      setMessage("Failed to load seat data");
    }
  };

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setDate(selectedDate);
    setMessage(null);
    fetchAll(selectedDate);
  };

  const handleBook = async (seatNumber) => {
    if (!date) {
      setMessage("Please select a date first");
      return;
    }

    if (mySeat) {
      setMessage("You have already booked a seat. Release first.");
      return;
    }

    try {
      await axiosInstance.post("/bookings/book", {
        seatNumber,
        date,
      });

      setMessage("Seat booked successfully");
      fetchAll(date);
    } catch (error) {
      setMessage(error.response?.data?.message || "Booking failed");
    }
  };

  const handleRelease = async () => {
    if (!window.confirm("Are you sure you want to release your seat?")) return;

    try {
      await axiosInstance.post("/bookings/release", {
        seatNumber: mySeat.seatNumber,
        date,
      });

      setMessage("Seat released successfully");
      fetchAll(date);
    } catch (error) {
      setMessage(error.response?.data?.message || "Release failed");
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/");
  };

  const totalSeats = seats.length;
  const bookedCount = seats.filter((s) => s.isBooked).length;
  const availableCount = seats.filter(
    (s) => !s.isBooked && s.isClickable
  ).length;
  const notAllowedCount = seats.filter(
    (s) => !s.isClickable && !s.isBooked
  ).length;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Welcome {user?.name} (Bench {user?.bench})
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* MESSAGE BANNER */}
      {message && (
        <div className="mb-4 p-3 rounded bg-blue-100 text-blue-800 font-medium">
          {message}
        </div>
      )}

      {/* DATE + MY SEAT */}
      <div className="flex gap-6 items-center mb-6">
        <input
          type="date"
          className="border p-2 rounded"
          value={date}
          onChange={handleDateChange}
          min={new Date().toISOString().split("T")[0]}
        />

        {mySeat && (
          <div className="flex items-center gap-3">
            <span className="font-semibold text-purple-700">
              My Seat: {mySeat.seatNumber}
            </span>
            <button
              onClick={handleRelease}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Release
            </button>
          </div>
        )}
      </div>

      {/* SUMMARY */}
      {seats.length > 0 && (
        <div className="bg-white p-4 rounded shadow mb-6 grid grid-cols-4 gap-4 text-sm">
          <div>Total: {totalSeats}</div>
          <div>Booked: {bookedCount}</div>
          <div>Available: {availableCount}</div>
          <div>Not Allowed: {notAllowedCount}</div>
        </div>
      )}

      {/* LEGEND */}
      <div className="flex gap-6 mb-6 text-sm items-center flex-wrap">
        <Legend color="bg-green-500" text="Designated Available" />
        <Legend color="bg-yellow-400" text="Floater Seat" />
        <Legend color="bg-red-500" text="Booked" />
        <Legend color="bg-purple-600" text="My Seat" />
        <Legend color="bg-gray-400" text="Not Allowed" />
      </div>

      {/* SEAT GRID */}
      <div className="grid grid-cols-10 gap-3">
        {seats.map((seat) => {
          const isMine =
            mySeat && mySeat.seatNumber === seat.seatNumber;

          return (
            <div
              key={seat.seatNumber}
              title={
                isMine
                  ? "Your Seat"
                  : seat.isBooked
                  ? "Booked by another user"
                  : seat.isClickable
                  ? "Click to Book"
                  : "Not allowed for your bench"
              }
              onClick={() =>
                seat.isClickable && !mySeat && handleBook(seat.seatNumber)
              }
              className={`p-4 text-center rounded transition font-semibold
                ${
                  isMine
                    ? "bg-purple-600 text-white"
                    : seat.isBooked
                    ? "bg-red-500 text-white cursor-not-allowed"
                    : seat.isClickable
                    ? seat.type === "floater"
                      ? "bg-yellow-400 cursor-pointer hover:scale-105"
                      : "bg-green-500 text-white cursor-pointer hover:scale-105"
                    : "bg-gray-400 cursor-not-allowed"
                }
              `}
            >
              {seat.seatNumber}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Small Legend Component */
function Legend({ color, text }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-4 h-4 rounded ${color}`}></div>
      <span>{text}</span>
    </div>
  );
}