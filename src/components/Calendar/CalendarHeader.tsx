import React from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, Grid3X3 } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { ViewType } from '../../types';

interface CalendarHeaderProps {
  currentDate: Date;
  viewType: ViewType;
  onDateChange: (date: Date) => void;
  onViewChange: (view: ViewType) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentDate,
  viewType,
  onDateChange,
  onViewChange,
  onPrevious,
  onNext,
  onToday
}) => {
  const getHeaderTitle = () => {
    switch (viewType) {
      case 'month':
        return formatDate(currentDate, 'yyyy年MM月');
      case 'week':
        return `${formatDate(currentDate, 'yyyy年MM月dd日')} 周`;
      case 'day':
        return formatDate(currentDate, 'yyyy年MM月dd日 EEEE');
      default:
        return '';
    }
  };

  const viewIcons = {
    month: Grid3X3,
    week: Calendar,
    day: Clock
  };

  return (
    <div className="calendar-header">
      <div className="header-left">
        <button className="btn btn-outline" onClick={onToday}>
          今天
        </button>
        <div className="nav-buttons">
          <button className="btn btn-outline nav-btn" onClick={onPrevious}>
            <ChevronLeft size={16} />
          </button>
          <button className="btn btn-outline nav-btn" onClick={onNext}>
            <ChevronRight size={16} />
          </button>
        </div>
        <h2 className="header-title">{getHeaderTitle()}</h2>
      </div>
      
      <div className="header-right">
        <div className="view-switcher">
          {(['month', 'week', 'day'] as ViewType[]).map((view) => {
            const Icon = viewIcons[view];
            return (
              <button
                key={view}
                className={`btn ${viewType === view ? 'btn-primary' : 'btn-outline'} view-btn`}
                onClick={() => onViewChange(view)}
              >
                <Icon size={16} />
                {view === 'month' ? '月' : view === 'week' ? '周' : '日'}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};