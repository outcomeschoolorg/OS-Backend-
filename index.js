const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require('mongoose');

dotenv.config();

const PORT = process.env.PORT || 5001;
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Render sits in front of the app
const dbUri = process.env.URI;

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
    const error = new Error("Origin not allowed");
    error.status = 403;
    return callback(error);
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options("/{*path}", cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const { rout } = require("./Router");
const { loginLimiter } = require("./MiddleWare/RateLimit");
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

  app.use(['/auth/login', '/api/auth/login'], loginLimiter);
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
    throw new Error('Missing DB connection string. Set URI in environment variables.');
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('Missing JWT_SECRET. Set it in environment variables.');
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
