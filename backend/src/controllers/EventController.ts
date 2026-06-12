import { Request, Response } from 'express';
import QRCode from 'qrcode';
import crypto from 'crypto';
import Event from '../models/Event';

export const createEvent = async (req: any, res: Response) => {
  try {
    const { title, description } = req.body;
    const host = req.user.id;

    // Generate a unique 6-digit join code
    let joinCode = '';
    let isUnique = false;
    while (!isUnique) {
      joinCode = Math.floor(100000 + Math.random() * 900000).toString();
      const existing = await Event.findOne({ joinCode });
      if (!existing) isUnique = true;
    }

    // Generate QR code (data is the join URL)
    const joinUrl = `${process.env.FRONTEND_URL}/join/${joinCode}`;
    const qrCode = await QRCode.toDataURL(joinUrl);

    const event = await Event.create({
      title,
      description,
      host,
      joinCode,
      qrCode,
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMyEvents = async (req: any, res: Response) => {
  try {
    const events = await Event.find({
      $or: [{ host: req.user.id }, { coHosts: req.user.id }],
    }).sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEventByCode = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;
    const event = await Event.findOne({ joinCode: code }).populate('host', 'userName firstName lastName');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const addCoHost = async (req: any, res: Response) => {
  try {
    const { eventId, userId } = req.body;
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.host.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only host can add co-hosts' });
    }

    if (!event.coHosts.includes(userId)) {
      event.coHosts.push(userId);
      await event.save();
    }

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
