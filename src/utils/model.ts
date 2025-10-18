export interface ProjectInformation {
  id: string;
  name: string;
  code: string;
}

export interface TimeEntry {
  id?: string;
  projectId: string;
  projectName: string;
  hours: number;
  description: string;
  date: string;  // ✅ Changed from timestamp to date
}

export interface ObjectWithDate {
  date: string;
  [key: string]: any;
}

export interface EntryFormData {
  selectedProject: string;
  hours: string;
  description: string;
  date: string;
}

/**
 * Extracts unique Mondays from a list of objects containing dates.
 * For each date in the input, finds the Monday of the week that contains that date.
 * Returns an array of unique Monday dates (no duplicates).
 *
 * @param entries - Array of objects with a 'date' field
 * @returns Array of unique Monday dates in ISO format (YYYY-MM-DD)
 */
export function getUniqueMondays(entries: TimeEntry[]): string[] {
  const mondaySet = new Set<string>();

  for (const entry of entries) {
    if (!entry.date) continue;

    const date = new Date(entry.date);
    // Check if date is valid
    if (isNaN(date.getTime())) continue;

    // Get day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
    const dayOfWeek = date.getDay();
    // Calculate days to subtract to get to Monday
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    // Create Monday date
    const monday = new Date(date);
    monday.setDate(date.getDate() - daysToSubtract);

    // Format as ISO date string (YYYY-MM-DD)
    const mondayStr = monday.toISOString().split('T')[0];
    mondaySet.add(mondayStr);
  }
  return Array.from(mondaySet);
}

export interface ProjectTimeLine {
  ProjectId: number;
  ProjectRateTypeId: number;
  ProjectRoleId: number;
  ProjectTaskId?: number;
  TimecardId?: number;
  WorkMinutes?: number;
  WorkDate?: string;
  Description?: string;
  [key: string]: any;
}

/**
 * Interface for API response structure containing TimeLines
 */
export interface TimeSheetResponse {
  TimeLines?: Array<{
    TimeLines: ProjectTimeLine[];
  }>;
  [key: string]: any;
}

/**
 * Recursively searches through JSON data for all objects in TimeLines arrays
 * that contain a 'Project' property.
 *
 * @param data - JSON data to search through
 * @returns Array of all objects from TimeLines arrays that have a Project property
 */
export function extractProjectsFromTimeLines(data: any): ProjectTimeLine[] {
  const results: ProjectTimeLine[] = [];

  function searchForTimeLines(obj: any) {
    if (!obj || typeof obj !== 'object') return;

    // If this object has a TimeLines property that's an array
    if (Array.isArray(obj.TimeLines)) {
      // Check each item in the TimeLines array
      obj.TimeLines.forEach((item: any) => {
        // If the item has a Project property, add it to results
        if (item.Project != null) {
          results.push(item);
        }
        // Continue searching recursively in case there are nested TimeLines
        searchForTimeLines(item);
      });
    }

    // Recursively search through all properties
    if (Array.isArray(obj)) {
      obj.forEach(item => searchForTimeLines(item));
    } else {
      Object.values(obj).forEach(value => searchForTimeLines(value));
    }
  }

  searchForTimeLines(data);
  return results;
}

/**
 * Checks if date A is in the same week as date B.
 * A week is defined as Monday to Sunday.
 *
 * @param dateA - First date to compare
 * @param dateB - Second date to compare
 * @returns True if both dates are in the same week, false otherwise
 */
export function isDateInSameWeek(dateA: string | Date, dateB: string | Date): boolean {
  const a = new Date(dateA);
  const b = new Date(dateB);

  // Validate dates
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return false;

  // Get Monday of week for date A
  const dayOfWeekA = a.getDay();
  const daysToSubtractA = dayOfWeekA === 0 ? 6 : dayOfWeekA - 1;
  const mondayA = new Date(a);
  mondayA.setDate(a.getDate() - daysToSubtractA);
  mondayA.setHours(0, 0, 0, 0);

  // Get Monday of week for date B
  const dayOfWeekB = b.getDay();
  const daysToSubtractB = dayOfWeekB === 0 ? 6 : dayOfWeekB - 1;
  const mondayB = new Date(b);
  mondayB.setDate(b.getDate() - daysToSubtractB);
  mondayB.setHours(0, 0, 0, 0);

  // Compare if both Mondays are the same
  return mondayA.getTime() === mondayB.getTime();
}

