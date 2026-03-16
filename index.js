const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require('mongoose');

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();
const dbUri = process.env.URI || process.env.MONGODB_URI;

// Middlewares
app.use(cors({ origin: "*" }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const { rout } = require("./Router");
app.use("/", rout);

// Test route
app.get('/', (req, res) => {
   res.send("hello world");
});

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

const mountPreworkRoutes = async () => {
  const [
    { default: authRoutes },
    { default: assessmentRoutes },
    { default: adminRoutes },
    { notFound, errorHandler }
  ] = await Promise.all([
    import('./preworkBackend/src/routes/authRoutes.js'),
    import('./preworkBackend/src/routes/assessmentRoutes.js'),
    import('./preworkBackend/src/routes/adminRoutes.js'),
    import('./preworkBackend/src/middleware/errorMiddleware.js')
  ]);

  app.use('/auth', authRoutes);
  app.use('/api/auth', authRoutes);

  app.use('/assessment', assessmentRoutes);
  app.use('/api/assessment', assessmentRoutes);

  app.use('/admin', adminRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);
};

// Database connection
mongoose.set('strictQuery', true);

const bootstrap = async () => {
  if (!dbUri) {
    throw new Error('Missing DB connection string. Set URI or MONGODB_URI.');
  }

  await mountPreworkRoutes();
  await mongoose.connect(dbUri);
  console.log('database is connected');

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Connected to a server running on port ${PORT}`);
  });
};

bootstrap().catch((err) => {
  console.log('Startup Error:', err.message);
  process.exit(1);
});