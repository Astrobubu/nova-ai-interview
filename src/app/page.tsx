import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-space-900">
      {/* Header */}
      <header className="border-b border-space-700">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-white">NOVA</div>
          <div className="text-sm text-space-300">by Space42</div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-6 text-white">
            AI Voice Interview Assistant
          </h1>
          <p className="text-xl text-space-200 max-w-2xl mx-auto">
            Upload your CV. Get interviewed by AI.
            Nova reviews your experience and asks the right questions.
          </p>
        </div>

        {/* How it works */}
        <div className="grid md:grid-cols-4 gap-8 mb-16">
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="font-semibold mb-2 text-white">Upload CV</h3>
            <p className="text-space-300 text-sm">
              Upload your CV so Nova can understand your background
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="font-semibold mb-2 text-white">CV Analysis</h3>
            <p className="text-space-300 text-sm">
              Nova reviews your experience, skills, and background
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="font-semibold mb-2 text-white">Voice Interview</h3>
            <p className="text-space-300 text-sm">
              Have a natural conversation with Nova about your CV
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              4
            </div>
            <h3 className="font-semibold mb-2 text-white">Get Assessed</h3>
            <p className="text-space-300 text-sm">
              Nova verifies your experience and evaluates your fit
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/interview"
            className="inline-block bg-accent text-space-900 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-emerald-400 transition-colors"
          >
            Start Voice Interview
          </Link>
          <p className="mt-4 text-space-400 text-sm">
            Powered by OpenAI Realtime API
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-space-700 mt-20">
        <div className="max-w-5xl mx-auto px-6 py-8 text-center text-space-400 text-sm">
          Built for Space42 Hackathon
        </div>
      </footer>
    </div>
  );
}
