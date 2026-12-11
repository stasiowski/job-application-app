const mongoose = require("mongoose");

mongoose.set("strictQuery", false);

const STATUSES = ["Saved", "Applied", "Interview", "Offered", "Rejected"];

// A job application, linked to the user who owns it.
const applicationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  company: { type: String, required: true, trim: true, maxlength: 200 },
  date: { type: Date, required: true },
  status: { type: String, required: true, enum: STATUSES },
  location: { type: String, trim: true, maxlength: 200 },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

applicationSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  },
});

module.exports = mongoose.model("Application", applicationSchema);
module.exports.STATUSES = STATUSES;
