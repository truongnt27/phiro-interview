import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { BUTTON_DEFAULT_VARIANTS, BUTTON_VARIANTS } from '../../constants';
import { cn } from '../../helpers';

const buttonVariants = cva(
  'ui-button inline-flex items-center justify-center gap-2',
  {
    variants: BUTTON_VARIANTS,
    defaultVariants: BUTTON_DEFAULT_VARIANTS,
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : 'button';
  return (
    <Component
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
