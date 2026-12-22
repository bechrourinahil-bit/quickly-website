import React from 'react';
import {
  Share2,
  FileText,
  CheckSquare,
  Calculator,
  Palette,
  UserCircle2,
  AtSign,
  Hash,
  Clapperboard,
  MessageSquareText,
  AlignLeft,
  Briefcase,
  MailOpen,
  FileSignature,
  ListChecks,
  ShoppingCart,
  CalendarDays,
  Timer,
  Hourglass,
  Target,
  Percent,
  ArrowLeftRight,
  Clock,
  Wallet,
  Compass,
  Quote,
  Pipette,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Share2,
  FileText,
  CheckSquare,
  Calculator,
  Palette,
  UserCircle2,
  AtSign,
  Hash,
  Clapperboard,
  MessageSquareText,
  AlignLeft,
  Briefcase,
  MailOpen,
  FileSignature,
  ListChecks,
  ShoppingCart,
  CalendarDays,
  Timer,
  Hourglass,
  Target,
  Percent,
  ArrowLeftRight,
  Clock,
  Wallet,
  Compass,
  Quote,
  Pipette,
  ShieldCheck,
};

interface ToolIconProps {
  name: string;
  className?: string;
}

export const ToolIcon: React.FC<ToolIconProps> = ({ name, className = 'w-4 h-4' }) => {
  const Icon = ICON_MAP[name] || Wrench;
  return <Icon className={className} />;
};
