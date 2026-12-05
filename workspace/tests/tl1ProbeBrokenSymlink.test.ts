import { mkdirSync, mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const probe = (env: Record<string, string>) => spawnSync("bash", ["tools/integration/t2k4/probe.sh", "1", "on", "0"], { cwd: process.cwd(), encoding: "utf8", env: { ...process.env, ...env } });

describe("t2k4/probe.sh names a broken an-CORPUS/t2 symlink (tl1)", () => {
  it("prints the dead target of a symlink into a deleted worktree; a plain missing file keeps the old message", () => {
    const dir = mkdtempSync(join(tmpdir(), "tl1-probe-"));
    const gone = join(dir, "deleted-worktree/score9/run");
    symlinkSync(gone, join(dir, "t2"));
    let r = probe({ T2K4_DIR: dir });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain(`probe.sh: missing ${dir}/t2/1-on.drive.json`);
    expect(r.stderr).toContain(`a BROKEN symlink (${gone})`);
    expect(r.stderr).toContain(`resolves to ${gone}, which does not exist`);
    r = probe({ T2K4_DIR: dir, T2K4_T2_DIR: join(dir, "nope") });
    expect(r.stderr).toContain("not a directory");
    mkdirSync(join(dir, "real"));
    r = probe({ T2K4_DIR: dir, T2K4_T2_DIR: join(dir, "real") });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("probe.sh: missing");
    expect(r.stderr).not.toContain("BROKEN");
    expect(r.stderr).not.toContain("resolves to");
  });
});
