// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach } from "vitest";
import { CsvColumnMapper, type CsvColumnMapping } from "./react";

afterEach(cleanup);

const Example = () => {
  const [value, setValue] = useState<CsvColumnMapping<"email" | "name">>({
    hasHeader: true,
    columns: { email: 0, name: 1 },
  });

  return (
    <CsvColumnMapper
      sourceColumns={[
        { header: "Contact", sample: "sam@example.org" },
        { header: "Contact", sample: "Sam Lee" },
        { sample: "lee@example.org" },
      ]}
      fields={[
        { id: "email", label: "Email", required: true },
        { id: "name", label: "Name" },
      ]}
      value={value}
      onValueChange={setValue}
    />
  );
};

const column = (position: number) =>
  screen.getByRole("combobox", {
    name: new RegExp(`^Import as Column ${position}\\b`),
  });

const pick = async (position: number, option: string) => {
  fireEvent.click(column(position));
  const item = await screen.findByRole("option", { name: option });
  fireEvent.pointerDown(item, { pointerType: "mouse", button: 0 });
  fireEvent.click(item, { detail: 1 });
};

describe("CsvColumnMapper", () => {
  it("moves duplicate-header columns by position and swaps occupied mappings", async () => {
    render(<Example />);

    await pick(2, "Email (required)");
    expect(column(1).textContent).toContain("Name");
    expect(column(2).textContent).toContain("Email");

    await pick(3, "Email (required)");
    expect(column(2).textContent).toContain("— Ignore —");
    expect(column(3).textContent).toContain("Email");

    await pick(3, "— Ignore —");
    expect(screen.getByRole("status").textContent).toContain(
      "1 of 3 columns mapped",
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Map the required fields: Email",
    );
  });

  it("uses the first row as data without changing the assigned positions", () => {
    render(<Example />);

    fireEvent.click(screen.getByRole("checkbox"));

    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe(
      "false",
    );
    expect(screen.getAllByText("Sample: Contact")).toHaveLength(2);
    expect(column(1).textContent).toContain("Email");
  });
});
