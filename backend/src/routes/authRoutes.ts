import express from 'express';
import { register, login, confirmEmail, resendConfirmation, forgetPassword, resetPassword } from '../controllers/AuthController';
import passport from '../config/passport';
import jwt from 'jsonwebtoken';

const router = express.Router();

// ... (Swagger comments omitted for brevity)
router.post('/register', register);
router.post('/login', login);
router.get('/confirm/:token', confirmEmail);
router.post('/resend-confirmation', resendConfirmation);
router.post('/forget-password', forgetPassword);
router.post('/reset-password/:token', resetPassword);

// OAuth Routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/login' }), (req: any, res: any) => {
  const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
  res.redirect(`${process.env.FRONTEND_URL}/auth-success?token=${token}`);
});

router.get('/outlook', passport.authenticate('windowslive', { scope: ['wl.signin', 'wl.emails'] }));

router.get('/outlook/callback', passport.authenticate('windowslive', { session: false, failureRedirect: '/login' }), (req: any, res: any) => {
  const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
  res.redirect(`${process.env.FRONTEND_URL}/auth-success?token=${token}`);
});

export default router;
