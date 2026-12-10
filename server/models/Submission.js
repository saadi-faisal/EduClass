const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answer: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  storageProvider: { type: String, enum: ['local', 'vercel-blob'], default: 'local' },
  storagePath: { type: String, default: '', select: false },
  fileName: { type: String, default: '' },
  submittedAt: { type: Date, default: Date.now },
  marks: { type: Number, default: null },
  feedback: { type: String, default: '' },
  status: { type: String, enum: ['submitted', 'graded'], default: 'submitted' },
});

module.exports = mongoose.model('Submission', submissionSchema);
