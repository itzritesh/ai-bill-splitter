import mongoose from 'mongoose';

const splitParticipantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    default: 0,
  },
  percentage: {
    type: Number,
    default: 0,
  }
}, { _id: false });

const expenseItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  assignedTo: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }]
}, { _id: false });

const expenseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Expense title is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than zero'],
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Paid By user is required'],
  },
  date: {
    type: Date,
    default: Date.now,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Food', 'Travel', 'Fuel', 'Hotel', 'Shopping', 'Medical', 'Entertainment', 'Other'],
    default: 'Other',
  },
  receiptUrl: {
    type: String, // Stored in uploads
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: [true, 'Group ID is required'],
  },
  splitType: {
    type: String,
    required: true,
    enum: ['equal', 'percentage', 'custom', 'item'],
    default: 'equal',
  },
  isSettlement: {
    type: Boolean,
    default: false,
  },
  participants: [splitParticipantSchema],
  items: [expenseItemSchema], // Details for item-wise split
}, {
  timestamps: true,
});

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
