// server.js - COMPLETE FIX
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./src/config');

// Import routes
const authRoutes = require('./src/routes/auth');
const subjectRoutes = require('./src/routes/subjects');
const materialRoutes = require('./src/routes/materials');
const studentRoutes = require('./src/routes/students');

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
  origin: config.corsOrigin,
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
app.use('/uploads', express.static(config.uploadPath));

// API Routes - SPECIFIC PATHS FIRST
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/students', studentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler - MOVED TO THE END
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.originalUrl
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

const PORT = config.port || 5000;

app.listen(PORT, () => {
  console.log(`
🚀 CampusLearn Backend Server Started Successfully!
📍 Server: http://localhost:${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📊 Health Check: http://localhost:${PORT}/api/health
📚 API Endpoints:
   POST /api/auth/register
   POST /api/auth/login
   GET /api/auth/profile
   PUT /api/auth/profile
   GET /api/subjects
   GET /api/subjects/:id
   POST /api/subjects
   PUT /api/subjects/:id
   DELETE /api/subjects/:id
   GET /api/materials
   GET /api/materials/subject/:subjectId
   POST /api/materials
   PUT /api/materials/:id
   DELETE /api/materials/:id
   GET /api/students/subjects
   POST /api/students/enroll
   POST /api/students/unenroll
⏰ Started at: ${new Date().toLocaleString()}
  `);
});