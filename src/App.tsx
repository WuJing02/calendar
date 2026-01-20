import { useState, useEffect } from 'react';
import { Calendar } from './components/Calendar/Calendar';
import { ReminderPanel } from './components/ReminderPanel/ReminderPanel';
import { ImportExport } from './components/ImportExport/ImportExport';
import { Settings } from './components/Settings/Settings';
import { useEvents } from './hooks/useEvents';
import { CalendarConfig, ReminderSettings, CalendarEvent } from './types';
import { Settings as SettingsIcon, Calendar as CalendarIcon, Download, Bell } from 'lucide-react';
import './App.css';

type ActiveTab = 'calendar' | 'import-export' | 'settings';

const defaultConfig: CalendarConfig = {
  firstDayOfWeek: 1,
  showLunar: false,
  showWeekNumbers: false,
  defaultView: 'month',
  timeFormat: '24h'
};

const defaultReminderSettings: ReminderSettings = {
  enabled: true,
  sound: true,
  notification: true,
  defaultMinutes: 15
};

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [config, setConfig] = useState<CalendarConfig>(defaultConfig);
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(defaultReminderSettings);
  
  const { 
    events, 
    isLoading, 
    importEvents
  } = useEvents();

  // 从localStorage加载配置
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem('calendar-config');
      if (savedConfig) {
        setConfig({ ...defaultConfig, ...JSON.parse(savedConfig) });
      }

      const savedReminderSettings = localStorage.getItem('reminder-settings');
      if (savedReminderSettings) {
        setReminderSettings({ ...defaultReminderSettings, ...JSON.parse(savedReminderSettings) });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }, []);

  // 保存配置到localStorage
  useEffect(() => {
    try {
      localStorage.setItem('calendar-config', JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save config:', error);
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem('reminder-settings', JSON.stringify(reminderSettings));
    } catch (error) {
      console.error('Failed to save reminder settings:', error);
    }
  }, [reminderSettings]);

  const handleEventClick = (_event: CalendarEvent) => {
    // 处理事件点击逻辑
  };

  const handleImport = (importedEvents: CalendarEvent[]) => {
    importEvents(importedEvents);
  };

  const handleExport = () => {
    // 导出成功
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>加载中...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* 头部导航 */}
      <header className="app-header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <CalendarIcon size={32} />
              <h1>时光笔记-智能日历</h1>
            </div>
            
            <nav className="nav-tabs">
              <button
                className={`nav-tab ${activeTab === 'calendar' ? 'active' : ''}`}
                onClick={() => setActiveTab('calendar')}
              >
                <CalendarIcon size={18} />
                日历
              </button>
              
              <button
                className={`nav-tab ${activeTab === 'import-export' ? 'active' : ''}`}
                onClick={() => setActiveTab('import-export')}
              >
                <Download size={18} />
                导入导出
              </button>
              
              <button
                className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                <SettingsIcon size={18} />
                设置
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="app-main">
        <div className="container">
          {activeTab === 'calendar' && (
            <Calendar 
              showLunar={config.showLunar}
            />
          )}
          
          {activeTab === 'import-export' && (
            <ImportExport
              events={events}
              onImport={handleImport}
              onExport={handleExport}
            />
          )}
          
          {activeTab === 'settings' && (
            <Settings
              config={config}
              reminderSettings={reminderSettings}
              onConfigChange={setConfig}
              onReminderSettingsChange={setReminderSettings}
            />
          )}
        </div>
      </main>

      {/* 提醒面板 */}
      {reminderSettings.enabled && (
        <ReminderPanel
          events={events}
          onEventClick={handleEventClick}
        />
      )}

      {/* 页脚 */}
      <footer className="app-footer">
        <div className="container">
          <div className="footer-content">
            <p>&copy; 腾讯广告-大前端菁英班个人作业</p>
            <div className="footer-stats">
              <span>{events.length} 个事件</span>
              {reminderSettings.enabled && (
                <span className="reminder-indicator">
                  <Bell size={14} />
                  提醒已启用
                </span>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;