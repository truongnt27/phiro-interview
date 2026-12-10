import { ArrowRight, CircleAlert } from 'lucide-react';
import { Button } from '../ui/button';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="error-state" role="alert">
      <CircleAlert size={23} />
      <div>
        <h2>We couldn't reach the archive</h2>
        <p>{message}</p>
        <Button variant="outline" onClick={onRetry}>
          Try again <ArrowRight size={15} />
        </Button>
      </div>
    </div>
  );
}
