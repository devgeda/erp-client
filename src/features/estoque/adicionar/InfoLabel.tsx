import type { ReactElement } from 'react';
import { CircleHelp } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip.tsx';

interface InfoLabelProps {
  label: string;
  description: string;
  addon?: ReactElement;
}

export const InfoLabel = ({ label, description, addon }: InfoLabelProps) => (
  <div className={'flex items-center gap-1'}>
    <span className={'text-sm font-medium'}>{label}</span>
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type={'button'}
            aria-label={`Informações sobre ${label}`}
            className={
              'inline-flex size-5 items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground'
            }
          >
            <CircleHelp className={'size-4'} />
          </button>
        </TooltipTrigger>
        <TooltipContent className={'max-w-md'}>
          <p>{description}</p>
          {addon}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </div>
);