import mongoose from 'mongoose';

const roleRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    requestedRole: { type: String, enum: ['admin'], default: 'admin' },
    reason: { type: String, trim: true, maxlength: 300, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    rejectReason: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

roleRequestSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('RoleRequest', roleRequestSchema);
