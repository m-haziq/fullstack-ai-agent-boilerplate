import { createFileRoute } from '@tanstack/react-router';
import { LandingPage } from '@/components/marketing/LandingPage';
import { marketing } from '@/generated/marketing';

// Public landing page. Authenticated users get an "Open app" CTA instead of
// login/signup (handled inside LandingPage).
function Index(): React.ReactElement {
  return <LandingPage content={marketing} />;
}

export const Route = createFileRoute('/')({
  component: Index,
});
