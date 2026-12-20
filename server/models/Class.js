const mongoose = require('mongoose');

// A class groups children (User.classId) with the teachers/therapists who run it.
const classSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    staffIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

classSchema.index({ staffIds: 1 });

module.exports = mongoose.model('Class', classSchema);
