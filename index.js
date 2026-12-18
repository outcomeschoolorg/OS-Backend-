const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require('mongoose');

dotenv.config(); // ← Move this to the top!

const PORT = process.env.PORT || 5001;
const app = express();

// Middlewares
const normalizeOrigin = (value) => {
  if (!value) return null;
  return value.trim().replace(/^['"]|['"]$/g, "").replace(/\/$/, "");
};

const allowedOrigins = [
  normalizeOrigin(process.env.CLIENT_URL),
  normalizeOrigin(process.env.FRONTEND_URL),
  normalizeOrigin(process.env.FrontendUrl),
  "http://localhost:5173",
].filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options("/{*path}", cors(corsOptions));

app.use(express.json());                    // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse ormData & URL-encoded bodies ← This fixes your error!

// Remove body-parser completely — not needed anymore

// Routes
const { rout } = require("./Router"); // Make sure this file exports 'rout' correctly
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
    { notFound, errorHandler },
  ] = await Promise.all([
    import('./preworkBackend/src/routes/authRoutes.js'),
    import('./preworkBackend/src/routes/assessmentRoutes.js'),
    import('./preworkBackend/src/routes/adminRoutes.js'),
    import('./preworkBackend/src/middleware/errorMiddleware.js'),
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
  const dbUri = process.env.URI;
  if (!dbUri) {
    throw new Error('Missing DB connection string. Set URI in environment variables.');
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
