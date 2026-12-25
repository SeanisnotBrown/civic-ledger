// Unit spec, V5 FIX-1 (IMPLEMENTATIONv5.md §3.2): a passage or failure line is read by
// its Library of Congress action code, not only by one of its three wordings.
//
// Before the fix `actionClass()` knew "Passed/agreed to in House" only, so "Passed
// House: ..." and "Agreed to in House: ..." were floor steps, the bill page's House or
// Senate stage read "Not on record", and a measure passed by voice vote under the new
// wording was missing from the scoreboard's "passed" counts.
//
// Every line below is a real line from the record, named by its bill and date.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { actionClass, actionChamber } from "../../src/lib/v4/feed";
import { billStages } from "../../src/lib/v4/stages";

const DATA = fileURLToPath(new URL("../../../data/", import.meta.url));
const bill = (id: string) => JSON.parse(fs.readFileSync(path.join(DATA, "bills", `${id}.json`), "utf-8"));
const LOC = "Library of Congress";

test.describe("FIX-1: passage lines by action code", () => {
  test("every wording of a House passage is a passage in the House", () => {
    const lines = [
      // s1262-119, 2026-12-21
      "Passed House: On motion to suspend the rules and pass the bill Agreed to by voice vote. (text: CR H8147)",
      // hr1144-119, 2026-12-16
      "Passed/agreed to in House: On motion to suspend the rules and pass the bill, as amended Agreed to by the Yeas and Nays: (2/3 required): 376 - 44 (Roll no. 369).",
      // hres1705-119, 2026-12-21
      "Agreed to in House: On motion to suspend the rules and agree to the resolution, as amended Agreed to by voice vote. (text: CR H8118)",
      // hres375-119, 2026-01-22: a fourth wording, with no "Passed" at its start at all
      "Pursuant to the provisions of H. Res. 1014, H. Res. 375 is considered passed House as amended.",
    ];
    for (const text of lines) {
      const e = { type: "Floor", text, action_code: "8000", source_system: LOC };
      expect(actionClass(e), text).toBe("passed");
      expect(actionChamber(e), text).toBe("house");
    }
  });

  test("every wording of a Senate passage is a passage in the Senate", () => {
    const lines = [
      // hjres223-119, 2026-12-20
      "Passed Senate: Passed Senate without amendment by Unanimous Consent.",
      // hr10136-119, 2026-12-17
      "Passed/agreed to in Senate: Passed Senate without amendment by Unanimous Consent.",
      // sres1011-119, 2026-12-20
      "Agreed to in Senate: Submitted in the Senate, considered, and agreed to without amendment by Unanimous Consent.",
    ];
    for (const text of lines) {
      const e = { type: "Floor", text, action_code: "17000", source_system: LOC };
      expect(actionClass(e), text).toBe("passed");
      expect(actionChamber(e), text).toBe("senate");
    }
  });

  test("failure codes 9000 and 18000 are a failure in their chamber", () => {
    // s2440-119, 2026-12-21
    const h = { type: "Floor", text: "Failed of passage/not agreed to in House On motion to suspend the rules and pass the bill Failed by the Yeas and Nays: (2/3 required): 159 - 173 (Roll no. 381).", action_code: "9000", source_system: LOC };
    expect(actionClass(h)).toBe("failed");
    expect(actionChamber(h)).toBe("house");
    // hconres93-119, 2026-11-19
    const s = { type: "Floor", text: "Failed of passage/not agreed to in Senate: Failed of passage in Senate by Yea-Nay Vote. 48 - 51. Record Vote Number: 269.", action_code: "18000", source_system: LOC };
    expect(actionClass(s)).toBe("failed");
    expect(actionChamber(s)).toBe("senate");
  });

  test("an override vote is not a passage: 32000 and 34000 stay as they were", () => {
    // hr185-119, 2026-12-17
    const house = { type: "Veto", text: "Passed House over veto Two-thirds of the Members present having voted in the affirmative the bill is passed, the objections of the President to the contrary notwithstanding.", action_code: "32000", source_system: LOC };
    const senate = { type: "Veto", text: "Passed Senate over veto: Passed Senate over veto by Yea-Nay Vote. 98 - 1. Record Vote Number: 316.", action_code: "34000", source_system: LOC };
    expect(actionClass(house)).toBe("step");
    expect(actionClass(senate)).toBe("step");
  });

  test("the wording rule still works when a line carries no code", () => {
    // The hr1144-119 line above with its code removed: the wording alone still classes it.
    const e = { type: "Floor", text: "Passed/agreed to in House: On motion to suspend the rules and pass the bill, as amended Agreed to by the Yeas and Nays: (2/3 required): 376 - 44 (Roll no. 369).", action_code: null, source_system: LOC };
    expect(actionClass(e)).toBe("passed");
    expect(actionChamber(e)).toBe("house");
    // A chamber-log line (hr185-119, code H30000): a floor step, as before.
    expect(actionClass({ type: "Floor", text: "Considered under suspension of the rules. (consideration: CR H6451-6457)", action_code: "H30000" })).toBe("step");
  });

  test("hr185-119: the House stage is on the record", () => {
    const r = billStages(bill("hr185-119"))!;
    const by = Object.fromEntries(r.stages.map((s) => [s.key, s]));
    // House 419-4 on 2026-12-01 ("Passed House: ..."), the line the old rule did not read.
    expect(by.origin.name).toBe("House");
    expect(by.origin.state).toBe("done");
    expect(by.origin.word).toBe("Passed");
    expect(by.origin.date).toBe("2026-12-01");
    expect(by.other.name).toBe("Senate");
    expect(by.other.state).toBe("done");
    expect(by.other.date).toBe("2026-12-02");
    expect(by.president.state).toBe("vetoed");
    expect(by.law.state).toBe("done");
    expect(r.status?.label).toBe("Became law");
    // No stage of a bill that became law is "Not on record" once its passages are read,
    // except a committee stage the record really does not hold.
    const skipped = r.stages.filter((s) => s.state === "skipped").map((s) => s.key);
    expect(skipped.filter((k) => k !== "committee")).toEqual([]);
  });

  test("every 8000 and 17000 line in the newest events file is a passage in its chamber", () => {
    const dir = path.join(DATA, "events");
    const newest = fs.readdirSync(dir).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).sort().pop()!;
    const events = JSON.parse(fs.readFileSync(path.join(dir, newest), "utf-8")).events as
      { type: string; text: string; action_code: string | null; source_system: string }[];
    const coded = events.filter((e) => e.action_code === "8000" || e.action_code === "17000");
    expect(coded.length).toBeGreaterThan(0);
    for (const e of coded) {
      expect(actionClass(e), e.text).toBe("passed");
      expect(actionChamber(e), e.text).toBe(e.action_code === "8000" ? "house" : "senate");
    }
  });
});
