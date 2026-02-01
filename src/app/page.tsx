import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-space-900">
      {/* Header */}
      <header className="border-b border-space-700">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold text-white">NOVA</div>
            <div className="text-xs text-space-400 border-l border-space-600 pl-3">AI Interviewer</div>
          </div>
          <div className="text-sm text-accent font-medium">Space42</div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1 bg-accent/10 rounded-full text-accent text-sm mb-6">
            Powered by Space42
          </div>
          <h1 className="text-5xl font-bold mb-6 text-white">
            Meet Nova, Your AI Interviewer
          </h1>
          <p className="text-xl text-space-200 max-w-2xl mx-auto">
            Upload your CV. Have a real voice conversation.
            Nova evaluates candidates for Space42 with precision and consistency.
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
              Nova reads and understands your background
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="font-semibold mb-2 text-white">CV Analysis</h3>
            <p className="text-space-300 text-sm">
              Skills, experience, and fit for Space42 roles
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="font-semibold mb-2 text-white">Voice Interview</h3>
            <p className="text-space-300 text-sm">
              Natural conversation with Nova about your experience
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-accent text-space-900 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              4
            </div>
            <h3 className="font-semibold mb-2 text-white">Assessment</h3>
            <p className="text-space-300 text-sm">
              Detailed evaluation against Space42 standards
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/interview"
            className="inline-block bg-accent text-space-900 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-emerald-400 transition-colors"
          >
            Start Interview with Nova
          </Link>
          <p className="mt-4 text-space-400 text-sm">
            Real-time voice powered by OpenAI
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-space-700 mt-20">
        <div className="max-w-5xl mx-auto px-6 py-8 text-center text-space-400 text-sm">
          Space42 Talent Acquisition
        </div>
      </footer>
    </div>
  );
}
