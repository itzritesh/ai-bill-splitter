import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Group from './models/Group.js';
import Expense from './models/Expense.js';
import Settlement from './models/Settlement.js';
import { calculateOptimizedSettlements } from './utils/settlement.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai-bill-splitter';
    console.log(`Connecting to MongoDB for seeding at: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    // Clear existing collections
    await User.deleteMany();
    await Group.deleteMany();
    await Expense.deleteMany();
    await Settlement.deleteMany();
    console.log('Cleared existing collections successfully.');

    // 1. Create Users
    console.log('Seeding mock users...');
    const users = await User.create([
      {
        name: 'Alice Cooper',
        email: 'alice@example.com',
        password: 'password123',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Aria',
        themePreference: 'dark',
      },
      {
        name: 'Bob Marley',
        email: 'bob@example.com',
        password: 'password123',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Jack',
        themePreference: 'dark',
      },
      {
        name: 'Charlie Puth',
        email: 'charlie@example.com',
        password: 'password123',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lily',
        themePreference: 'dark',
      }
    ]);

    const [alice, bob, charlie] = users;
    console.log('Seeded Users: Alice (alice@example.com), Bob (bob@example.com), Charlie (charlie@example.com). Password is: password123');

    // 2. Create Group
    console.log('Seeding mock group...');
    const group = await Group.create({
      name: 'Weekend Cabin Trip',
      description: 'Shared expenses for our snowboarding cabin getaway, food, car fuel, and dinner runs.',
      currency: 'INR',
      members: [alice._id, bob._id, charlie._id],
      creator: alice._id,
    });
    console.log(`Seeded Group: "${group.name}"`);

    // 3. Create Expenses with different split types
    console.log('Seeding mock expenses...');
    
    // Expense 1: Cabin rent paid by Alice ($300), Split equally
    const exp1 = await Expense.create({
      title: 'Cabin Rental Stay',
      description: 'A-frame cabin booking fees',
      amount: 300,
      paidBy: alice._id,
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      category: 'Hotel',
      group: group._id,
      splitType: 'equal',
      participants: [
        { user: alice._id, amount: 100, percentage: 33.33 },
        { user: bob._id, amount: 100, percentage: 33.33 },
        { user: charlie._id, amount: 100, percentage: 33.33 },
      ]
    });

    // Expense 2: Gas/fuel paid by Bob ($90), Split Custom percentage (Alice 50%, Bob 20%, Charlie 30%)
    const exp2 = await Expense.create({
      title: 'Shell Fuel Refill',
      description: 'Road trip gasoline fuel tank',
      amount: 90,
      paidBy: bob._id,
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      category: 'Fuel',
      group: group._id,
      splitType: 'percentage',
      participants: [
        { user: alice._id, amount: 45, percentage: 50 },
        { user: bob._id, amount: 18, percentage: 20 },
        { user: charlie._id, amount: 27, percentage: 30 },
      ]
    });

    // Expense 3: Groceries paid by Charlie ($150), Split Custom manual amounts (Alice $60, Bob $40, Charlie $50)
    const exp3 = await Expense.create({
      title: 'Supermarket Groceries',
      description: 'Eggs, milk, coffee, meat, and cooking oils',
      amount: 150,
      paidBy: charlie._id,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      category: 'Food',
      group: group._id,
      splitType: 'custom',
      participants: [
        { user: alice._id, amount: 60, percentage: 40 },
        { user: bob._id, amount: 40, percentage: 26.67 },
        { user: charlie._id, amount: 50, percentage: 33.33 },
      ]
    });

    // Expense 4: Dinner at restaurant paid by Alice ($120), split itemized
    // Item 1: Steak ($50) assigned to Alice and Bob (split $25 each)
    // Item 2: Wine ($40) assigned to Alice and Charlie (split $20 each)
    // Item 3: Salad ($30) assigned to Bob and Charlie (split $15 each)
    // Alice total: 25 + 20 = 45
    // Bob total: 25 + 15 = 40
    // Charlie total: 20 + 15 = 35
    const exp4 = await Expense.create({
      title: 'Mountain Side Dinner',
      description: 'Steaks, wine, and salads',
      amount: 120,
      paidBy: alice._id,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      category: 'Food',
      group: group._id,
      splitType: 'item',
      items: [
        { name: 'Ribeye Steak', price: 50, assignedTo: [alice._id, bob._id] },
        { name: 'Red Wine Bottle', price: 40, assignedTo: [alice._id, charlie._id] },
        { name: 'Caesar Salad', price: 30, assignedTo: [bob._id, charlie._id] },
      ],
      participants: [
        { user: alice._id, amount: 45, percentage: 37.5 },
        { user: bob._id, amount: 40, percentage: 33.33 },
        { user: charlie._id, amount: 35, percentage: 29.17 },
      ]
    });

    console.log('Seeded mock expenses.');

    // 4. Calculate group settlements and save
    console.log('Optimizing group settlements...');
    const allExpenses = await Expense.find({ group: group._id });
    const optimized = calculateOptimizedSettlements(group.members, allExpenses);

    const settlement = await Settlement.create({
      group: group._id,
      transactions: optimized.map(tx => ({
        from: tx.from,
        to: tx.to,
        amount: tx.amount,
        status: 'pending'
      }))
    });

    console.log(`Seeded optimized settlement matrix with ${settlement.transactions.length} pending balances.`);
    console.log('Database seeding successfully completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error.message);
    process.exit(1);
  }
};

seedData();
