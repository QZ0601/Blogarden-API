require('dotenv').config();
const express  = require('express');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const cors     = require('cors');
const helmet   = require('helmet');
const fs       = require('fs');
const morgan   = require('morgan');
const path     = require('path');


const apiRouter      = require('./src/routes');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');
const authRoutes   = require('./src/routes/auth');

const app = express();

app.get('/', (req, res) => {
  res.send("Hello, This is IFN666 assessment2!");
});

//Additional3: Rate limiting 
// 100 requests per 15 minutes on all API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please try again later.' }
});
// 30 requests per 15 minutes on auth routes (protects login/register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: 'Too many auth attempts, please try again later.' }
});

//Additional1: Custom middleware (logging)
const accessLogStream = fs.createWriteStream(
  path.join(__dirname, 'access.log'),
  { flags: 'a' }
);

app.use(morgan('combined', { stream: accessLogStream }));

app.use((req, res, next) => {
  console.log(`Received request for route: ${req.originalUrl}`);
  next();
});

// Connect to MongoDB then start listening
main().catch(err => console.error('DB connection error:', err));
async function main() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/blogdb';
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('MongoDB connected');

  const PORT = process.env.PORT || 3009;
  app.listen(PORT, () =>
    console.log(`Server is running on http://localhost:${PORT}`)
  );
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());
//Additional2: Security (Helmet)
app.use(helmet());

app.use('/api', apiLimiter, apiRouter);

app.use('/api/auth', authLimiter, authRoutes);

// 404 + error handlers
app.use(notFound);
app.use(errorHandler);

module.exports = app;
