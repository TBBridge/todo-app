import { TaskProvider } from './context/TaskContext';
import { TaskInput } from './components/TaskInput';
import { TaskList } from './components/TaskList';

function App() {
  return (
    <TaskProvider>
      <div className="min-h-screen bg-gray-50 animate-fade-in">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10 backdrop-blur-sm bg-white/95">
          <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 transition-all">
              Hierarchical Todo App
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Organize your tasks with parent-child relationships
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
          {/* Task Input Section */}
          <div className="mb-6 sm:mb-8 animate-slide-down">
            <TaskInput />
          </div>

          {/* Task List Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover-lift transition-all">
            <TaskList />
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8 text-center text-xs sm:text-sm text-gray-500 mt-8">
          <p>Built with React, TypeScript, and TailwindCSS</p>
        </footer>
      </div>
    </TaskProvider>
  );
}

export default App;
