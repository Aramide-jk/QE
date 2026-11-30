import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WelcomeScreen } from "./welcome-screen";
describe("WelcomeScreen", () => {
  it("presents the welcome message, services, and entry routes", () => {
    render(<WelcomeScreen />);

    expect(
      screen.getByRole("heading", { name: /go about your day/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Everything you need around campus, delivered."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /quickerrand home/i })).toHaveAttribute(
      "href",
      "/welcome",
    );
    ["Shop", "Send", "Request", "Earn"].forEach((service) => {
      expect(screen.getByText(service)).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /get started/i })).toHaveAttribute(
      "href",
      "/signup",
    );
    expect(
      screen.getByRole("link", { name: /explore as guest/i }),
    ).toHaveAttribute("href", "/home");
    screen.getAllByRole("link", { name: /log in/i }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/login");
    });
  });
});
