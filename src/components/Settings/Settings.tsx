import React from 'react';
import { Settings as SettingsIcon, Calendar, Clock, Bell } from 'lucide-react';
import { CalendarConfig, ReminderSettings } from '../../types';
import './Settings.css';

interface SettingsProps {
  config: CalendarConfig;
  reminderSettings: ReminderSettings;
  onConfigChange: (config: CalendarConfig) => void;
  onReminderSettingsChange: (settings: ReminderSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  config,
  reminderSettings,
  onConfigChange,
  onReminderSettingsChange
}) => {
  const handleConfigChange = (key: keyof CalendarConfig, value: any) => {
    onConfigChange({ ...config, [key]: value });
  };

  const handleReminderChange = (key: keyof ReminderSettings, value: any) => {
    onReminderSettingsChange({ ...reminderSettings, [key]: value });
  };

  return (
    <div className="settings-panel">
      <h3>
        <SettingsIcon size={20} />
        设置
      </h3>

      {/* 日历设置 */}
      <div className="settings-section">
        <h4>
          <Calendar size={16} />
          日历显示
        </h4>
        
        <div className="setting-item">
          <label htmlFor="firstDayOfWeek">一周开始日</label>
          <select
            id="firstDayOfWeek"
            className="input"
            value={config.firstDayOfWeek}
            onChange={(e) => handleConfigChange('firstDayOfWeek', Number(e.target.value) as 0 | 1)}
          >
            <option value={1}>周一</option>
            <option value={0}>周日</option>
          </select>
        </div>

        <div className="setting-item">
          <label htmlFor="defaultView">默认视图</label>
          <select
            id="defaultView"
            className="input"
            value={config.defaultView}
            onChange={(e) => handleConfigChange('defaultView', e.target.value)}
          >
            <option value="month">月视图</option>
            <option value="week">周视图</option>
            <option value="day">日视图</option>
          </select>
        </div>

        <div className="setting-item">
          <label htmlFor="timeFormat">时间格式</label>
          <select
            id="timeFormat"
            className="input"
            value={config.timeFormat}
            onChange={(e) => handleConfigChange('timeFormat', e.target.value)}
          >
            <option value="24h">24小时制</option>
            <option value="12h">12小时制</option>
          </select>
        </div>

        <div className="setting-item checkbox-item">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={config.showWeekNumbers}
              onChange={(e) => handleConfigChange('showWeekNumbers', e.target.checked)}
            />
            <Calendar size={16} />
            显示周数
          </label>
        </div>
      </div>

      {/* 提醒设置 */}
      <div className="settings-section">
        <h4>
          <Bell size={16} />
          提醒设置
        </h4>

        <div className="setting-item checkbox-item">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={reminderSettings.enabled}
              onChange={(e) => handleReminderChange('enabled', e.target.checked)}
            />
            <Bell size={16} />
            启用提醒功能
          </label>
        </div>

        {reminderSettings.enabled && (
          <>
            <div className="setting-item checkbox-item">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={reminderSettings.sound}
                  onChange={(e) => handleReminderChange('sound', e.target.checked)}
                />
                启用提醒声音
              </label>
            </div>

            <div className="setting-item checkbox-item">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={reminderSettings.notification}
                  onChange={(e) => handleReminderChange('notification', e.target.checked)}
                />
                启用桌面通知
              </label>
            </div>

            <div className="setting-item">
              <label htmlFor="defaultMinutes">默认提醒时间</label>
              <select
                id="defaultMinutes"
                className="input"
                value={reminderSettings.defaultMinutes}
                onChange={(e) => handleReminderChange('defaultMinutes', Number(e.target.value))}
              >
                <option value={0}>准时</option>
                <option value={5}>5分钟前</option>
                <option value={10}>10分钟前</option>
                <option value={15}>15分钟前</option>
                <option value={30}>30分钟前</option>
                <option value={60}>1小时前</option>
                <option value={120}>2小时前</option>
                <option value={1440}>1天前</option>
              </select>
            </div>
          </>
        )}
      </div>

      {/* 关于信息 */}
      <div className="settings-section">
        <h4>关于</h4>
        <div className="about-info">
          <p><strong>智能日历应用</strong></p>
          <p>版本: 1.0.0</p>
          <p>一个功能完整的日历应用，支持日程管理、提醒、导入导出等功能。</p>
          
          <div className="features-list">
            <h5>主要功能：</h5>
            <ul>
              <li>多视图显示（月、周、日）</li>
              <li>日程添加、编辑、删除</li>
              <li>智能提醒功能</li>
              <li>事件导入导出</li>
              <li>重复事件支持</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};