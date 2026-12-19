import { expect, test, type Locator } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3013";
const layoutButton = (demo: Locator, name: "Standard" | "Compact") =>
  demo
    .getByRole("group", { name: "Editor layout" })
    .getByRole("button", { name, exact: true });

for (const platform of ["React", "Effect UI HTML"]) {
  test(`${platform} moves the slash hint with the caret in an empty document`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const hint = demo.getByText("Press / for options", { exact: true });

    await expect(input).toBeEditable();
    await input.fill("");
    await input.press("Enter");
    await expect(hint).toBeVisible();
    const hintTop = () =>
      hint.evaluate((element) => element.getBoundingClientRect().top);
    const secondLine = await hintTop();
    const firstLine = await input.evaluate(
      (element) =>
        element.getBoundingClientRect().top +
        parseFloat(getComputedStyle(element).paddingTop),
    );
    expect(secondLine).toBeGreaterThan(firstLine);
    await input.press("Enter");
    await expect.poll(hintTop).toBeGreaterThan(secondLine);
    await input.press("ArrowUp");
    await expect.poll(hintTop).toBeCloseTo(secondLine);
    await input.press("/");
    await expect(
      demo.getByRole("listbox", { name: "Insert content" }),
    ).toBeVisible();
    await expect(hint).toHaveCount(0);
  });

  test(`${platform} keeps links when applying inline code and dismisses the variable picker with Escape`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const toolbar = demo.getByRole("group", {
      name: "Text formatting",
      exact: true,
    });
    const linkUrl = demo.getByRole("textbox", { name: "Link URL" });
    await expect(input).toBeEditable();
    await input.fill("");
    await toolbar.getByRole("button", { name: "Link", exact: true }).click();
    await expect(linkUrl).toBeFocused();
    const [editorBounds, popupBounds] = await Promise.all([
      input.boundingBox(),
      demo.locator("[data-markdown-link-form]").boundingBox(),
    ]);
    expect(popupBounds?.y).toBeGreaterThan(editorBounds?.y ?? Infinity);
    expect(popupBounds?.x).toBeGreaterThanOrEqual(editorBounds?.x ?? Infinity);
    await demo.getByRole("button", { name: "Cancel", exact: true }).click();

    await input.fill("Some linked code here");
    await toolbar
      .getByRole("button", { name: "Paragraph", exact: true })
      .click();
    await input.locator("p").evaluate((paragraph) => {
      const text = paragraph.firstChild;
      if (text) getSelection()?.setBaseAndExtent(text, 5, text, 16);
    });
    await toolbar.getByRole("button", { name: "Link", exact: true }).click();
    await linkUrl.fill("https://example.com");
    await demo.getByRole("button", { name: "Apply", exact: true }).click();
    const link = input.getByRole("link", { name: "linked code" });
    await expect(link).toBeVisible();
    await input.locator("p").evaluate((paragraph) => {
      getSelection()?.collapse(paragraph, paragraph.childNodes.length);
    });
    await link.click();
    await expect(linkUrl).toBeVisible();
    await toolbar
      .getByRole("button", { name: "Insert variable", exact: true })
      .click();
    const picker = demo.getByRole("listbox", { name: "Insert variable" });
    await expect(picker).toBeVisible();
    await input.press("Escape");
    await expect(picker).toHaveCount(0);
    await expect(linkUrl).toHaveCount(0);

    await link.evaluate((element) => {
      getSelection()?.selectAllChildren(element);
    });
    await toolbar
      .getByRole("button", { name: "Inline code", exact: true })
      .click();
    await expect(link.locator("code")).toHaveText("linked code");
    await expect(demo.locator("figure pre")).toHaveText(
      "Some [`linked code`](https://example.com) here",
    );
  });

  test(`${platform} can turn inline code off from a selection or caret`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    await input.fill("Wrap x<&y here");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await layoutButton(demo, "Compact").click();
    await input.focus();
    await input
      .getByText("Wrap x<&y here", { exact: true })
      .evaluate((paragraph) => {
        const text = paragraph.firstChild;
        if (text) getSelection()?.setBaseAndExtent(text, 5, text, 9);
      });
    const inlineCode = demo
      .getByRole("group", { name: "Selection formatting" })
      .getByRole("button", { name: "Inline code", exact: true });
    await inlineCode.click();
    await expect(inlineCode).toHaveAttribute("aria-pressed", "true");
    await expect(source).toHaveText("Wrap `x<&y` here");
    await inlineCode.click();
    await expect(source).toHaveText("Wrap x\\<\\&y here");
    await expect(inlineCode).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(source).toHaveText("Wrap `x<&y` here");
    await layoutButton(demo, "Standard").click();
    await input.focus();
    await input.locator("code").evaluate((code) => {
      if (code.firstChild) getSelection()?.collapse(code.firstChild, 2);
    });
    const toolbarCode = demo
      .getByRole("group", { name: "Text formatting" })
      .getByRole("button", { name: "Inline code", exact: true });
    await expect(toolbarCode).toHaveAttribute("aria-pressed", "true");
    await toolbarCode.click();
    await expect(source).toHaveText("Wrap x\\<\\&y here");
    await page.keyboard.type("!");
    await expect(input).toHaveText("Wrap x<!&y here");
  });

  test(`${platform} inserts literal variables from the toolbar and slash menu`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    await input.fill("Hello ");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await input.press("End");
    const toolbarButton = demo
      .getByRole("group", { name: "Text formatting", exact: true })
      .getByRole("button", { name: "Insert variable", exact: true });
    await expect(toolbarButton).toHaveAttribute("aria-pressed", "false");
    await toolbarButton.click();
    await expect(toolbarButton).toHaveAttribute("aria-pressed", "true");
    const picker = demo.getByRole("listbox", {
      name: "Insert variable",
      exact: true,
    });
    const expectBelow = (trigger: Locator) =>
      expect
        .poll(async () => {
          const [button, menu] = await Promise.all([
            trigger.boundingBox(),
            picker.boundingBox(),
          ]);
          return button && menu
            ? Math.abs(menu.y - button.y - button.height - 5)
            : Infinity;
        })
        .toBeLessThan(2);
    await expectBelow(toolbarButton);
    await expect(picker.getByRole("option")).toHaveCount(1);
    await expect(
      picker.getByRole("option", { name: "First name" }),
    ).toBeVisible();
    await page.keyboard.type("first_name");
    await expect(picker.getByRole("option")).toHaveCount(1);
    await expect(
      picker.getByRole("option", { name: "First name" }),
    ).toBeVisible();
    await expect(source).toHaveText("Hello");
    await input.press("Enter");
    await expect(source).toHaveText("Hello {{first_name}}");
    await input.press("Enter");
    const hint = demo.getByText("Press / for options", { exact: true });
    await expect(hint).toBeVisible();
    await page.keyboard.type("/");
    const slashMenu = demo.getByRole("listbox", { name: "Insert content" });
    await expect(
      slashMenu.getByRole("option", { name: "Heading 1" }),
    ).toBeVisible();
    await expect(
      slashMenu.getByRole("option", { name: "First name" }),
    ).toBeVisible();
    await page.keyboard.type("first_name");
    await expect(hint).toHaveCount(0);
    await slashMenu.getByRole("option", { name: "First name" }).click();
    await expect(source).toHaveText("Hello {{first_name}}\n\n{{first_name}}");
    await input.press("ControlOrMeta+z");
    await expect(source).toHaveText("Hello {{first_name}}\n\n/first\\_name");

    await layoutButton(demo, "Compact").click();
    await expect(toolbarButton).toHaveCount(0);
    await expect(source).toHaveText("Hello {{first_name}}\n\n/first\\_name");
    await input.fill("Hello name");
    await input.press("End");
    for (let index = 0; index < 4; index++)
      await input.press("Shift+ArrowLeft");
    const selectionButton = demo
      .getByRole("group", { name: "Selection formatting", exact: true })
      .getByRole("button", { name: "Insert variable", exact: true });
    await selectionButton.click();
    await expectBelow(selectionButton);
    await expect(picker.getByRole("option")).toHaveCount(1);
    await picker.getByRole("option", { name: "First name" }).click();
    await expect(source).toHaveText("Hello {{first_name}}");
  });

  test(`${platform} exposes heading levels, block tools, and history in the toolbar`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const toolbar = demo.getByRole("group", {
      name: "Text formatting",
      exact: true,
    });
    const button = (name: string) =>
      toolbar.getByRole("button", { name, exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    await expect(button("Undo")).toBeDisabled();
    await expect(button("Redo")).toBeDisabled();
    await input
      .getByRole("heading", { name: "A short note", level: 2 })
      .click();
    await expect(button("Heading 2")).toHaveAttribute("aria-pressed", "true");

    await input.fill("Title");
    for (const level of [1, 2, 3]) {
      await button(`Heading ${level}`).click();
      await expect(
        input.getByRole("heading", { name: "Title", level }),
      ).toBeVisible();
      await expect(source).toHaveText(`${"#".repeat(level)} Title`);
      await expect(button(`Heading ${level}`)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    await button("Undo").click();
    await expect(source).toHaveText("## Title");
    await button("Redo").click();
    await expect(source).toHaveText("### Title");
    await expect(button("Heading 3")).toHaveAttribute("aria-pressed", "true");

    await button("Paragraph").click();
    await expect(button("Heading 3")).toHaveAttribute("aria-pressed", "false");
    await button("Task list").click();
    const task = input.getByRole("checkbox");
    await expect(task).toBeVisible();
    await expect(source).toHaveText("- [ ] Title");
    await task.click();
    await expect(task).toBeChecked();
    await button("Undo").click();
    await expect(task).not.toBeChecked();
    await button("Redo").click();
    await expect(source).toHaveText("- [x] Title");
    const resetToParagraph = async () => {
      await demo
        .getByRole("button", { name: "Reset document", exact: true })
        .click();
      await expect(
        input.getByRole("heading", { name: "A short note" }),
      ).toBeVisible();
      await input.fill("Example");
      await button("Paragraph").click();
    };
    await resetToParagraph();
    await button("Quote").click();
    await expect(source).toHaveText("> Example");
    await resetToParagraph();
    await button("Code block").click();
    await expect(source).toHaveText("```\nExample\n```");
    await resetToParagraph();
    await input.press("End");
    await button("Divider").click();
    await expect(source).toHaveText("Example\n\n---");

    await input.fill("");
    await button("Heading 1").click();
    const heading = input.getByRole("heading", { level: 1 });
    await expect
      .poll(() =>
        heading.evaluate(
          (element) => getComputedStyle(element, "::before").content,
        ),
      )
      .toContain('"Heading 1"');
    await expect
      .poll(() =>
        input.evaluate(
          (element) => getComputedStyle(element, "::before").display,
        ),
      )
      .toBe("none");
    await expect(source).toHaveText("");
    await expect(button("Heading 1")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.type("A title");
    await expect(heading).toHaveText("A title");
    await expect(heading).not.toHaveAttribute("data-heading-placeholder");
    await expect(source).toHaveText("# A title");
    await expect(
      demo
        .getByRole("region", { name: "Rendered Markdown" })
        .getByRole("heading", { level: 1, name: /A title/ }),
    ).toBeVisible();
    await input.fill("Description");
    await button("Heading 2").click();
    await expect(
      demo
        .getByRole("region", { name: "Rendered Markdown" })
        .getByRole("heading", { name: "Description", exact: true }),
    ).toBeVisible();
    await expect(page.locator("[id=description]")).toHaveCount(1);
  });

  test(`${platform} turns a populated paragraph into a list without changing its formatting`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    await expect(input).toBeEditable();
    await input
      .getByText("Select a few words and make them", { exact: false })
      .click();
    await input.press("Home");
    await page.keyboard.type("- ");
    const item = input
      .getByRole("listitem")
      .filter({ hasText: "Select a few words" });
    await expect(item.locator("strong")).toHaveText("bold");
    await expect(item.locator("em")).toHaveText("italic");
    await page.keyboard.type("Start: ");
    await expect(demo.locator("figure pre")).toContainText(
      "- Start: Select a few words and make them **bold** or *italic*.",
    );
  });

  test(`${platform} merges a paragraph into the preceding heading without losing inline formatting`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    const original = await source.textContent();
    await input.focus();
    await input
      .getByText("Select a few words", { exact: false })
      .evaluate((paragraph) => {
        getSelection()?.collapse(paragraph, 0);
      });
    await page.keyboard.press("Backspace");
    const heading = input.getByRole("heading", { level: 2 });
    await expect(heading).toHaveText(
      "A short noteSelect a few words and make them bold or italic.",
    );
    await expect(source).toHaveText(
      "## A short noteSelect a few words and make them **bold** or *italic*.\n\n- Write in the editor\n- Copy the Markdown below",
    );
    expect(
      await heading.evaluate((block) => {
        const selection = getSelection();
        if (!selection?.anchorNode || !block.contains(selection.anchorNode))
          return null;
        const leading = document.createRange();
        leading.setStart(block, 0);
        leading.setEnd(selection.anchorNode, selection.anchorOffset);
        return leading.toString();
      }),
    ).toBe("A short note");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(source).toHaveText(original ?? "");
  });

  test(`${platform} converts all three unchecked task shortcuts`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    await input.fill("Tasks");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await input.press("End");
    await input.press("Enter");
    for (const [index, marker] of ["- [ ] ", "- [] ", "[] "].entries()) {
      await page.keyboard.type(marker);
      await expect(input.getByRole("checkbox")).toHaveCount(index + 1);
      const label = `Task ${index + 1}`;
      await page.keyboard.type(label);
      await expect(input.getByRole("listitem").last()).toHaveJSProperty(
        "textContent",
        label,
      );
      await expect(source).toContainText(`- [ ] ${label}`);
      await input.press("Enter");
      await input.press("Enter");
    }
  });

  test(`${platform} splits a checked task at the caret and keeps the next task unchecked`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    await input.fill("Tasks");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await input.press("End");
    await input.press("Enter");
    await page.keyboard.type("- [x] leftright");
    for (let index = 0; index < "right".length; index++)
      await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(source).toHaveText("Tasks\n\n- [x] left\n- [ ] right");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(source).toHaveText("Tasks\n\n- [x] leftright");
    await page.keyboard.press("ControlOrMeta+Shift+z");
    await expect(source).toHaveText("Tasks\n\n- [x] left\n- [ ] right");
    const right = input.getByRole("listitem").filter({ hasText: "right" });
    await right.click({ position: { x: 1, y: 10 } });
    await page.keyboard.press("Enter");
    await page.keyboard.type("Start ");
    await expect(source).toHaveText(
      "Tasks\n\n- [x] left\n- [ ] &nbsp;\n- [ ] Start right",
    );
    for (let index = 0; index < "right".length; index++)
      await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Next");
    await expect(source).toHaveText(
      "Tasks\n\n- [x] left\n- [ ] &nbsp;\n- [ ] Start right\n- [ ] Next",
    );
  });

  test(`${platform} continues a task immediately before an existing bullet list`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    await expect(input).toBeEditable();
    await input
      .getByText("Select a few words", { exact: false })
      .evaluate((paragraph) => {
        paragraph.closest<HTMLElement>("[contenteditable]")?.focus();
        getSelection()?.collapse(paragraph, paragraph.childNodes.length);
      });
    await page.keyboard.press("Enter");
    await page.keyboard.type("- [] adsfad");
    await page.keyboard.press("Enter");
    await expect(source).toHaveText(
      "## A short note\n\nSelect a few words and make them **bold** or *italic*.\n\n- [ ] adsfad\n- [ ] &nbsp;\n\n- Write in the editor\n- Copy the Markdown below",
    );
    await page.keyboard.type("Next task");
    await expect(source).toContainText(
      "- [ ] adsfad\n- [ ] Next task\n\n- Write in the editor\n- Copy the Markdown below",
    );
  });

  test(`${platform} edits Markdown in place and accepts external values`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    const original = await source.textContent();
    await expect(input).toBeEditable();
    await expect(
      input.getByRole("heading", { name: "A short note" }),
    ).toBeVisible();

    await input.fill("Hello world");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await expect(source).toHaveText("Hello world");
    await layoutButton(demo, "Compact").click();
    await input.press("End");
    for (let index = 0; index < 5; index++)
      await input.press("Shift+ArrowLeft");
    const selection = demo.getByRole("group", {
      name: "Selection formatting",
      exact: true,
    });
    await expect(selection).toBeVisible();
    const bold = selection.getByRole("button", { name: "Bold", exact: true });
    await bold.evaluate((button) => {
      const { top, left, width, height } = button.getBoundingClientRect();
      const overlay = document.createElement("div");
      overlay.id = "markdown-preview-obstruction";
      Object.assign(overlay.style, {
        position: "fixed",
        zIndex: "9999",
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      document.body.append(overlay);
    });
    try {
      await bold.click();
    } finally {
      await page
        .locator("#markdown-preview-obstruction")
        .evaluate((overlay) => overlay.remove());
    }
    await expect(input).toBeFocused();
    await expect(input.locator("b, strong")).toHaveText("world");
    await expect(source).toHaveText("Hello **world**");

    await input.press("ControlOrMeta+z");
    await expect(source).toHaveText("Hello world");
    await input.press("ControlOrMeta+Shift+z");
    await expect(source).toHaveText("Hello **world**");

    await input.press("ControlOrMeta+a");
    await input.evaluate((node) => {
      const data = new DataTransfer();
      data.setData("text/html", "<strong>Example</strong>");
      data.setData("text/plain", "Example *literal*");
      node.dispatchEvent(
        new ClipboardEvent("paste", {
          bubbles: true,
          cancelable: true,
          clipboardData: data,
        }),
      );
    });
    await expect(input).toHaveText("Example *literal*");
    await expect(input.locator("b, strong")).toHaveCount(0);
    await expect(source).toHaveText("Example \\*literal\\*");
    await page.keyboard.type("123");
    await expect(input).toHaveText("Example *literal*123");

    await input.fill("command");
    await input.press("End");
    await input.press("Shift+Home");
    await selection
      .getByRole("button", { name: "Inline code", exact: true })
      .click();
    await expect(input.locator("code")).toHaveText("command");
    await expect(source).toHaveText("`command`");
    await layoutButton(demo, "Standard").click();
    await demo
      .getByRole("button", { name: "Bulleted list", exact: true })
      .click();
    await expect(input.getByRole("listitem")).toHaveText("command");
    await expect(source).toHaveText("- `command`");

    await demo
      .getByRole("button", { name: "Reset document", exact: true })
      .click();
    await expect(
      input.getByRole("heading", { name: "A short note" }),
    ).toBeVisible();
    await expect(source).toHaveText(original ?? "");

    await input.fill("Notes - plain text");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await input.press("End");
    await input.press("Enter");
    await page.keyboard.type("- ");
    await expect(input.getByRole("listitem")).toHaveCount(1);
    await input.press("ControlOrMeta+z");
    await expect(input.getByRole("listitem")).toHaveCount(0);
    await expect(input).toContainText("-");
    await input.press("ControlOrMeta+Shift+z");
    await page.keyboard.type("First item");
    await expect(input.getByRole("listitem")).toHaveText("First item");
    await expect(source).toHaveText("Notes - plain text\n\n- First item");

    await input.press("Enter");
    await input.press("Enter");
    await page.keyboard.type("## Section");
    await expect(
      input.getByRole("heading", { level: 2, name: "Section" }),
    ).toBeVisible();
    await expect(source).toHaveText(
      "Notes - plain text\n\n- First item\n\n## Section",
    );

    await input.press("Enter");
    await page.keyboard.type("1. Step one");
    await expect(input.locator("ol").getByRole("listitem")).toHaveText(
      "Step one",
    );
    await expect(source).toHaveText(
      "Notes - plain text\n\n- First item\n\n## Section\n\n1. Step one",
    );

    await input.press("Enter");
    await expect(input.locator("ol").getByRole("listitem")).toHaveCount(2);
    await input.press("Backspace");
    await expect(input.locator("ol").getByRole("listitem")).toHaveCount(1);
    await page.keyboard.type("Still on this line");
    await expect(input.locator("ol").getByRole("listitem")).toHaveText(
      "Step one",
    );
    await expect(source).toHaveText(
      "Notes - plain text\n\n- First item\n\n## Section\n\n1. Step one\n\nStill on this line",
    );

    await input.press("Enter");
    await page.keyboard.type("- ");
    await expect(input.locator("ul").getByRole("listitem")).toHaveCount(2);
    await input.press("Backspace");
    await page.keyboard.type("New paragraph");
    await expect(input.locator("ul").getByRole("listitem")).toHaveCount(1);
    await expect(source).toHaveText(
      "Notes - plain text\n\n- First item\n\n## Section\n\n1. Step one\n\nStill on this line\n\nNew paragraph",
    );
  });

  test(`${platform} offers selection formatting and filtered slash actions`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    const selection = demo.getByRole("group", {
      name: "Selection formatting",
      exact: true,
    });
    const actions = demo.getByRole("listbox", { name: "Insert content" });
    await expect(input).toBeEditable();
    await input.fill("Reference");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await input
      .getByText("Reference", { exact: true })
      .evaluate((paragraph) => {
        getSelection()?.selectAllChildren(paragraph);
      });
    await expect(selection).toHaveCount(0);
    await layoutButton(demo, "Compact").click();
    await expect(
      demo.getByRole("group", { name: "Text formatting" }),
    ).toHaveCount(0);
    await input.focus();
    await input
      .getByText("Reference", { exact: true })
      .evaluate((paragraph) => {
        getSelection()?.collapse(paragraph, paragraph.childNodes.length);
      });
    await expect(selection).toHaveCount(0);
    await input
      .getByText("Reference", { exact: true })
      .evaluate((paragraph) => {
        getSelection()?.selectAllChildren(paragraph);
      });
    const strike = selection.getByRole("button", {
      name: "Strikethrough",
      exact: true,
    });
    await strike.click();
    await expect(source).toHaveText("~~Reference~~");
    await expect(strike).toHaveAttribute("aria-pressed", "true");
    await strike.click();
    await expect(source).toHaveText("Reference");
    await selection.getByRole("button", { name: "Link", exact: true }).click();
    const linkUrl = demo.getByRole("textbox", { name: "Link URL" });
    const linkPopup = demo.locator("[data-markdown-link-form]");
    const reference = input.getByText("Reference", { exact: true });
    const expectLinkBelow = () =>
      expect
        .poll(async () => {
          const [text, popup] = await Promise.all([
            reference.boundingBox(),
            linkPopup.boundingBox(),
          ]);
          return !!(
            text &&
            popup &&
            popup.y >= text.y + text.height &&
            popup.y < text.y + text.height + 10
          );
        })
        .toBe(true);
    await expect(linkUrl).toBeFocused();
    await expectLinkBelow();
    await page.keyboard.type("https://example.com");
    await demo.getByRole("button", { name: "Apply", exact: true }).click();
    await expect(
      input.getByRole("link", { name: "Reference" }),
    ).toHaveAttribute("href", "https://example.com");
    await expect(source).toHaveText("[Reference](https://example.com)");
    await input.locator("p").evaluate((paragraph) => {
      getSelection()?.collapse(paragraph, paragraph.childNodes.length);
    });
    await reference.click();
    await expect(linkUrl).toHaveValue("https://example.com");
    await expectLinkBelow();
    await expect(input).toBeFocused();
    await input.press("Escape");
    await expect(linkUrl).toHaveCount(0);

    await input.locator("p").evaluate((paragraph) => {
      getSelection()?.collapse(paragraph, paragraph.childNodes.length);
    });
    await reference.click();
    await linkUrl.fill("https://example.org");
    await linkUrl.press("Enter");
    await expect(
      input.getByRole("link", { name: "Reference" }),
    ).toHaveAttribute("href", "https://example.org");
    await expect(source).toHaveText("[Reference](https://example.org)");
    await input.locator("p").evaluate((paragraph) => {
      getSelection()?.collapse(paragraph, paragraph.childNodes.length);
    });
    await input.press("Enter");
    await page.keyboard.type("/");
    await expect(
      actions.getByRole("option", { name: "Paragraph", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
    await input.press("ArrowDown");
    await expect(
      actions.getByRole("option", { name: "Heading 1", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
    await input.press("Escape");
    await expect(actions).toHaveCount(0);
    await input.press("Backspace");
    await page.keyboard.type("/quote");
    await expect(actions.getByRole("option")).toHaveCount(1);
    await expect(
      actions.getByRole("option", { name: "Quote" }),
    ).toHaveAttribute("aria-selected", "true");
    await input.press("Enter");
    await expect(actions).toHaveCount(0);
    await page.keyboard.type("Quoted");
    await expect(input.locator("blockquote")).toHaveText("Quoted");
    await expect(source).toHaveText(
      "[Reference](https://example.org)\n\n> Quoted",
    );
  });

  test(`${platform} inserts tasks, dividers, and fenced code from the slash menu`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/markdown-input`);
    const tabs = page.locator("[data-markdown-preview-tabs]");
    await tabs.getByRole("tab", { name: platform, exact: true }).click();
    const demo = tabs.getByRole("tabpanel", { name: platform, exact: true });
    const input = demo.getByRole("textbox", { name: "Document", exact: true });
    const source = demo.locator("figure pre");
    const actions = demo.getByRole("listbox", { name: "Insert content" });
    await expect(input).toBeEditable();
    await input.fill("Plan");
    await demo.getByRole("button", { name: "Paragraph", exact: true }).click();
    await input.press("End");
    await input.press("Enter");
    await page.keyboard.type("/divider");
    await actions.getByRole("option", { name: "Divider", exact: true }).click();
    await expect(input.locator("hr")).toBeVisible();
    await page.keyboard.type("/task");
    await actions
      .getByRole("option", { name: "Task list", exact: true })
      .click();
    await page.keyboard.type("First task");
    const checkbox = input.getByRole("checkbox", { name: "Toggle task" });
    await expect(checkbox).toHaveCount(1);
    await input.press("Enter");
    await page.keyboard.type("Second task");
    await expect(checkbox).toHaveCount(2);
    await input.press("Enter");
    await input.press("Enter");
    await expect(checkbox).toHaveCount(2);
    await page.keyboard.type("/code block");
    await actions
      .getByRole("option", { name: "Code block", exact: true })
      .click();
    await page.keyboard.type("const one = 1;");
    await input.press("Enter");
    await page.keyboard.type("two");
    await expect(input.locator("pre")).toContainText("one");
    await checkbox.first().click();
    await expect(source).toHaveText(
      "Plan\n\n---\n\n- [x] First task\n- [ ] Second task\n\n```\nconst one = 1;\ntwo\n```",
    );
    const language = demo.getByRole("combobox", { name: "Code language" });
    await expect(language).toHaveValue("");
    await expect(language).toHaveJSProperty("tagName", "SELECT");
    const [picker, code] = await Promise.all([
      language.boundingBox(),
      input.locator("pre").boundingBox(),
    ]);
    expect(
      picker && code && picker.y >= code.y && picker.y < code.y + code.height,
    ).toBe(true);
    await language.selectOption("ts");
    await expect(source).toHaveText(
      "Plan\n\n---\n\n- [x] First task\n- [ ] Second task\n\n```ts\nconst one = 1;\ntwo\n```",
    );
    await expect
      .poll(() =>
        input.locator("pre").evaluate((block) => {
          const keywords = CSS.highlights.get("krakstack-markdown-keyword");
          return Array.from(keywords ?? []).some(
            (range) =>
              range instanceof Range &&
              block.contains(range.startContainer) &&
              range.toString() === "const",
          );
        }),
      )
      .toBe(true);
    await language.selectOption("python");
    await expect(source).toContainText("```python\nconst one = 1;\ntwo\n```");
    await language.selectOption({ label: "plaintext" });
    await expect(source).toContainText("```\nconst one = 1;\ntwo\n```");

    const selectionTools = demo.getByRole("group", {
      name: "Selection formatting",
    });
    await layoutButton(demo, "Compact").click();
    await input.focus();
    await input.getByText("Plan", { exact: true }).evaluate((paragraph) => {
      getSelection()?.selectAllChildren(paragraph);
    });
    await expect(selectionTools).toBeVisible();
    await input.locator("pre").evaluate((block) => {
      getSelection()?.selectAllChildren(block);
    });
    await expect(selectionTools).toBeHidden();

    await layoutButton(demo, "Standard").click();
    await input.getByText("Plan", { exact: true }).click();
    await demo.getByRole("button", { name: "Code block", exact: true }).click();
    await expect(language).toHaveCount(2);
    await language.first().selectOption("sql");
    await expect(source).toContainText("```sql\nPlan\n```");
    await expect(source).toContainText("```\nconst one = 1;\ntwo\n```");
  });
}
