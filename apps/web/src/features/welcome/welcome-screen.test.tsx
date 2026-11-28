import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WelcomeScreen } from "./welcome-screen";
describe("WelcomeScreen", () => {
  it("provides clear account and guest entry routes", () => {
    render(<WelcomeScreen />);
    expect(screen.getByRole("link", { name: /get started/i })).toHaveAttribute(
      "href",
      "/signup",
    );
    expect(
      screen.getByRole("link", { name: /explore as guest/i }),
    ).toHaveAttribute("href", "/home");
    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
