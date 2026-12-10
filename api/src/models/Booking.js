const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    start_date: {
      type: Date,
      required: true,
    },

    end_date: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Confirmée", "Annulée", "En attente"],
      default: "En attente",
    },

    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
  },
  { timestamps: true }
);

// End date must be after start date
bookingSchema.pre("validate", function () {
  if (this.start_date && this.end_date && this.end_date <= this.start_date) {
    this.invalidate("end_date", "End date must be after start date");
  }
});

// Final database guard against concurrent duplicate bookings.
// The controller's overlap query handles normal overlap validation; this
// unique index adds an exact-slot guarantee for simultaneous requests.
bookingSchema.index(
  { room_id: 1, start_date: 1, end_date: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "Confirmée" },
  }
);

module.exports = mongoose.model("Booking", bookingSchema);