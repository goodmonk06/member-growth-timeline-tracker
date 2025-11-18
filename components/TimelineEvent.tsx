'use client';

import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Milestone {
  id: string;
  name: string;
  descriptionMarkdown: string;
  category: string;
  key: string;
}

interface Event {
  id: string;
  ts: string;
  notesMarkdown?: string | null;
  evidenceRefJson?: string | null;
  milestone: Milestone;
}

interface TimelineEventProps {
  event: Event;
}

const categoryColors: Record<string, string> = {
  inner_work: 'bg-purple-100 text-purple-800 border-purple-300',
  skill: 'bg-blue-100 text-blue-800 border-blue-300',
  service: 'bg-green-100 text-green-800 border-green-300',
  other: 'bg-gray-100 text-gray-800 border-gray-300',
};

const categoryIcons: Record<string, string> = {
  inner_work: '🧘',
  skill: '📚',
  service: '🤝',
  other: '⭐',
};

export function TimelineEvent({ event }: TimelineEventProps) {
  const categoryColor = categoryColors[event.milestone.category] || categoryColors.other;
  const categoryIcon = categoryIcons[event.milestone.category] || categoryIcons.other;

  let evidenceRefs: any[] = [];
  if (event.evidenceRefJson) {
    try {
      evidenceRefs = JSON.parse(event.evidenceRefJson);
    } catch (e) {
      console.error('Failed to parse evidence JSON:', e);
    }
  }

  return (
    <div className="flex gap-4 pb-8 last:pb-0">
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl border-2 ${categoryColor}`}>
          {categoryIcon}
        </div>
        <div className="w-0.5 h-full bg-gray-300 dark:bg-gray-600 mt-2" />
      </div>

      {/* Event content */}
      <div className="flex-1 pb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {event.milestone.name}
              </h3>
              <span className={`inline-block mt-1 px-2 py-1 text-xs rounded-full ${categoryColor}`}>
                {event.milestone.category}
              </span>
            </div>
            <time className="text-sm text-gray-500 dark:text-gray-400">
              {format(new Date(event.ts), 'MMM dd, yyyy')}
            </time>
          </div>

          {/* Milestone description */}
          <div className="prose prose-sm dark:prose-invert max-w-none mb-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {event.milestone.descriptionMarkdown}
            </ReactMarkdown>
          </div>

          {/* Event notes */}
          {event.notesMarkdown && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-md">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Notes
              </h4>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {event.notesMarkdown}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Evidence references */}
          {evidenceRefs.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Evidence
              </h4>
              <div className="flex flex-wrap gap-2">
                {evidenceRefs.map((ref: any, idx: number) => (
                  <a
                    key={idx}
                    href={ref.url || '#'}
                    className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{ref.type}</span>
                    {ref.title && <span>: {ref.title}</span>}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
