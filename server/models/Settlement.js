import mongoose from 'mongoose';

const settlementTransactionSchema = new mongoose.Schema({
  from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'Amount must be greater than zero'],
  },
  status: {
    type: String,
    enum: ['pending', 'settled'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Bank Transfer', 'Cash', 'Wallet', 'Other'],
    default: 'Cash',
  },
  settledAt: {
    type: Date,
  }
}, { timestamps: true });

const settlementSchema = new mongoose.Schema({
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true,
    unique: true, // Only one settlement record per group, which represents current pending state
  },
  transactions: [settlementTransactionSchema]
}, {
  timestamps: true,
});

const Settlement = mongoose.model('Settlement', settlementSchema);
export default Settlement;
