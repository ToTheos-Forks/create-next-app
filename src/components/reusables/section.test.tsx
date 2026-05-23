import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Section from "./section";

describe("Section", () => {
  const defaultProps = {
    name: "Test Section",
    actions: [],
  };

  it("renders the section name", () => {
    render(<Section {...defaultProps} />);
    expect(screen.getByText("Test Section")).toBeInTheDocument();
  });

  it("renders the description when provided", () => {
    render(<Section {...defaultProps} description="Test description" />);
    expect(screen.getByText("Test description")).toBeInTheDocument();
  });

  it("renders the filepath when provided", () => {
    render(<Section {...defaultProps} filepath="src/test.tsx" />);
    expect(screen.getByText("@src/test.tsx")).toBeInTheDocument();
  });

  it("renders children when provided", () => {
    render(
      <Section {...defaultProps}>
        <div data-testid="child">Child content</div>
      </Section>
    );
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("renders actions as buttons", () => {
    const actions = [
      { name: "Action 1", function: jest.fn() },
      { name: "Action 2", function: jest.fn() },
    ];
    render(<Section {...defaultProps} actions={actions} />);
    expect(screen.getByText("Action 1")).toBeInTheDocument();
    expect(screen.getByText("Action 2")).toBeInTheDocument();
  });

  it("calls the action function when button is clicked", () => {
    const mockFn = jest.fn();
    const actions = [{ name: "Click me", function: mockFn }];
    render(<Section {...defaultProps} actions={actions} />);
    fireEvent.click(screen.getByText("Click me"));
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it("disables button when action is disabled", () => {
    const mockFn = jest.fn();
    const actions = [{ name: "Disabled", function: mockFn, disabled: true }];
    render(<Section {...defaultProps} actions={actions} />);
    const button = screen.getByText("Disabled").closest("button");
    expect(button).toBeDisabled();
  });

  it("applies disabled styles when action is disabled", () => {
    const mockFn = jest.fn();
    const actions = [{ name: "Disabled", function: mockFn, disabled: true }];
    render(<Section {...defaultProps} actions={actions} />);
    const button = screen.getByText("Disabled").closest("button");
    expect(button).toHaveClass("opacity-50", "cursor-not-allowed");
  });

  it("enables button when action is not disabled", () => {
    const mockFn = jest.fn();
    const actions = [{ name: "Enabled", function: mockFn, disabled: false }];
    render(<Section {...defaultProps} actions={actions} />);
    const button = screen.getByText("Enabled").closest("button");
    expect(button).not.toBeDisabled();
  });

  it("renders multiple actions", () => {
    const actions = [
      { name: "Action 1", function: jest.fn() },
      { name: "Action 2", function: jest.fn() },
      { name: "Action 3", function: jest.fn() },
    ];
    render(<Section {...defaultProps} actions={actions} />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("renders without description", () => {
    render(<Section {...defaultProps} />);
    expect(screen.getByText("Test Section")).toBeInTheDocument();
  });

  it("renders without filepath", () => {
    render(<Section {...defaultProps} />);
    // When filepath is undefined, the component still renders "@"
    expect(screen.getByText("@")).toBeInTheDocument();
  });

  it("renders without children", () => {
    render(<Section {...defaultProps} />);
    expect(screen.getByText("Test Section")).toBeInTheDocument();
  });

  it("renders with empty actions array", () => {
    render(<Section {...defaultProps} actions={[]} />);
    expect(screen.getByText("Test Section")).toBeInTheDocument();
  });
});
