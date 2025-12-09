import React from 'react';
import { BedDouble, CircleHelp } from 'lucide-react';
import { cn } from '@/lib/utils';

type BedQuestionIconSize = 'small' | 'default' | 'large';

interface BedQuestionIconProps {
  size?: BedQuestionIconSize;
  className?: string;
}

interface SizeConfig {
  bed: number;
  badge: number;
  offset: {
    top: number;
    right: number;
  };
}

const BedQuestionIcon: React.FC<BedQuestionIconProps> = ({ size = 'default', className }) => {
  const sizeConfig: Record<BedQuestionIconSize, SizeConfig> = {
    small: { bed: 20, badge: 12, offset: { top: -2, right: -2 } },
    default: { bed: 32, badge: 16, offset: { top: -4, right: -4 } },
    large: { bed: 48, badge: 24, offset: { top: -6, right: -6 } },
  };

  const config = sizeConfig[size];

  return (
    <div className={cn('relative inline-flex items-center justify-center text-foreground', className)}>
      <BedDouble style={{ width: config.bed, height: config.bed }} className="text-foreground" />
      <CircleHelp
        style={{
          width: config.badge,
          height: config.badge,
          top: config.offset.top,
          right: config.offset.right,
        }}
        className="absolute rounded-full bg-background text-primary"
      />
    </div>
  );
};

export default BedQuestionIcon;
