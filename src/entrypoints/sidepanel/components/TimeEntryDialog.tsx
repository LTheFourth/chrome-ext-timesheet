// ✅ Time Entry Dialog Component
export default function TimeEntryDialog({
    isOpen,
    onClose,
    onSave,
    projects,
    formData,
    onFormChange
}: {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: Omit<TimeEntry, 'id'>) => void;
    projects: ProjectInformation[];
    formData: EntryFormData;
    onFormChange: (data: EntryFormData) => void;
}) {
    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.selectedProject || !formData.hours || !formData.description.trim()) {
            alert('Please fill in all fields');
            return;
        }

        onSave({
            projectId: formData.selectedProject,
            projectName: projects.find(p => p.id == formData.selectedProject)?.name || '',
            hours: parseFloat(formData.hours),
            description: formData.description.trim(),
            date: formData.date,
        });
        onClose();
    };


    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md transform transition-all">
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Add Time Entry</h3>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Project Selection */}
                        <div>
                            <label htmlFor="project" className="block text-sm font-medium text-gray-700 mb-2">
                                Select Project
                            </label>
                            <select
                                id="project"
                                value={formData.selectedProject}
                                onChange={(e) => onFormChange({ ...formData, selectedProject: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                required
                            >
                                <option value="">Choose a project...</option>
                                {projects.map((project) => (
                                    <option key={project.id} value={project.id}>
                                        {project.name} ({project.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Hours Input */}
                        <div>
                            <label htmlFor="hours" className="block text-sm font-medium text-gray-700 mb-2">
                                Hours
                            </label>
                            <input
                                id="hours"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.hours}
                                onChange={(e) => onFormChange({ ...formData, hours: e.target.value })}
                                placeholder="e.g., 3.33"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                required
                            />
                        </div>

                        {/* ✅ NEW: Date Selection */}
                        <div>
                            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                                Date
                            </label>
                            <input
                                id="date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => onFormChange({ ...formData, date: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => onFormChange({ ...formData, description: e.target.value })}
                                placeholder="Describe the work done..."
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors h-20 resize-none"
                                required
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex justify-end space-x-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                            >
                                Save Entry
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};