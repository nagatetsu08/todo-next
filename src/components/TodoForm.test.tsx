import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoForm from "./TodoForm";

describe("TodoForm", () => {
  const mockOnAdd = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("入力フィールドとボタンを表示する", () => {
    render(<TodoForm onAdd={mockOnAdd} />);

    expect(
      screen.getByPlaceholderText("新しいタスクを入力...")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
  });

  it("テキストを入力できる", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    await user.type(input, "新しいタスク");

    expect(input).toHaveValue("新しいタスク");
  });

  it("フォーム送信時にonAddが呼ばれる", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    const button = screen.getByRole("button", { name: "追加" });

    await user.type(input, "新しいタスク");
    await user.click(button);

    expect(mockOnAdd).toHaveBeenCalledWith("新しいタスク");
    expect(mockOnAdd).toHaveBeenCalledTimes(1);
  });

  it("送信後に入力フィールドがクリアされる", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    const button = screen.getByRole("button", { name: "追加" });

    await user.type(input, "新しいタスク");
    await user.click(button);

    expect(input).toHaveValue("");
  });

  it("空白のみの入力では送信されない", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    const button = screen.getByRole("button", { name: "追加" });

    await user.type(input, "   ");
    await user.click(button);

    expect(mockOnAdd).not.toHaveBeenCalled();
  });

  it("空の入力では送信されない", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const button = screen.getByRole("button", { name: "追加" });
    await user.click(button);

    expect(mockOnAdd).not.toHaveBeenCalled();
  });

  it("Enterキーで送信できる", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const input = screen.getByPlaceholderText("新しいタスクを入力...");

    await user.type(input, "Enterで追加{enter}");

    expect(mockOnAdd).toHaveBeenCalledWith("Enterで追加");
  });

  it("前後の空白がトリムされる", async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const input = screen.getByPlaceholderText("新しいタスクを入力...");
    const button = screen.getByRole("button", { name: "追加" });

    await user.type(input, "  トリムされるタスク  ");
    await user.click(button);

    expect(mockOnAdd).toHaveBeenCalledWith("トリムされるタスク");
  });
});
