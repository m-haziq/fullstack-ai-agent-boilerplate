import { createFileRoute, redirect } from '@tanstack/react-router';
import { Signup } from '../pages/Signup';
import { useAuthStore } from '../store/authStore';

export const Route = createFileRoute('/signup')({
  beforeLoad: () => {
    // Redirect already-authenticated users to dashboard
    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated()) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: Signup,
});
