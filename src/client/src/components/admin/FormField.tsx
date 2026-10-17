import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

interface Props {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

const FormField = ({ label, required, className, children }: Props) => (
    <div className={`space-y-1.5 ${className ?? ''}`}>
        <Label className="text-sm font-medium">
            {label} {required && <span className="text-destructive">*</span>}
        </Label>
        {children}
    </div>
);

export default FormField