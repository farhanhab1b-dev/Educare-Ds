const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // last editor
    childId: { type: String, required: true, index: true }, // child User _id (string)
    title: { type: String, required: true },
    icon: { type: String, default: '📌' },
    time: { type: String, default: 'Any time' },
    completed: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ScheduleItem', scheduleItemSchema);
