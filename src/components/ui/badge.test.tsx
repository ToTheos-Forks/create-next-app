import { render, screen } from "@testing-library/react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders with default variant", () => {
    render(<Badge>Test Badge</Badge>);
    const badge = screen.getByText("Test Badge");
    expect(badge).toHaveClass("badge");
  });

  it("renders with success variant", () => {
    render(<Badge variant="success">Success Badge</Badge>);
    const badge = screen.getByText("Success Badge");
    expect(badge).toHaveClass("badge-success");
  });

  it("renders with warning variant", () => {
    render(<Badge variant="warning">Warning Badge</Badge>);
    const badge = screen.getByText("Warning Badge");
    expect(badge).toHaveClass("badge-warning");
  });

  it("renders with destructive variant", () => {
    render(<Badge variant="destructive">Destructive Badge</Badge>);
    const badge = screen.getByText("Destructive Badge");
    expect(badge).toHaveClass("badge-destructive");
  });

  it("renders with outline variant", () => {
    render(<Badge variant="outline">Outline Badge</Badge>);
    const badge = screen.getByText("Outline Badge");
    expect(badge).toHaveClass("badge-outline");
  });

  it("applies custom className", () => {
    render(<Badge className="custom-class">Custom Badge</Badge>);
    const badge = screen.getByText("Custom Badge");
    expect(badge).toHaveClass("custom-class");
  });

  it("applies both variant and custom className", () => {
    render(
      <Badge variant="success" className="custom-class">
        Combined Badge
      </Badge>,
    );
    const badge = screen.getByText("Combined Badge");
    expect(badge).toHaveClass("badge");
    expect(badge).toHaveClass("badge-success");
    expect(badge).toHaveClass("custom-class");
  });

  it("passes through additional HTML attributes", () => {
    render(<Badge data-testid="badge-test" id="badge-id">Test Badge</Badge>);
    const badge = screen.getByTestId("badge-test");
    expect(badge).toHaveAttribute("id", "badge-id");
  });

  it("renders as a span element", () => {
    render(<Badge>Test Badge</Badge>);
    const badge = screen.getByText("Test Badge");
    expect(badge.tagName).toBe("SPAN");
  });
});
