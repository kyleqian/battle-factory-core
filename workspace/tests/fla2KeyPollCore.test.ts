// fla2: the pure parts of the ROM first-input key-poll (tools/probe/keyPollCore.py). A fake machine takes a press at advance GATE after the trigger, as a screen that
// opens its input GATE frames after the press does; the poll must give GATE exactly, however long the trigger and the dwell are.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const cwd = new URL("..", import.meta.url);

function py(body: string): unknown {
  const code = `
import json, sys
sys.path.insert(0, "tools/probe")
import keyPollCore as c

class Fake:
    # state = (advances since the trigger, taken-at or None); the trigger is the press of "A" at n < 0; a probe press at advance n >= gate sets taken
    def __init__(self, gate, signature_lag=0):
        self.gate, self.lag = gate, signature_lag
        self.s = (-1, None)
    def snapshot(self): return self.s
    def restore(self, s): self.s = s
    def advance(self, buttons):
        n, taken = self.s
        if n < 0:
            n = 0 if buttons == ["A"] else n
        else:
            n += 1
            if buttons and taken is None and n >= self.gate:
                taken = n + self.lag
        self.s = (n, taken)
    def sig(self):
        n, taken = self.s
        return (0, ((0, 1, 0 if taken is None or n < taken else 1),), ())
${body}
`;
  return JSON.parse(execFileSync("python3", ["-c", code], { cwd, encoding: "utf8" }));
}

describe("fla2 key-poll core", () => {
  it("parses steps and places", () => {
    expect(py(`print(json.dumps([c.parse_steps("press:A,idle:160,hold:DOWN:3,until:cb2=Swap_CB2:600,until:task=X"), c.parse_place("s1=picker:A+B:RIGHT"), c.parse_place("s2=start:-:A")]))`)).toEqual([
      [["press", "A"], ["idle", 160], ["hold", "DOWN", 3], ["until", "cb2=Swap_CB2", 600], ["until", "task=X", 3000]],
      ["s1", "picker", ["A", "B"], "RIGHT"],
      ["s2", "start", [], "A"],
    ]);
  });

  it("fla3: parses the mash step, counted and conditional", () => {
    expect(py(`print(json.dumps([c.parse_steps("mash:A:16:30"), c.parse_steps("mash:A:16:task=Task_X:3000"), c.parse_steps("mash:B:8:native=Fn")]))`)).toEqual([
      [["mash", "A", 16, null, 30]],
      [["mash", "A", 16, "task=Task_X", 3000]],
      [["mash", "B", 8, "native=Fn", expect.any(Number)]],
    ]);
  });

  it("rejects an unknown button or a malformed place", () => {
    expect(() => py(`c.parse_steps("press:Z")`)).toThrow();
    expect(() => py(`c.parse_place("nospec")`)).toThrow();
  });

  it("finds the first taken advance of the gate, whatever the gate", () => {
    for (const gate of [1, 19, 20, 64, 134]) {
      const r = py(`print(json.dumps(c.poll_place(Fake(${gate}), (-1, None), ["A"], "RIGHT", 160)))`) as { firstTaken: number; shownAfter: number };
      expect(r.firstTaken).toBe(gate);
      expect(r.shownAfter).toBe(0);
    }
  });

  it("reports how many advances after the press the difference shows", () => {
    const r = py(`print(json.dumps(c.poll_place(Fake(30, signature_lag=2), (-1, None), ["A"], "RIGHT", 100)))`) as { firstTaken: number; shownAfter: number };
    expect(r).toEqual({ firstTaken: 30, shownAfter: 2 });
  });

  it("returns null when no k up to kmax takes the key", () => {
    expect(py(`print(json.dumps(c.poll_place(Fake(90), (-1, None), ["A"], "RIGHT", 60)))`)).toEqual({ firstTaken: null, shownAfter: null });
  });

  it("names the first differing signature field", () => {
    expect(py(`print(json.dumps([c.sig_diff((1, (), ()), (2, (), ())), c.sig_diff((1, (1,), ()), (1, (2,), ())), c.sig_diff((1, (), (3,)), (1, (), (4,))), c.sig_diff((1, (), ()), (1, (), ()))]))`)).toEqual(["cb2", "tasks", "struct", null]);
  });
});
