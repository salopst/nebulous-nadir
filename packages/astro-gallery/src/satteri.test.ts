import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filenameToAlt } from "./collections.ts";
import { galleryDirectivePlugin } from "./satteri.ts";

describe("filenameToAlt", () => {
  it("strips leading dates, ordering numbers, extensions, and title-cases", () => {
    assert.equal(
      filenameToAlt("2016-04-23-monty-borle-brook.jpg"),
      "Monty Borle Brook"
    );
    assert.equal(filenameToAlt("01_sr-71_wings.png"), "Sr 71 Wings");
    assert.equal(filenameToAlt("Hornet-Alcatraz.jpg"), "Hornet Alcatraz");
  });
});

describe("galleryDirectivePlugin", () => {
  it("transforms :::gallery container directives into photo-gallery nodes and keeps mdast image nodes", () => {
    let replaced: unknown;
    const node = {
      type: "containerDirective",
      name: "gallery",
      attributes: { size: "full" },
      children: [
        {
          type: "paragraph",
          data: { directiveLabel: true },
          children: [{ type: "text", value: "Test Album" }],
        },
        {
          type: "paragraph",
          children: [
            { type: "image", url: "../images/a.jpg", alt: "Alpha" },
            { type: "image", url: "../images/b.jpg", alt: "Beta" },
          ],
        },
      ],
    };

    (
      galleryDirectivePlugin.containerDirective as (
        n: unknown,
        ctx: { replaceNode: (_a: unknown, b: unknown) => void }
      ) => void
    )(node, {
      replaceNode(_orig, next) {
        replaced = next;
      },
    });

    const out = replaced as {
      data: { hName: string; hProperties: { className: string[] } };
      children: Array<{
        data: { hName: string; hProperties: { className: string[] } };
        children: unknown[];
      }>;
    };
    assert.equal(out.data.hName, "figure");
    assert.deepEqual(out.data.hProperties.className, [
      "photo-gallery",
      "figure-full",
    ]);
    assert.equal(out.children.length, 2);
    assert.equal(out.children[0].data.hName, "div");
    assert.equal(out.children[0].children.length, 2);
    assert.equal(out.children[1].data.hName, "figcaption");
  });

  it("ignores non-gallery directives", () => {
    let called = false;
    (
      galleryDirectivePlugin.containerDirective as (
        n: unknown,
        ctx: { replaceNode: () => void }
      ) => void
    )(
      { type: "containerDirective", name: "note", children: [] },
      {
        replaceNode() {
          called = true;
        },
      }
    );
    assert.equal(called, false);
  });
});
