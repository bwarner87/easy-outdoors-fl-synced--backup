export const ErrorFallback = ({ error, resetErrorBoundary }) => {
  // Always show error details for debugging
  console.error("App Error:", error);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-red-800 mb-2">Runtime Error</h3>
          <p className="text-red-700 text-sm mb-4">
            Something unexpected happened while running the application.
          </p>
        </div>
        
        <div className="bg-gray-50 border rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-sm text-gray-700 mb-2">Error Details:</h3>
          <pre className="text-xs text-red-600 bg-white p-3 rounded border overflow-auto max-h-32 whitespace-pre-wrap">
            {error.message}
            {error.stack && '\n\n' + error.stack}
          </pre>
        </div>
        
        <button 
          onClick={resetErrorBoundary} 
          className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
