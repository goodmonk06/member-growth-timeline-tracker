export default function Home() {
  return (
    <div className="min-h-screen p-8">
      <main className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Member Growth Timeline Tracker</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          各メンバーの成長ストーリーをタイムラインで可視化し、「ビフォーアフター」を追えるグローストラッカー。
        </p>

        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Quick Links</h2>
          <ul className="space-y-2">
            <li>
              <a href="/members/demo/growth" className="text-blue-600 hover:underline dark:text-blue-400">
                View Demo Member Growth Timeline
              </a>
            </li>
            <li>
              <a href="/api/members/demo/timeline" className="text-blue-600 hover:underline dark:text-blue-400">
                API: Get Member Timeline (JSON)
              </a>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
