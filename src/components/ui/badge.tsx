import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { BADGE_DEFAULT_VARIANTS, BADGE_VARIANTS } from '../../constants';
import { cn } from '../../helpers';

const badgeVariants = cva('ui-badge inline-flex items-center', {
  variants: BADGE_VARIANTS,
  defaultVariants: BADGE_DEFAULT_VARIANTS,
});

type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
