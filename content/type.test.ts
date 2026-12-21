import { describe, expect, it } from "vitest";
import { DECORATIVE_ROLES, DEFAULT_TYPE, READABLE_FAMILY, TYPE_PAIRINGS, TYPE_ROLES, typeVariables } from "./type";

describe("type pairings", () => {
  it("give every role a font and a size", () => {
    for (const pairing of Object.values(TYPE_PAIRINGS)) {
      for (const role of TYPE_ROLES) {
        expect(pairing.roles[role].family, `${pairing.id} ${role}`).toMatch(/var\(--font-/);
        expect(pairing.roles[role].size, `${pairing.id} ${role}`).toMatch(/^\d+(px|rem)$/);
      }
    }
  });

  it("turn into one set of variables per role", () => {
    const variables = typeVariables(DEFAULT_TYPE, false);
    expect(variables["--type-button-large-size"]).toBe(DEFAULT_TYPE.roles.buttonLarge.size);
    expect(Object.keys(variables)).toHaveLength(TYPE_ROLES.length * 6);
  });

  it("swap in the readable font everywhere but the decoration", () => {
    const variables = typeVariables(DEFAULT_TYPE, true);
    expect(variables["--type-body-family"]).toBe(READABLE_FAMILY);
    expect(variables["--type-body-case"]).toBe("none");
    for (const role of DECORATIVE_ROLES) expect(variables[`--type-${role}-family`]).toBe(DEFAULT_TYPE.roles[role].family);
  });
});
