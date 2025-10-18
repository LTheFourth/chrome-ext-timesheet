
// ✅ Project Card Component
function ProjectCard({ project }: { project: ProjectInformation }) {
  return (
    <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 hover:shadow-md transition-shadow">
      <div className="font-semibold text-gray-900">{project.name}</div>
      <div className="text-sm text-gray-600">Code: {project.code}</div>
    </div>
  );
}

// ✅ Time Entry Card Component
function TimeEntryCard({ entry, onDelete }: { entry: TimeEntry, onDelete: (id: string) => void }) {
  return (
    <div className="group p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 shadow-sm hover:shadow-lg hover:from-green-100 hover:to-emerald-100 transition-all duration-300 ease-in-out">
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-3">
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 text-lg truncate">{entry.projectName}</h3>
        <p className="text-sm text-gray-600 mt-1">
          {new Date(entry.date).toLocaleDateString()} {/* Display selected date */}
        </p>
      </div>
      <div className="flex flex-col sm:items-end gap-2">
        <div className="text-xl font-bold text-green-600">{entry.hours}h</div>
        <button
          type="button"
          onClick={() => onDelete(entry.id!)}
          className="px-3 py-2 bg-red-500 hover:bg-red-600 focus:bg-red-600 focus:ring-2 focus:ring-red-300 text-white text-sm font-medium rounded-lg transition-colors duration-200 focus:outline-none self-start sm:self-auto"
          aria-label={`Delete time entry for ${entry.projectName}`}
        >
          Delete
        </button>
      </div>
    </div>
    <div className="text-sm text-gray-700 bg-white p-3 rounded-lg border border-gray-200">
      {entry.description || 'No description'}
    </div>
  </div>
);
}

export { ProjectCard, TimeEntryCard };
