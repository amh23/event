import { Request, Response } from 'express';
import Question from '../models/Question';
import { io } from '../server';

export const askQuestion = async (req: any, res: Response) => {
  try {
    const { eventId, content, isAnonymous, userName } = req.body;
    const user = req.user ? req.user.id : null;

    const question = await Question.create({
      event: eventId,
      user,
      userName: isAnonymous ? 'Anonymous' : userName || (req.user ? (req.user.userName || `${req.user.firstName} ${req.user.lastName}`) : 'Guest'),
      content,
      isAnonymous,
    });

    io.to(eventId).emit('newQuestion', question);

    res.status(201).json(question);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getQuestions = async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const questions = await Question.find({ event: eventId }).sort({ createdAt: -1 });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const voteQuestion = async (req: any, res: Response) => {
  try {
    const { questionId, voteType } = req.body; // voteType: 'up' or 'down'
    const userId = req.user ? req.user.id : req.body.participantId;

    if (!userId) {
      return res.status(400).json({ message: 'User identifier required' });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Remove existing votes from this user
    question.upvotes = question.upvotes.filter((id) => id.toString() !== userId);
    question.downvotes = question.downvotes.filter((id) => id.toString() !== userId);

    if (voteType === 'up') {
      question.upvotes.push(userId);
    } else if (voteType === 'down') {
      question.downvotes.push(userId);
    }

    await question.save();

    io.to(question.event.toString()).emit('questionVoted', {
      questionId,
      upvotes: question.upvotes.length,
      downvotes: question.downvotes.length,
    });

    res.json(question);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
