// src/entrypoints/sidepanel/App.tsx
import { TimeEntry, ProjectInformation, EntryFormData } from '@/utils/model';
import React, { useState, useEffect, useCallback } from 'react';
import useMessenger from './hooks/useMessenger';
import { ProjectCard, TimeEntryCard } from './components/ProjectCard';
import TimeEntryDialog from './components/TimeEntryDialog';
import { MessageType, MessageReceiverTarget } from '@/utils/message-type';




function App() {
  // State management
  const [projectInfo, setProjectInfo] = useState<ProjectInformation[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<EntryFormData>({
    selectedProject: '',
    hours: '',
    description: '',
    date: new Date().toISOString().split('T')[0],  // ✅ Default to today
  });

  const { sendToActiveTab } = useMessenger((msg, sendResponse) => {
    if (msg.target === MessageReceiverTarget.POPUP) {
      switch (msg.type) {
        case MessageType.TIME_ENTRY_SAVED:
          loadTimeEntries();
          break;
        default:
          break;
      }
    }
  })

  // ✅ Memoized data loaders for performance
  const loadProjectInfo = useCallback(() => {
    setIsLoading(true);
    chrome.storage.local.get(['project_informations'], (result) => {
      setProjectInfo(result.project_informations || []);
      setIsLoading(false);
    });
  }, []);

  const loadTimeEntries = useCallback(() => {
    chrome.storage.local.get(['time_entries'], (result) => {
      setTimeEntries(result.time_entries || []);
    });
  }, []);

  const clearTimeEntry = useCallback((id: string) => {
    const updatedEntries = timeEntries.filter(entry => entry.id != id);
    setTimeEntries(updatedEntries);
    chrome.storage.local.set({ time_entries: updatedEntries });
    console.log('Time entry cleared');
  }, [timeEntries]);

  const clearAllTimeEntries = useCallback(() => {
    if (window.confirm('Are you sure you want to delete all time entries? This action cannot be undone.')) {
      setTimeEntries([]);
      chrome.storage.local.set({ time_entries: [] });
      console.log('All time entries cleared');
    }
  }, []);

  // ✅ Save time entry with selected date
  const saveTimeEntry = useCallback((entryData: Omit<TimeEntry, 'id'>) => {
    const newEntry: TimeEntry = {
      ...entryData,
      id: Date.now().toString(),
    };

    const updatedEntries = [newEntry, ...timeEntries];
    setTimeEntries(updatedEntries);
    chrome.storage.local.set({ time_entries: updatedEntries });

    // Reset form with today's date
    setFormData({
      selectedProject: '',
      hours: '',
      description: '',
      date: new Date().toISOString().split('T')[0]  // ✅ Reset to today
    });
  }, [timeEntries]);

  // Load data on mount
  useEffect(() => {
    loadProjectInfo();
    loadTimeEntries();
  }, [loadProjectInfo, loadTimeEntries]);

  const saveAllTimeEntries = () => {
    sendToActiveTab({
      type: MessageType.SAVE_ALL_TIME_ENTRIES,
      target: MessageReceiverTarget.CONTENT
    })
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Timesheet Helper</h1>
          <button
            onClick={() => setIsDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-colors flex items-center space-x-2 cursor-pointer"
          >
            <span>Add Entry</span>
          </button>
          <button
            onClick={saveAllTimeEntries}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-colors flex items-center space-x-2 ml-2 cursor-pointer"
          >
            <span>Log to pjt</span>
          </button>
        </div>

        {/* Project Information Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Project Information</h2>
            <button
              onClick={loadProjectInfo}
              disabled={isLoading}
              className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-1 px-3 rounded-lg transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Loading...' : '🔄 Refresh'}
            </button>
          </div>

          {projectInfo.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No project information available.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projectInfo.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>

        {/* Time Entries Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Time Entries</h2>
            {timeEntries.length > 0 && (
              <button
                onClick={clearAllTimeEntries}
                className="bg-red-600 hover:bg-red-700 text-white font-medium py-1 px-3 rounded-lg transition-colors flex items-center space-x-2"
              >
                <span>🗑️</span>
                <span>Clear All</span>
              </button>
            )}
          </div>

          {timeEntries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No time entries yet. Add your first entry!</p>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {timeEntries.map((entry) => (
                <TimeEntryCard key={entry.id} entry={entry} onDelete={clearTimeEntry} />
              ))}
            </div>
          )}
        </div>

        {/* Dialog */}
        <TimeEntryDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          onSave={saveTimeEntry}
          projects={projectInfo}
          formData={formData}
          onFormChange={setFormData}
        />
      </div>
    </div>
  );
}

export default App;