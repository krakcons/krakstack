// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";
import { FilePicker } from "./react";

afterEach(cleanup);

describe("FilePicker", () => {
  it("reports a selected file and lets the host clear it", () => {
    const clear = vi.fn();
    const Picker = () => {
      const [file, setFile] = useState<File>();
      return (
        <FilePicker
          id="document"
          name="document"
          title="Document"
          canClear={Boolean(file)}
          file={file}
          onChange={setFile}
          onClear={() => {
            clear();
            setFile(undefined);
          }}
          locale="en"
        />
      );
    };
    const { container } = render(<Picker />);
    const input = container.querySelector("input");
    expect(input?.name).toBe("document");
    if (!input) throw new Error("File input not found");
    const file = new File(["hello"], "hello.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByText("hello.txt")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Delete Document" }));
    expect(clear).toHaveBeenCalledOnce();
    expect(screen.queryByText("hello.txt")).toBeNull();
  });

  it("adds unique files in multiple mode and requests individual removal", () => {
    const onFilesChange = vi.fn();
    const existing = new File(["hello"], "hello.txt", { lastModified: 100 });
    const duplicate = new File(["hello"], "hello.txt", { lastModified: 100 });
    const next = new File(["world"], "world.txt", { lastModified: 100 });
    render(
      <FilePicker
        id="documents"
        name="documents"
        title="Documents"
        multiple
        files={[existing]}
        onClear={() => {}}
        onFilesChange={onFilesChange}
        locale="en"
      />,
    );
    fireEvent.drop(screen.getByRole("button", { name: "Choose files" }), {
      dataTransfer: { files: [duplicate, next] },
    });
    expect(onFilesChange).toHaveBeenLastCalledWith([duplicate, next]);
    fireEvent.click(screen.getByRole("button", { name: "Delete hello.txt" }));
    expect(onFilesChange).toHaveBeenLastCalledWith([]);
  });
});
