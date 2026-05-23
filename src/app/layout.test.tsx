import { render, screen } from "@testing-library/react";
import RootLayout from "./layout";

// Mock the Providers component
jest.mock("@/providers/providers", () => {
  return {
    __esModule: true,
    default: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="mock-providers">{children}</div>
    ),
  };
});

// Mock next/font/local
jest.mock("next/font/local", () => {
  return () => ({
    variable: "font-mock",
  });
});

describe("RootLayout", () => {
  it("renders children within the layout", () => {
    render(<RootLayout children={<div>Test Content</div>} />);

    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("wraps children with Providers component", () => {
    render(<RootLayout children={<div>Child Content</div>} />);

    expect(screen.getByTestId("mock-providers")).toBeInTheDocument();
  });

  it("renders with multiple children", () => {
    render(
      <RootLayout
        children={
          <>
            <h1>Header</h1>
            <p>Paragraph</p>
          </>
        }
      />
    );

    expect(screen.getByText("Header")).toBeInTheDocument();
    expect(screen.getByText("Paragraph")).toBeInTheDocument();
  });

  it("renders nested children correctly", () => {
    render(
      <RootLayout
        children={
          <div>
            <span>Nested Content</span>
          </div>
        }
      />
    );

    expect(screen.getByText("Nested Content")).toBeInTheDocument();
  });

  it("renders without crashing when children is null", () => {
    expect(() => {
      render(<RootLayout children={null} />);
    }).not.toThrow();
  });
});
