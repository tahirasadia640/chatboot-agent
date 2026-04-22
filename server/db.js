require('dotenv').config();
const { PrismaClient } = require('@prisma/client');


const prisma = new PrismaClient();

async function testConnection() {
  try {
    await prisma.$connect(); // Connect to the database
    console.log('✅ Database connected successfully!');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
  }
}

testConnection();

module.exports = prisma;
