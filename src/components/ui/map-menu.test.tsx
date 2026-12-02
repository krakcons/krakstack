// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";
import {
  MapMenu as GoogleMapPicker,
  MapMenuMode,
  MapMenuPresentation,
  type MapMenuLocation as GoogleMapPickerLocation,
} from "./map-menu";

afterEach(cleanup);

const toronto: GoogleMapPickerLocation = {
  id: "toronto",
  label: "Toronto, Ontario, Canada",
  title: "Toronto",
  details: "Ontario, Canada",
  center: { lat: 43.6532, lng: -79.3832 },
};
const calgary: GoogleMapPickerLocation = {
  id: "calgary",
  label: "Calgary, Alberta, Canada",
  title: "Calgary",
  details: "Alberta, Canada",
  center: { lat: 51.0447, lng: -114.0719 },
};

const Harness = ({
  confirm = () => undefined,
}: {
  confirm?: (selection: {
    location: GoogleMapPickerLocation;
    radiusKm: number;
  }) => void | Promise<void>;
}) => {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState(toronto.label);
  const [selected, setSelected] = useState(toronto);
  const [radius, setRadius] = useState(100);
  const [provenance, setProvenance] = useState<"ip" | "browser" | undefined>("ip");
  return (
    <GoogleMapPicker
      apiKey=""
      open={open}
      onOpenChange={setOpen}
      input={input}
      onInputChange={setInput}
      selectedLocation={selected}
      suggestions={[calgary]}
      onSelectLocation={(place) => {
        setSelected(place);
        setProvenance(undefined);
      }}
      radiusKm={radius}
      onRadiusChange={setRadius}
      onConfirm={confirm}
      provenance={provenance}
      onUseCurrentLocation={() => setProvenance("browser")}
    />
  );
};

const InlineHarness = ({
  confirm = () => undefined,
  cancel = () => undefined,
  submit = () => undefined,
  mode = MapMenuMode.Point,
  locating = false,
  radiusOptions,
}: {
  confirm?: (selection: {
    location: GoogleMapPickerLocation;
    radiusKm?: number;
  }) => void | Promise<void>;
  cancel?: () => void;
  submit?: () => void;
  mode?: MapMenuMode;
  locating?: boolean;
  radiusOptions?: readonly number[];
}) => {
  const [input, setInput] = useState(toronto.label);
  const [selected, setSelected] = useState(toronto);
  const [radiusKm, setRadiusKm] = useState(20);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <GoogleMapPicker
        presentation={MapMenuPresentation.Inline}
        apiKey=""
        input={input}
        onInputChange={setInput}
        selectedLocation={selected}
        suggestions={[calgary]}
        onSelectLocation={setSelected}
        onUseCurrentLocation={vi.fn()}
        locating={locating}
        onConfirm={confirm}
        onCancel={() => {
          setInput(toronto.label);
          setSelected(toronto);
          setRadiusKm(20);
          cancel();
        }}
        {...(mode === MapMenuMode.Point
          ? { mode: MapMenuMode.Point }
          : {
              mode: MapMenuMode.Radius,
              radiusKm,
              radiusOptions,
              onRadiusChange: setRadiusKm,
            })}
      />
    </form>
  );
};

