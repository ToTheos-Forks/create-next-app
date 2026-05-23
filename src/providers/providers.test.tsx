import { render, screen } from "@testing-library/react";
import Providers from "./providers";

// Mock @privy-io/react-auth
jest.mock("@privy-io/react-auth", () => ({
  PrivyProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="privy-provider">{children}</div>
  ),
}));

// Mock @privy-io/react-auth/solana
jest.mock("@privy-io/react-auth/solana", () => ({
  toSolanaWalletConnectors: () => [],
}));

describe("Providers", () => {
  it("renders children within PrivyProvider", () => {
    render(
      <Providers>
        <div>Test Child</div>
      </Providers>
    );

    expect(screen.getByText("Test Child")).toBeInTheDocument();
    expect(screen.getByTestId("privy-provider")).toBeInTheDocument();
  });

  it("renders multiple children correctly", () => {
    render(
      <Providers>
        <span>Child 1</span>
        <span>Child 2</span>
      </Providers>
    );

    expect(screen.getByText("Child 1")).toBeInTheDocument();
    expect(screen.getByText("Child 2")).toBeInTheDocument();
  });

  it("renders with empty fragment as children", () => {
    const { container } = render(<Providers><></></Providers>);
    expect(container).toBeInTheDocument();
  });
});
