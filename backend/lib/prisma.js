// Shared Prisma client singleton — avoids opening multiple DB connections
// when this module is required from multiple route files.
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
