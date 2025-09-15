import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  gradient?: 'primary' | 'secondary' | 'accent';
}

export function KPICard({ 
  title, 
  value, 
  change, 
  changeType = 'neutral', 
  icon: Icon,
  gradient = 'primary' 
}: KPICardProps) {
  const getChangeColor = () => {
    switch (changeType) {
      case 'positive': return 'text-success';
      case 'negative': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getGradientClass = () => {
    switch (gradient) {
      case 'secondary': return 'from-secondary/20 to-secondary/5';
      case 'accent': return 'from-accent/20 to-accent/5';
      default: return 'from-primary/20 to-primary/5';
    }
  };

  return (
    <div className="glass glass-hover hover-lift rounded-lg p-6 relative overflow-hidden group">
      {/* Background gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getGradientClass()} opacity-50 group-hover:opacity-70 transition-opacity`} />
      
      {/* Grid pattern */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          {change && (
            <span className={`text-sm font-medium ${getChangeColor()}`}>
              {change}
            </span>
          )}
        </div>
        
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-3xl font-bold tracking-tight gradient-text">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}