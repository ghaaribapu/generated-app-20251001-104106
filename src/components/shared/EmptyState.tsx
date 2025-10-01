import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';
interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}
export function EmptyState({ Icon, title, description, actionText, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-lg border-2 border-dashed">
      <div className="bg-muted rounded-full p-4 mb-4">
        <Icon className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-1">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-sm">{description}</p>
      {actionText && onAction && (
        <Button onClick={onAction}>{actionText}</Button>
      )}
    </div>
  );
}