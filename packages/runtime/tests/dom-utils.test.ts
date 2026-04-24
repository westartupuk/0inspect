import { beforeEach, describe, expect, it } from "vitest";
import { domPath, getStampedAncestor, readStamp } from "../src/dom-utils";

function html(markup: string): HTMLElement {
  document.body.innerHTML = markup;
  return document.body;
}

describe("getStampedAncestor", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("returns the nearest ancestor with data-inspector-file", () => {
    html(`
      <section data-inspector-file="app/page.tsx" data-inspector-line="1" data-inspector-column="1" data-inspector-name="Section">
        <div>
          <span id="inner">hello</span>
        </div>
      </section>
    `);
    const inner = document.getElementById("inner");
    const stamped = getStampedAncestor(inner);
    expect(stamped?.tagName.toLowerCase()).toBe("section");
  });

  it("returns the element itself when it is stamped", () => {
    html(`<div id="self" data-inspector-file="a.tsx" data-inspector-line="1" data-inspector-column="1" data-inspector-name="Div"></div>`);
    const self = document.getElementById("self");
    expect(getStampedAncestor(self)?.id).toBe("self");
  });

  it("returns null when no ancestor is stamped", () => {
    html(`<div><span id="x">y</span></div>`);
    const x = document.getElementById("x");
    expect(getStampedAncestor(x)).toBeNull();
  });

  it("returns null for null input", () => {
    expect(getStampedAncestor(null)).toBeNull();
  });
});

describe("readStamp", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("parses stamp attributes", () => {
    html(`<div id="el" data-inspector-file="src/foo.tsx" data-inspector-line="10" data-inspector-column="3" data-inspector-name="Foo"></div>`);
    const el = document.getElementById("el") as HTMLElement;
    expect(readStamp(el)).toEqual({
      file: "src/foo.tsx",
      line: 10,
      column: 3,
      name: "Foo",
    });
  });

  it("returns null when required attributes are missing", () => {
    html(`<div id="el" data-inspector-file="x"></div>`);
    const el = document.getElementById("el") as HTMLElement;
    expect(readStamp(el)).toBeNull();
  });
});

describe("domPath", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("produces a selector chain with classes and ids", () => {
    html(`
      <main>
        <section class="hero">
          <div class="card alt" id="card1">
            <button id="btn" class="cta">Go</button>
          </div>
        </section>
      </main>
    `);
    const btn = document.getElementById("btn")!;
    const path = domPath(btn);
    expect(path).toBe("main > section.hero > div#card1.card > button#btn.cta");
  });

  it("respects max depth of 5", () => {
    html(`<div><div><div><div><div><div><span id="deep">x</span></div></div></div></div></div></div>`);
    const deep = document.getElementById("deep")!;
    const path = domPath(deep, 5);
    expect(path.split(" > ").length).toBeLessThanOrEqual(5);
  });
});