describe("MapMenu", () => {
  it("preserves custom presets and disables the radius while saving", async () => {
    const pending = Promise.withResolvers<void>();
    const confirm = vi.fn(() => pending.promise);
    render(<InlineHarness mode={MapMenuMode.Radius} radiusOptions={[20, 25]} confirm={confirm} />);
    const radius = screen.getByRole("combobox", { name: "Search within" });
    fireEvent.click(radius);
    const option = await screen.findByRole("option", { name: "25 Km" });
    expect(screen.queryByRole("option", { name: "50 Km" })).toBeNull();
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.click(option, { detail: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Use this location" }));
    expect(confirm).toHaveBeenCalledExactlyOnceWith({
      location: toronto,
      radiusKm: 25,
    });
    expect(radius.hasAttribute("disabled")).toBe(true);
    await act(async () => pending.resolve());
    expect(radius.hasAttribute("disabled")).toBe(false);
  });

  it("selects inline suggestions without a dialog, implicit save or parent form submission", () => {
    const confirm = vi.fn();
    const submit = vi.fn();
    render(<InlineHarness confirm={confirm} submit={submit} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("group", { name: "Choose your location" })).toBeDefined();
    const input = screen.getByRole<HTMLInputElement>("combobox", {
      name: "City or address",
    });
    expect(document.activeElement).not.toBe(input);
    fireEvent.change(input, { target: { value: "Cal" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const suggestion = screen.getByRole("option", { name: calgary.label });
    expect(input.getAttribute("aria-activedescendant")).toBe(suggestion.id);
    expect(within(suggestion).getByText("Calgary")).toBeDefined();
    expect(within(suggestion).getByText("Alberta, Canada")).toBeDefined();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input.value).toBe(calgary.label);
    expect(screen.queryByRole("listbox")).toBeNull();
    const enter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(input, enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it.each([MapMenuMode.Point, MapMenuMode.Radius])(
    "confirms inline %s selection and stays mounted",
    async (mode) => {
      const confirm = vi.fn();
      render(<InlineHarness mode={mode} confirm={confirm} />);
      if (mode === MapMenuMode.Radius) {
        fireEvent.click(screen.getByRole("combobox", { name: "Search within" }));
        const option = await screen.findByRole("option", { name: "50 Km" });
        fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
        fireEvent.click(option, { detail: 1 });
      } else {
        expect(screen.queryByRole("combobox", { name: "Search within" })).toBeNull();
      }
      fireEvent.click(screen.getByRole("button", { name: "Use this location" }));
      await waitFor(() =>
        expect(confirm).toHaveBeenCalledExactlyOnceWith(
          mode === MapMenuMode.Point ? { location: toronto } : { location: toronto, radiusKm: 50 },
        ),
      );
      expect(screen.getByRole("group", { name: "Choose your location" })).toBeDefined();
      expect(screen.queryByRole("dialog")).toBeNull();
    },
  );

  it("retains failed inline drafts for retry and lets the host restore them on Cancel", async () => {
    const pending = Promise.withResolvers<void>();
    const confirm = vi.fn(() => pending.promise);
    const cancel = vi.fn();
    render(<InlineHarness confirm={confirm} cancel={cancel} />);
    const input = screen.getByRole<HTMLInputElement>("combobox", {
      name: "City or address",
    });
    fireEvent.change(input, { target: { value: "Cal" } });
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Use this location",
      }).disabled,
    ).toBe(true);
    fireEvent.click(screen.getByRole("option", { name: calgary.label }));
    const action = screen.getByRole<HTMLButtonElement>("button", {
      name: "Use this location",
    });
    fireEvent.click(action);
    fireEvent.click(action);
    const cancelAction = screen.getByRole<HTMLButtonElement>("button", {
      name: "Cancel",
    });
    expect(cancelAction.disabled).toBe(true);
    fireEvent.click(cancelAction);
    expect(cancel).not.toHaveBeenCalled();
    expect(confirm).toHaveBeenCalledExactlyOnceWith({ location: calgary });
    await act(async () => pending.reject(new Error("save failed")));
    expect(screen.getByText("Your location could not be saved. Try again.")).toBeDefined();
    expect(input.value).toBe(calgary.label);
    expect(action.disabled).toBe(false);
    confirm.mockImplementation(() => Promise.resolve());
    fireEvent.click(action);
    await waitFor(() => expect(action.disabled).toBe(false));
    expect(confirm).toHaveBeenCalledTimes(2);
    fireEvent.click(cancelAction);
    expect(cancel).toHaveBeenCalledExactlyOnceWith();
    expect(input.value).toBe(toronto.label);
    expect(screen.queryByText("Your location could not be saved. Try again.")).toBeNull();
    expect(screen.getByRole("group", { name: "Choose your location" })).toBeDefined();
  });

  it("blocks inline confirmation while acquiring a location", () => {
    const confirm = vi.fn();
    render(<InlineHarness locating confirm={confirm} />);
    const action = screen.getByRole<HTMLButtonElement>("button", {
      name: "Use this location",
    });
    expect(action.disabled).toBe(true);
    fireEvent.click(action);
    expect(confirm).not.toHaveBeenCalled();
  });

  it("confirms a pinpoint without radius props or radius UI", async () => {
    const confirm = vi.fn();
    const changeOpen = vi.fn();
    render(
      <GoogleMapPicker
        mode={MapMenuMode.Point}
        apiKey=""
        open
        onOpenChange={changeOpen}
        input={toronto.label}
        onInputChange={vi.fn()}
        selectedLocation={toronto}
        suggestions={[]}
        onSelectLocation={vi.fn()}
        onConfirm={confirm}
      />,
    );
    expect(screen.queryByRole("combobox", { name: "Search within" })).toBeNull();
    expect(screen.queryByText("The circle shows your search area.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Use this location" }));
    await waitFor(() => expect(changeOpen).toHaveBeenCalledWith(false));
    expect(confirm).toHaveBeenCalledExactlyOnceWith({ location: toronto });
  });

  it("keeps an unselected pinpoint from being confirmed", () => {
    const confirm = vi.fn();
    render(
      <GoogleMapPicker
        mode={MapMenuMode.Point}
        apiKey=""
        open
        onOpenChange={vi.fn()}
        input="Toronto"
        onInputChange={vi.fn()}
        selectedLocation={null}
        suggestions={[]}
        onSelectLocation={vi.fn()}
        onConfirm={confirm}
      />,
    );
    const action = screen.getByRole<HTMLButtonElement>("button", {
      name: "Use this location",
    });
    expect(action.disabled).toBe(true);
    fireEvent.click(action);
    expect(confirm).not.toHaveBeenCalled();
  });
  it("shows at most three host-provided suggestions", () => {
    render(
      <GoogleMapPicker
        apiKey=""
        open
        onOpenChange={vi.fn()}
        input="Place"
        onInputChange={vi.fn()}
        selectedLocation={null}
        suggestions={Array.from({ length: 4 }, (_, index) => ({
          ...calgary,
          id: `place-${index}`,
          label: `Place ${index}`,
        }))}
        onSelectLocation={vi.fn()}
        radiusKm={100}
        onRadiusChange={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );
    fireEvent.focus(screen.getByRole("combobox", { name: "City or address" }));
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(3);
  });
  it("keeps radius and suggestion drafts separate from explicit confirmation", async () => {
    const confirm = vi.fn();
    render(<Harness confirm={confirm} />);
    const dialog = screen.getByRole("dialog");
    const radius = within(dialog).getByRole("combobox", {
      name: "Search within",
    });
    fireEvent.click(radius);
    await screen.findByRole("option", { name: "50 Km" });
    expect(
      within(screen.getByRole("listbox"))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual([
      "1 Km",
      "2 Km",
      "5 Km",
      "10 Km",
      "20 Km",
      "40 Km",
      "50 Km",
      "60 Km",
      "80 Km",
      "100 Km",
      "250 Km",
      "500 Km",
    ]);
    const option = screen.getByRole("option", { name: "50 Km" });
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.click(option, { detail: 1 });
    const input = screen.getByRole("combobox", { name: "City or address" });
    fireEvent.change(input, { target: { value: "Cal" } });
    expect(screen.getByRole("status").textContent).toContain("IP address");
    const action = screen.getByRole<HTMLButtonElement>("button", {
      name: "Use this location",
    });
    expect(action.disabled).toBe(true);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const suggestion = screen.getByRole("option", { name: calgary.label });
    expect(input.getAttribute("aria-activedescendant")).toBe(suggestion.id);
    expect(suggestion.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(within(suggestion).getByText("Alberta, Canada").className).toContain(
      "text-muted-foreground",
    );
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(confirm).not.toHaveBeenCalled();
    expect(action.className).toContain("bg-[oklch(0.9247_0.0524_66.1732)]");
    fireEvent.click(action);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(confirm).toHaveBeenCalledWith({ location: calgary, radiusKm: 50 });
  });

  it("cancels without confirmation and distinguishes browser feedback", () => {
    const confirm = vi.fn();
    render(<Harness confirm={confirm} />);
    fireEvent.click(screen.getByRole("button", { name: "Use my location" }));
    expect(screen.getByRole("status").textContent).toBe("Using your browser location.");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(confirm).not.toHaveBeenCalled();
  });

  it("blocks duplicate/pending confirmation and retains failed drafts for retry", async () => {
    const pending = Promise.withResolvers<void>();
    const confirm = vi.fn(() => pending.promise);
    render(<Harness confirm={confirm} />);
    const action = screen.getByRole<HTMLButtonElement>("button", {
      name: "Use this location",
    });
    fireEvent.click(action);
    fireEvent.click(action);
    expect(action.disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Cancel" }).disabled).toBe(true);
    expect(confirm).toHaveBeenCalledTimes(1);
    await act(async () => pending.reject(new Error("save failed")));
    expect(
      screen.getByText("Your location could not be saved. Try again.").getAttribute("role"),
    ).toBe("alert");
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(action.disabled).toBe(false);
  });

  it("supports French/base-locale messages and host-owned button styling", () => {
    render(
      <GoogleMapPicker
        apiKey=""
        open
        onOpenChange={vi.fn()}
        input={toronto.label}
        onInputChange={vi.fn()}
        selectedLocation={toronto}
        suggestions={[]}
        onSelectLocation={vi.fn()}
        radiusKm={20}
        onRadiusChange={vi.fn()}
        onConfirm={vi.fn()}
        locale="fr-CA"
        messages={{ "fr-CA": { confirm: "Choisir ce lieu" } }}
        confirmClassName="bg-primary text-primary-foreground"
      />,
    );
    expect(screen.getByRole("dialog", { name: "Choisir votre lieu" })).toBeDefined();
    expect(screen.getByRole("combobox", { name: "Ville ou adresse" })).toBeDefined();
    expect([...screen.getByRole("button", { name: "Choisir ce lieu" }).classList]).not.toContain(
      "bg-[oklch(0.9247_0.0524_66.1732)]",
    );
  });
});
