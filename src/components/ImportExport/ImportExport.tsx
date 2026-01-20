import React, { useState, useRef } from 'react';
import { Download, Upload, FileText, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { CalendarEvent } from '../../types';
import { generateICalendar, parseICalendar, exportToJSON, importFromJSON } from '../../utils/icalUtils';
import './ImportExport.css';

interface ImportExportProps {
  events: CalendarEvent[];
  onImport: (events: CalendarEvent[]) => void;
  onExport?: () => void;
}

type ExportFormat = 'ical' | 'json';
type ImportStatus = 'idle' | 'success' | 'error';

export const ImportExport: React.FC<ImportExportProps> = ({
  events,
  onImport,
  onExport
}) => {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('ical');
  const [importStatus, setImportStatus] = useState<ImportStatus>('idle');
  const [importMessage, setImportMessage] = useState('');
  const [importedCount, setImportedCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 导出事件
  const handleExport = () => {
    if (events.length === 0) {
      alert('没有可导出的事件');
      return;
    }

    try {
      let content: string;
      let filename: string;
      let mimeType: string;

      if (exportFormat === 'ical') {
        content = generateICalendar(events);
        filename = `calendar-events-${new Date().toISOString().split('T')[0]}.ics`;
        mimeType = 'text/calendar';
      } else {
        content = exportToJSON(events);
        filename = `calendar-events-${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
      }

      // 创建下载链接
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      onExport?.();
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败: ' + (error as Error).message);
    }
  };

  // 处理文件选择
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        handleImport(content, file.name);
      }
    };
    reader.readAsText(file);
  };

  // 导入事件
  const handleImport = (content: string, filename: string) => {
    try {
      let importedEvents: CalendarEvent[];

      if (filename.endsWith('.ics')) {
        importedEvents = parseICalendar(content);
      } else if (filename.endsWith('.json')) {
        importedEvents = importFromJSON(content);
      } else {
        throw new Error('不支持的文件格式。请选择 .ics 或 .json 文件。');
      }

      if (importedEvents.length === 0) {
        throw new Error('文件中没有找到有效的事件数据。');
      }

      onImport(importedEvents);
      setImportedCount(importedEvents.length);
      setImportStatus('success');
      setImportMessage(`成功导入 ${importedEvents.length} 个事件`);

      // 3秒后清除状态
      setTimeout(() => {
        setImportStatus('idle');
        setImportMessage('');
        setImportedCount(0);
      }, 3000);

    } catch (error) {
      console.error('导入失败:', error);
      setImportStatus('error');
      setImportMessage((error as Error).message);

      // 5秒后清除错误状态
      setTimeout(() => {
        setImportStatus('idle');
        setImportMessage('');
      }, 5000);
    }

    // 清除文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 触发文件选择
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="import-export-panel">
      <h3>导入导出</h3>
      
      {/* 导出部分 */}
      <div className="export-section">
        <h4>
          <Download size={16} />
          导出事件
        </h4>
        
        <div className="format-selector">
          <label className="format-option">
            <input
              type="radio"
              name="exportFormat"
              value="ical"
              checked={exportFormat === 'ical'}
              onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
            />
            <Calendar size={16} />
            <span>iCalendar (.ics)</span>
            <small>标准日历格式，兼容大多数日历应用</small>
          </label>
          
          <label className="format-option">
            <input
              type="radio"
              name="exportFormat"
              value="json"
              checked={exportFormat === 'json'}
              onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
            />
            <FileText size={16} />
            <span>JSON (.json)</span>
            <small>包含完整数据的 JSON 格式</small>
          </label>
        </div>
        
        <button 
          className="btn btn-primary export-btn"
          onClick={handleExport}
          disabled={events.length === 0}
        >
          <Download size={16} />
          导出 {events.length} 个事件
        </button>
      </div>

      {/* 导入部分 */}
      <div className="import-section">
        <h4>
          <Upload size={16} />
          导入事件
        </h4>
        
        <div className="import-info">
          <p>支持导入以下格式的文件：</p>
          <ul>
            <li><strong>.ics</strong> - iCalendar 格式</li>
            <li><strong>.json</strong> - JSON 格式</li>
          </ul>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".ics,.json"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        <button 
          className="btn btn-outline import-btn"
          onClick={triggerFileSelect}
        >
          <Upload size={16} />
          选择文件导入
        </button>
        
        {/* 导入状态 */}
        {importStatus !== 'idle' && (
          <div className={`import-status ${importStatus}`}>
            {importStatus === 'success' ? (
              <CheckCircle size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{importMessage}</span>
          </div>
        )}
      </div>

      {/* 使用说明 */}
      <div className="usage-tips">
        <h4>使用说明</h4>
        <ul>
          <li>导出的 .ics 文件可以导入到 Google 日历、Outlook 等应用</li>
          <li>JSON 格式保留了所有自定义数据，适合在同类应用间迁移</li>
          <li>导入时会保留原有事件，不会覆盖现有数据</li>
          <li>重复事件会根据规则自动生成</li>
        </ul>
      </div>
    </div>
  );
};