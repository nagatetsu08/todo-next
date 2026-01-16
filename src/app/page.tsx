import TodoList from "@/components/TodoList";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 py-12 px-4">
      <main className="max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-zinc-800 dark:text-zinc-100 mb-2">
            TODO リスト
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            タスクを管理しましょう
          </p>
        </header>
        <TodoList />
      </main>
    </div>
  );
}
