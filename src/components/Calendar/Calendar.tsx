import React, { useState } from 'react';
import { CalendarHeader } from './CalendarHeader';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import { DayView } from './DayView';
import { EventModal } from '../EventModal/EventModal';
import { EventDetail } from '../EventDetail/EventDetail';
import { ViewType, CalendarEvent } from '../../types';
import { navigateDate } from '../../utils/dateUtils';
import { useEvents } from '../../hooks/useEvents';
import './Calendar.css';
import '../EventModal/EventModal.css';

interface CalendarProps {
  showLunar?: boolean;
}

export const Calendar: React.FC<CalendarProps> = ({ showLunar = false }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>('month');
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isEventDetailOpen, setIsEventDetailOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent>();
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent>();

  const { 
    events, 
    addEvent, 
    updateEvent, 
    deleteEvent, 
    getEventsInRange 
  } = useEvents();

  // 获取当前视图的日期范围
  const getViewDateRange = () => {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endDate = new Date(today.getFullYear(), today.getMonth() + 2, 0);
    return { startDate, endDate };
  };

  const { startDate, endDate } = getViewDateRange();
  const visibleEvents = getEventsInRange(startDate, endDate);

  // 导航处理
  const handlePrevious = () => {
    setCurrentDate(prev => navigateDate(prev, 'prev', viewType));
  };

  const handleNext = () => {
    setCurrentDate(prev => navigateDate(prev, 'next', viewType));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // 日期点击处理
  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setEditingEvent(undefined);
    setIsEventModalOpen(true);
  };

  // 事件点击处理
  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsEventDetailOpen(true);
  };

  // 事件保存处理
  const handleEventSave = (eventData: Omit<CalendarEvent, 'id'>) => {
    if (editingEvent) {
      updateEvent(editingEvent.id, eventData);
    } else {
      addEvent(eventData);
    }
    setIsEventModalOpen(false);
    setEditingEvent(undefined);
  };

  // 事件删除处理
  const handleEventDelete = (eventId: string) => {
    deleteEvent(eventId);
    setIsEventDetailOpen(false);
    setSelectedEvent(undefined);
  };

  // 编辑事件处理
  const handleEventEdit = (event: CalendarEvent) => {
    setEditingEvent(event);
    setSelectedDate(event.startDate);
    setIsEventDetailOpen(false);
    setIsEventModalOpen(true);
  };

  // 渲染当前视图
  const renderCurrentView = () => {
    const commonProps = {
      currentDate,
      events: visibleEvents,
      selectedDate,
      onEventClick: handleEventClick
    };

    switch (viewType) {
      case 'month':
        return (
          <MonthView
            {...commonProps}
            onDateClick={handleDateClick}
          />
        );
      case 'week':
        return (
          <WeekView
            {...commonProps}
            onDateClick={handleDateClick}
          />
        );
      case 'day':
        return (
          <DayView
            {...commonProps}
            onTimeSlotClick={handleDateClick}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="calendar-container">
      <CalendarHeader
        currentDate={currentDate}
        viewType={viewType}
        onDateChange={setCurrentDate}
        onViewChange={setViewType}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onToday={handleToday}
      />
      
      {renderCurrentView()}

      {/* 事件编辑模态框 */}
      <EventModal
        isOpen={isEventModalOpen}
        event={editingEvent}
        selectedDate={selectedDate}
        onClose={() => {
          setIsEventModalOpen(false);
          setEditingEvent(undefined);
        }}
        onSave={handleEventSave}
        onDelete={editingEvent ? handleEventDelete : undefined}
      />

      {/* 事件详情模态框 */}
      {selectedEvent && (
        <EventDetail
          isOpen={isEventDetailOpen}
          event={selectedEvent}
          onClose={() => {
            setIsEventDetailOpen(false);
            setSelectedEvent(undefined);
          }}
          onEdit={handleEventEdit}
          onDelete={handleEventDelete}
        />
      )}
    </div>
  );
};