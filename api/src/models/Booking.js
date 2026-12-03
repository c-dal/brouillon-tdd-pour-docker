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

module.exports = mongoose.model("Booking", bookingSchema);