export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-cyan-400 mx-auto mb-8"></div>
        <h2 className="text-2xl font-bold text-white mb-4">Loading DJ Buddy</h2>
        <p className="text-blue-200">Setting up your AI music creation companion...</p>
      </div>
    </div>
  );
}