import { Response, NextFunction } from 'express';
import Event from '../models/Event';

// Check global role (e.g., 'superadmin')
export const requireRole = (role: 'superadmin' | 'user') => {
  return (req: any, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === role) {
      next();
    } else {
      res.status(403).json({ message: 'Access denied: Insufficient global permissions' });
    }
  };
};

// Check event-level permissions (Host/Co-host)
export const isEventAdmin = async (req: any, res: Response, next: NextFunction) => {
  try {
    const eventId = req.params.eventId || req.body.eventId;
    if (!eventId) {
      return res.status(400).json({ message: 'Event ID required' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const isHost = event.host.toString() === req.user.id;
    const isCoHost = event.coHosts.includes(req.user.id);

    if (isHost || isCoHost || req.user.role === 'superadmin') {
      next();
    } else {
      res.status(403).json({ message: 'Access denied: Not authorized for this event' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
