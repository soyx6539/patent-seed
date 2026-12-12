import { CalendarClock, CircleHelp, Home, PencilLine, Settings } from 'lucide-react';
import type { AppView } from '@/lib/views';
export const NAV_ITEMS: { view: AppView; label: string; icon: typeof Home }[] = [
  { view: 'home', label: '홈', icon: Home },
  { view: 'work', label: '작업', icon: PencilLine },
  { view: 'scheduler', label: '스케줄러', icon: CalendarClock },
  { view: 'help', label: '도움말', icon: CircleHelp },
  { view: 'settings', label: '설정', icon: Settings },
];
