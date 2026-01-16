import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoList from "./TodoList";

describe("TodoList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);
  });

  it("初期状態で空のメッセージを表示する", async () => {
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText("タスクがありません")).toBeInTheDocument();
    });
  });

  it("新しいTODOを追加できる", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    const button = screen.getByRole("button", { name: "追加" });

    await user.type(input, "新しいタスク");
    await user.click(button);

    expect(screen.getByText("新しいタスク")).toBeInTheDocument();
  });

  it("TODOを完了状態に切り替えできる", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    await user.type(input, "完了するタスク{enter}");

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it("TODOを削除できる", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    await user.type(input, "削除するタスク{enter}");

    expect(screen.getByText("削除するタスク")).toBeInTheDocument();

    const deleteButton = screen.getByRole("button", { name: "削除" });
    await user.click(deleteButton);

    expect(screen.queryByText("削除するタスク")).not.toBeInTheDocument();
  });

  it("フィルター機能が動作する", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");

    // 2つのタスクを追加（新しいタスクが先頭に追加される）
    await user.type(input, "タスク1{enter}");
    await user.type(input, "タスク2{enter}");

    // タスク2を完了にする（checkboxes[0]は最新のタスク2）
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);

    // 未完了フィルター
    const activeFilter = screen.getByRole("button", { name: /未完了/ });
    await user.click(activeFilter);

    expect(screen.getByText("タスク1")).toBeInTheDocument();
    expect(screen.queryByText("タスク2")).not.toBeInTheDocument();

    // 完了済みフィルター
    const completedFilter = screen.getByRole("button", { name: /^完了済み \(/ });
    await user.click(completedFilter);

    expect(screen.queryByText("タスク1")).not.toBeInTheDocument();
    expect(screen.getByText("タスク2")).toBeInTheDocument();

    // すべてフィルター
    const allFilter = screen.getByRole("button", { name: /すべて/ });
    await user.click(allFilter);

    expect(screen.getByText("タスク1")).toBeInTheDocument();
    expect(screen.getByText("タスク2")).toBeInTheDocument();
  });

  it("完了済みのタスクを一括削除できる", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");

    // 2つのタスクを追加（新しいタスクが先頭に追加される）
    await user.type(input, "未完了タスク{enter}");
    await user.type(input, "完了するタスク{enter}");

    // 完了するタスクを完了にする（checkboxes[0]は最新の「完了するタスク」）
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);

    // 完了済みを削除
    const clearButton = screen.getByRole("button", { name: "完了済みを削除" });
    await user.click(clearButton);

    expect(screen.queryByText("完了するタスク")).not.toBeInTheDocument();
    expect(screen.getByText("未完了タスク")).toBeInTheDocument();
  });

  it("カウントが正しく表示される", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");

    await user.type(input, "タスク1{enter}");
    await user.type(input, "タスク2{enter}");

    expect(screen.getByRole("button", { name: "すべて (2)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "未完了 (2)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "完了済み (0)" })).toBeInTheDocument();

    // 1つを完了にする
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);

    expect(screen.getByRole("button", { name: "すべて (2)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "未完了 (1)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "完了済み (1)" })).toBeInTheDocument();
  });

  it("localStorageにデータが保存される", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    await user.type(input, "保存されるタスク{enter}");

    expect(localStorage.setItem).toHaveBeenCalled();
  });

  it("localStorageからデータを読み込む", async () => {
    const storedTodos = [
      {
        id: "1",
        text: "保存されていたタスク",
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ];
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(
      JSON.stringify(storedTodos)
    );

    render(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText("保存されていたタスク")).toBeInTheDocument();
    });
  });
});
