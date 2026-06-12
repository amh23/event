import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes';
import eventRoutes from './routes/eventRoutes';
import qaRoutes from './routes/qaRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import passport from './config/passport';
import Attendance from './models/Attendance';

dotenv.config();

const app = express();
const httpServer = createServer(app);
export const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Event-App API',
      version: '1.0.0',
      description: 'API documentation for the Event-App',
    },
    servers: [
      {
        url: 'http://localhost:5000',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/qa', qaRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('joinEvent', async ({ eventId, userId, participantId }) => {
    socket.join(eventId);
    
    // Track attendance
    try {
      await Attendance.create({
        event: eventId,
        participantId: userId || participantId || socket.id,
        isRegistered: !!userId,
        user: userId,
      });

      // Notify host/co-hosts of new attendee
      const attendeeCount = await Attendance.countDocuments({ event: eventId, leftAt: { $exists: false } });
      io.to(eventId).emit('attendeeUpdate', { count: attendeeCount });
    } catch (err) {
      console.error('Error tracking attendance:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-app';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Swagger UI available at http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });
