import { Router } from 'express';
import authApi from '../api/auth';

const router = Router();

router.post('/login', authApi.login);
router.post('/signup', authApi.signup);

export default router;
