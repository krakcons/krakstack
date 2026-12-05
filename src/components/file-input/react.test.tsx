// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";
import { FileInput } from "./react";

afterEach(cleanup);

describe("FileInput", () => {
  it("reports a selected file and lets the host clear it", () => {
    const clear = vi.fn();
    const Picker = () => {
      const [file, setFile] = useState<File>();
      return (
        <FileInput
          id="document"
          name="document"
          title="Document"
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
    expect(
      screen
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual(["Delete Document"]);
    expect(container.querySelector("input")).toBe(input);
    expect(input.hidden).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Delete Document" }));
    expect(clear).toHaveBeenCalledOnce();
    expect(screen.queryByText("hello.txt")).toBeNull();
    expect(screen.getByRole("button", { name: "Choose file" })).toBeTruthy();
  });

  it("adds unique files in multiple mode and requests individual removal", () => {
    const onFilesChange = vi.fn();
    const existing = new File(["hello"], "hello.txt", { lastModified: 100 });
    const duplicate = new File(["hello"], "hello.txt", { lastModified: 100 });
    const next = new File(["world"], "world.txt", { lastModified: 100 });
    render(
      <FileInput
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
