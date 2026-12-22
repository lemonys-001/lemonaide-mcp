import { describe, expect, it } from "vitest";
import { toolSecuritySchemes } from "./server";

describe("toolSecuritySchemes", () => {
  it("marks read tools oauth2 with mcp:read", () => {
    expect(toolSecuritySchemes("list_projects")).toEqual({
      securitySchemes: [{ type: "oauth2", scopes: ["mcp:read"] }],
    });
  });

  it("adds mcp:write for mutating tools", () => {
    expect(toolSecuritySchemes("deploy_project")).toEqual({
      securitySchemes: [{ type: "oauth2", scopes: ["mcp:read", "mcp:write"] }],
    });
  });
});
