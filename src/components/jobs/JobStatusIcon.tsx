import { Check, LoaderCircle, X } from 'lucide-react';

interface JobStatusIconProps {
  status: string;
}

export default function JobStatusIcon({ status }: JobStatusIconProps) {
  if (['done'].includes(status.toLowerCase())) return <Check size={15} />;
  if (['failed', 'cancelled'].includes(status.toLowerCase()))
    return <X size={15} />;
  return <LoaderCircle className="spin" size={15} />;
}
