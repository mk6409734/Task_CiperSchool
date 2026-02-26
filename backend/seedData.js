const mongoose = require('mongoose');
const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

// MongoDB Models
const Assignment = require('./models/Assignment');

// PostgreSQL Pool
const pgPool = new Pool({
  host: process.env.PG_HOST,
  port: process.env.PG_PORT,
  database: process.env.PG_DATABASE,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
});

// Sample Assignments
const sampleAssignments = [
  {
    title: 'Select All Customers',
    description: 'Write a query to retrieve all customer records',
    difficulty: 'Easy',
    question: 'Write a SQL query to select all columns from the customers table.',
    expectedOutput: 'All customer records with all columns',
    tables: [
      {
        name: 'customers',
        schema: 'customer_id (INT), name (VARCHAR), email (VARCHAR), city (VARCHAR)'
      }
    ],
    hints: [
      'Use the SELECT statement',
      'Remember to specify which table to query FROM'
    ],
    tags: ['SELECT', 'basics']
  },
  {
    title: 'Filter Customers by City',
    description: 'Retrieve customers from a specific city',
    difficulty: 'Easy',
    question: 'Write a SQL query to find all customers who live in "New York".',
    expectedOutput: 'Customers from New York',
    tables: [
      {
        name: 'customers',
        schema: 'customer_id (INT), name (VARCHAR), email (VARCHAR), city (VARCHAR)'
      }
    ],
    hints: [
      'Use the WHERE clause to filter results',
      'String comparisons should use single quotes'
    ],
    tags: ['SELECT', 'WHERE', 'basics']
  },
  {
    title: 'Join Orders with Customers',
    description: 'Combine customer and order information',
    difficulty: 'Medium',
    question: 'Write a SQL query to display customer names along with their order details. Include customer_name, order_id, and order_date.',
    expectedOutput: 'Customer names with their orders',
    tables: [
      {
        name: 'customers',
        schema: 'customer_id (INT), name (VARCHAR), email (VARCHAR), city (VARCHAR)'
      },
      {
        name: 'orders',
        schema: 'order_id (INT), customer_id (INT), order_date (DATE), total_amount (DECIMAL)'
      }
    ],
    hints: [
      'You need to JOIN two tables',
      'Think about which column connects customers and orders'
    ],
    tags: ['SELECT', 'JOIN', 'intermediate']
  },
  {
    title: 'Aggregate Function - Total Sales',
    description: 'Calculate total sales amount',
    difficulty: 'Medium',
    question: 'Write a SQL query to find the total sales amount (sum of all order amounts) from the orders table.',
    expectedOutput: 'A single row with the total sum',
    tables: [
      {
        name: 'orders',
        schema: 'order_id (INT), customer_id (INT), order_date (DATE), total_amount (DECIMAL)'
      }
    ],
    hints: [
      'Use an aggregate function to sum values',
      'The SUM() function can help here'
    ],
    tags: ['SELECT', 'aggregation', 'SUM']
  },
  {
    title: 'Group By City',
    description: 'Count customers in each city',
    difficulty: 'Medium',
    question: 'Write a SQL query to count how many customers are in each city. Display city name and customer count.',
    expectedOutput: 'City names with customer counts',
    tables: [
      {
        name: 'customers',
        schema: 'customer_id (INT), name (VARCHAR), email (VARCHAR), city (VARCHAR)'
      }
    ],
    hints: [
      'Use GROUP BY to group results by city',
      'Use COUNT() to count customers in each group'
    ],
    tags: ['SELECT', 'GROUP BY', 'COUNT', 'aggregation']
  }
];

// PostgreSQL Sample Data
const createTablesAndData = async () => {
  try {
    console.log('Creating PostgreSQL tables and inserting sample data...');

    // Create customers table
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        customer_id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        city VARCHAR(50)
      );
    `);

    // Create orders table
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id SERIAL PRIMARY KEY,
        customer_id INT REFERENCES customers(customer_id),
        order_date DATE NOT NULL,
        total_amount DECIMAL(10, 2)
      );
    `);

    // Clear existing data
    await pgPool.query('DELETE FROM orders;');
    await pgPool.query('DELETE FROM customers;');
    await pgPool.query('ALTER SEQUENCE customers_customer_id_seq RESTART WITH 1;');
    await pgPool.query('ALTER SEQUENCE orders_order_id_seq RESTART WITH 1;');

    // Insert sample customers
    const customerData = [
      ['John Doe', 'john@example.com', 'New York'],
      ['Jane Smith', 'jane@example.com', 'Los Angeles'],
      ['Bob Johnson', 'bob@example.com', 'Chicago'],
      ['Alice Williams', 'alice@example.com', 'New York'],
      ['Charlie Brown', 'charlie@example.com', 'Houston'],
      ['Diana Prince', 'diana@example.com', 'Los Angeles'],
      ['Eve Davis', 'eve@example.com', 'New York'],
      ['Frank Miller', 'frank@example.com', 'Phoenix'],
    ];

    for (const [name, email, city] of customerData) {
      await pgPool.query(
        'INSERT INTO customers (name, email, city) VALUES ($1, $2, $3)',
        [name, email, city]
      );
    }

    // Insert sample orders
    const orderData = [
      [1, '2024-01-15', 150.00],
      [1, '2024-02-20', 200.00],
      [2, '2024-01-10', 75.50],
      [3, '2024-01-25', 300.00],
      [4, '2024-02-05', 125.00],
      [5, '2024-02-15', 450.00],
      [6, '2024-01-30', 89.99],
      [7, '2024-02-10', 175.00],
    ];

    for (const [customerId, orderDate, amount] of orderData) {
      await pgPool.query(
        'INSERT INTO orders (customer_id, order_date, total_amount) VALUES ($1, $2, $3)',
        [customerId, orderDate, amount]
      );
    }

    console.log('✓ PostgreSQL tables and data created successfully');
  } catch (error) {
    console.error('Error creating PostgreSQL data:', error);
    throw error;
  }
};

// Seed MongoDB
const seedMongoDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    console.log("Mongo URI:", process.env.MONGODB_URI);
    const db = await mongoose.connect(process.env.MONGODB_URI);

    console.log('✓ Connected to MongoDB', db);

    // Clear existing assignments
    await Assignment.deleteMany({});

    // Insert sample assignments
    await Assignment.insertMany(sampleAssignments);

    console.log(`✓ Inserted ${sampleAssignments.length} sample assignments`);
  } catch (error) {
    console.error('Error seeding MongoDB:', error);
    throw error;
  }
};

// Main seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    await createTablesAndData();
    await seedMongoDB();

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nSample data created:');
    console.log('- 8 customers');
    console.log('- 8 orders');
    console.log('- 5 SQL assignments\n');

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
  } finally {
    await pgPool.end();
    await mongoose.connection.close();
    process.exit();
  }
};

// Run seeding
seedDatabase();
