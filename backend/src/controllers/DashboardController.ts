import { Request, Response } from 'express';
import Event from '../models/Event';
import Question from '../models/Question';
import Attendance from '../models/Attendance';

export const getEventMetrics = async (req: any, res: Response) => {
  try {
    const { eventId } = req.params;
    
    const totalQuestions = await Question.countDocuments({ event: eventId });
    const answeredQuestions = await Question.countDocuments({ event: eventId, isAnswered: true });
    
    // Active attendees (those who haven't left yet in the current session)
    // For simplicity, we'll count all attendance records for this event created today
    const totalAttendees = await Attendance.countDocuments({ event: eventId });
    
    // Active participants (those who asked at least one question)
    const activeParticipants = await Question.distinct('user', { event: eventId });
    const activeAnonymousParticipants = await Question.distinct('userName', { event: eventId, isAnonymous: true });

    res.json({
      totalQuestions,
      answeredQuestions,
      totalAttendees,
      activeParticipantsCount: activeParticipants.length + activeAnonymousParticipants.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
