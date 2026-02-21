import { Settings, AlertCircle } from 'lucide-react'

const SetupPage = () => {
  return (
    <div className="min-h-screen bg-background-light flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
            <AlertCircle className="text-amber-500" size={32} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-2">Setup Required</h1>
          <p className="text-slate-600 mb-6">
            PhysioLink BD needs to be connected to Supabase to work properly.
          </p>

          <div className="bg-amber-50 rounded-xl p-4 text-left mb-6">
            <h2 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
              <Settings size={18} />
              Quick Setup Steps:
            </h2>
            <ol className="text-sm text-amber-700 space-y-2 list-decimal list-inside">
              <li>Go to <a href="https://supabase.com" target="_blank" rel="noopener" className="underline font-medium">supabase.com</a> and create a free account</li>
              <li>Create a new project (choose Singapore region)</li>
              <li>Go to Settings → API and copy your URL and anon key</li>
              <li>Create a <code className="bg-amber-100 px-1 rounded">.env.local</code> file in the project folder:</li>
            </ol>
            <pre className="mt-3 p-3 bg-amber-100 rounded text-xs overflow-x-auto">
              VITE_SUPABASE_URL=your_url_here<br />
              VITE_SUPABASE_ANON_KEY=your_key_here
            </pre>
            <p className="text-xs text-amber-600 mt-3">
              Then restart the dev server with <code>npm run dev</code>
            </p>
          </div>

          <a
            href="https://supabase.com"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center justify-center gap-2 w-full h-12 bg-primary text-white font-bold rounded-lg hover:bg-blue-600 transition-colors"
          >
            Go to Supabase
          </a>
        </div>
      </div>
    </div>
  )
}

export default SetupPage
