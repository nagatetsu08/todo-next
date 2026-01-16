import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "./TodoItem";
import { Todo } from "@/types/todo";

describe("TodoItem", () => {
  const mockTodo: Todo = {
    id: "1",
    text: "テストタスク",
    completed: false,
    createdAt: new Date(),
  };

  const mockOnToggle = vi.fn();
  const mockOnDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("TODOのテキストを表示する", () => {
    render(
      <TodoItem todo={mockTodo} onToggle={mockOnToggle} onDelete={mockOnDelete} />
    );

    expect(screen.getByText("テストタスク")).toBeInTheDocument();
  });

  it("未完了のTODOはチェックボックスがオフになっている", () => {
    render(
      <TodoItem todo={mockTodo} onToggle={mockOnToggle} onDelete={mockOnDelete} />
    );

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("完了済みのTODOはチェックボックスがオンになっている", () => {
    const completedTodo: Todo = { ...mockTodo, completed: true };
    render(
      <TodoItem
        todo={completedTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
      />
    );

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("完了済みのTODOは取り消し線が表示される", () => {
    const completedTodo: Todo = { ...mockTodo, completed: true };
    render(
      <TodoItem
        todo={completedTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
      />
    );

    const text = screen.getByText("テストタスク");
    expect(text).toHaveClass("line-through");
  });

  it("チェックボックスをクリックするとonToggleが呼ばれる", async () => {
    const user = userEvent.setup();
    render(
      <TodoItem todo={mockTodo} onToggle={mockOnToggle} onDelete={mockOnDelete} />
    );

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);

    expect(mockOnToggle).toHaveBeenCalledWith("1");
    expect(mockOnToggle).toHaveBeenCalledTimes(1);
  });

  it("削除ボタンをクリックするとonDeleteが呼ばれる", async () => {
    const user = userEvent.setup();
    render(
      <TodoItem todo={mockTodo} onToggle={mockOnToggle} onDelete={mockOnDelete} />
    );

    const deleteButton = screen.getByRole("button", { name: "削除" });
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith("1");
    expect(mockOnDelete).toHaveBeenCalledTimes(1);
  });
});
