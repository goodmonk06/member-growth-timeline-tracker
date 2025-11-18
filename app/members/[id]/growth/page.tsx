import { TimelineEvent } from '@/components/TimelineEvent';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getMemberTimeline(memberId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/members/${memberId}/timeline`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to fetch timeline');
  }

  return res.json();
}

export default async function MemberGrowthPage({ params }: PageProps) {
  const { id: memberId } = await params;

  let timeline;
  try {
    timeline = await getMemberTimeline(memberId);
  } catch (error) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-red-800 dark:text-red-200 mb-2">
              Error Loading Timeline
            </h2>
            <p className="text-red-600 dark:text-red-300">
              Could not load timeline for member {memberId}. Make sure the database is running.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { events, summary, stats, eventsByCategory } = timeline;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Growth Timeline
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Member ID: {memberId}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 py-8">
        {/* Summary Section */}
        {summary && (
          <div className="mb-8 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
              Growth Summary
            </h2>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {summary.summaryMarkdown}
              </ReactMarkdown>
            </div>
            {summary.tagsJson && (() => {
              try {
                const tags = JSON.parse(summary.tagsJson);
                return (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {tags.map((tag: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-200 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                );
              } catch {
                return null;
              }
            })()}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
              Last updated: {new Date(summary.updatedAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.totalEvents}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Events</div>
          </div>

          {stats.categoryCounts.slice(0, 2).map((cat: any) => (
            <div
              key={cat.category}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {cat.count}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                {cat.category.replace('_', ' ')}
              </div>
            </div>
          ))}
        </div>

        {/* Timeline Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
            Timeline
          </h2>

          {events.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">
                No growth events recorded yet.
              </p>
            </div>
          ) : (
            <div className="relative">
              {events.map((event: any) => (
                <TimelineEvent key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
