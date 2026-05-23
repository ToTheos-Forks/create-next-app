import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import FundWallet from "./fund-wallet";
import { useFundWallet as useFundWalletEvm } from "@privy-io/react-auth";
import { useWallets as useWalletsEvm } from "@privy-io/react-auth";
import { useSolanaWallets as useWalletsSolana } from "@privy-io/react-auth";
import { useFundWallet as useFundWalletSolana } from "@privy-io/react-auth/solana";
import * as toastModule from "../ui/custom-toast";

// Mock the Privy hooks
jest.mock("@privy-io/react-auth", () => ({
  useFundWallet: jest.fn(),
  useWallets: jest.fn(),
  useSolanaWallets: jest.fn(),
}));

jest.mock("@privy-io/react-auth/solana", () => ({
  useFundWallet: jest.fn(),
}));

jest.mock("../ui/custom-toast", () => ({
  showErrorToast: jest.fn(),
}));

// Mock the Section component
jest.mock("../reusables/section", () => {
  return function MockSection({
    children,
    actions,
    name,
    description,
    filepath,
  }: {
    children: React.ReactNode;
    actions?: Array<{
      name: string;
      function: () => void;
      disabled: boolean;
    }>;
    name: string;
    description: string;
    filepath: string;
  }) {
    return (
      <div data-testid="section" data-name={name} data-description={description} data-filepath={filepath}>
        {children}
        <div data-testid="actions">
          {actions?.map((action, index) => (
            <button
              key={index}
              data-testid={`action-${action.name}`}
              data-disabled={action.disabled}
              onClick={(e: React.MouseEvent) => {
                e.preventDefault();
                action.function();
              }}
            >
              {action.name}
            </button>
          ))}
        </div>
      </div>
    );
  };
});

const mockUseWalletsEvm = useWalletsEvm as jest.MockedFunction<typeof useWalletsEvm>;
const mockUseWalletsSolana = useWalletsSolana as jest.MockedFunction<typeof useWalletsSolana>;
const mockUseFundWalletEvm = useFundWalletEvm as jest.MockedFunction<typeof useFundWalletEvm>;
const mockUseFundWalletSolana = useFundWalletSolana as jest.MockedFunction<typeof useFundWalletSolana>;
const mockShowErrorToast = toastModule.showErrorToast as jest.MockedFunction<typeof toastModule.showErrorToast>;

type MockWallet = {
  address: string;
  type: "ethereum" | "solana";
  chainId?: string;
  fund?: () => void;
  switchChain?: () => void;
  isConnected?: () => Promise<boolean>;
  disconnect?: () => void;
  walletClientType?: string;
  connectorType?: string;
  imported?: boolean;
  meta?: { name: string; id: string; icon?: string };
  connectedAt?: number;
};

describe("FundWallet", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = (
    evmWallets: MockWallet[] = [],
    solanaWallets: MockWallet[] = []
  ) => {
    mockUseWalletsEvm.mockReturnValue({ wallets: evmWallets } as unknown as ReturnType<typeof useWalletsEvm>);
    mockUseWalletsSolana.mockReturnValue({ wallets: solanaWallets } as unknown as ReturnType<typeof useWalletsSolana>);
    mockUseFundWalletEvm.mockReturnValue({ fundWallet: jest.fn() });
    mockUseFundWalletSolana.mockReturnValue({ fundWallet: jest.fn() });

    return render(<FundWallet />);
  };

  describe("rendering", () => {
    it("should render the component with correct section data", () => {
      setup();

      const section = screen.getByTestId("section");
      expect(section).toHaveAttribute("data-name", "Fund wallet");
      expect(section).toHaveAttribute(
        "data-description",
        "Fund wallet using a card, exchange, or external wallet. Privy has bridging integration out of the box powered by Relay reservoir."
      );
      expect(section).toHaveAttribute("data-filepath", "src/components/sections/fund-wallet");
    });

    it("should render a select element", () => {
      setup();

      const select = screen.getByLabelText("Select wallet:");
      expect(select).toBeInTheDocument();
    });

    it("should show 'No wallets available' when no wallets are connected", () => {
      setup();

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options[0]).toHaveTextContent("No wallets available");
    });
  });

  describe("wallet selection", () => {
    it("should populate select with EVM wallets", () => {
      const evmWallets: MockWallet[] = [
        { address: "0x123", type: "ethereum" },
        { address: "0x456", type: "ethereum" },
      ];
      setup(evmWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(3); // "Select a wallet" + 2 wallets
      expect(select.options[1]).toHaveTextContent("0x123 [ethereum]");
      expect(select.options[2]).toHaveTextContent("0x456 [ethereum]");
    });

    it("should populate select with Solana wallets", () => {
      const solanaWallets: MockWallet[] = [
        { address: "sol123", type: "solana" },
        { address: "sol456", type: "solana" },
      ];
      setup([], solanaWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(3); // "Select a wallet" + 2 wallets
      expect(select.options[1]).toHaveTextContent("sol123 [solana]");
      expect(select.options[2]).toHaveTextContent("sol456 [solana]");
    });

    it("should populate select with both EVM and Solana wallets", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(3); // "Select a wallet" + 2 wallets
    });

    it("should select first wallet by default when wallets are available", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }, { address: "0x456", type: "ethereum" }];
      setup(evmWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.value).toBe("0x123");
    });

    it("should update selected wallet when user changes selection", () => {
      const evmWallets: MockWallet[] = [
        { address: "0x123", type: "ethereum" },
        { address: "0x456", type: "ethereum" },
      ];
      setup(evmWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "0x456" } });
      expect(select.value).toBe("0x456");
    });

    it("should allow selecting 'Select a wallet' option", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      setup(evmWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "" } });
      // Note: The component's useEffect will reset the selection to the first wallet
      // because selectedWallet becomes null and the effect runs again
      expect(select.value).toBe("0x123");
    });
  });

  describe("action buttons", () => {
    it("should render all four action buttons", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      expect(screen.getByTestId("action-Fund ETH")).toBeInTheDocument();
      expect(screen.getByTestId("action-Fund USDC (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Fund SOL")).toBeInTheDocument();
      expect(screen.getByTestId("action-Fund USDC (Solana)")).toBeInTheDocument();
    });

    it("should disable Solana actions when EVM wallet is selected", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      // First wallet (EVM) is selected by default
      expect(screen.getByTestId("action-Fund SOL")).toHaveAttribute("data-disabled", "true");
      expect(screen.getByTestId("action-Fund USDC (Solana)")).toHaveAttribute("data-disabled", "true");
    });

    it("should disable EVM actions when Solana wallet is selected", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      // Select Solana wallet
      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "sol123" } });

      expect(screen.getByTestId("action-Fund ETH")).toHaveAttribute("data-disabled", "true");
      expect(screen.getByTestId("action-Fund USDC (EVM)")).toHaveAttribute("data-disabled", "true");
    });

    it("should enable EVM actions when EVM wallet is selected", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      // EVM wallet is selected by default
      expect(screen.getByTestId("action-Fund ETH")).toHaveAttribute("data-disabled", "false");
      expect(screen.getByTestId("action-Fund USDC (EVM)")).toHaveAttribute("data-disabled", "false");
    });

    it("should enable Solana actions when Solana wallet is selected", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      // Select Solana wallet
      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "sol123" } });

      expect(screen.getByTestId("action-Fund SOL")).toHaveAttribute("data-disabled", "false");
      expect(screen.getByTestId("action-Fund USDC (Solana)")).toHaveAttribute("data-disabled", "false");
    });
  });

  describe("fund wallet handlers", () => {
    it("should call fundWalletEvm with correct params for Fund ETH action", () => {
      const mockFundWalletEvm = jest.fn();
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      mockUseWalletsEvm.mockReturnValue({ wallets: evmWallets } as unknown as ReturnType<typeof useWalletsEvm>);
      mockUseWalletsSolana.mockReturnValue({ wallets: [] } as unknown as ReturnType<typeof useWalletsSolana>);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: mockFundWalletEvm });
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: jest.fn() });

      render(<FundWallet />);

      const fundEthButton = screen.getByTestId("action-Fund ETH");
      fireEvent.click(fundEthButton);

      expect(mockFundWalletEvm).toHaveBeenCalledWith("0x123", {
        amount: "1",
      });
    });

    it("should call fundWalletEvm with USDC asset for Fund USDC (EVM) action", () => {
      const mockFundWalletEvm = jest.fn();
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      mockUseWalletsEvm.mockReturnValue({ wallets: evmWallets } as unknown as ReturnType<typeof useWalletsEvm>);
      mockUseWalletsSolana.mockReturnValue({ wallets: [] } as unknown as ReturnType<typeof useWalletsSolana>);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: mockFundWalletEvm });
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: jest.fn() });

      render(<FundWallet />);

      const fundUsdcEvmButton = screen.getByTestId("action-Fund USDC (EVM)");
      fireEvent.click(fundUsdcEvmButton);

      expect(mockFundWalletEvm).toHaveBeenCalledWith("0x123", {
        amount: "1",
        asset: "USDC",
      });
    });

    it("should call fundWalletSolana with correct params for Fund SOL action", () => {
      const mockFundWalletSolana = jest.fn();
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      mockUseWalletsEvm.mockReturnValue({ wallets: [] } as unknown as ReturnType<typeof useWalletsEvm>);
      mockUseWalletsSolana.mockReturnValue({ wallets: solanaWallets } as unknown as ReturnType<typeof useWalletsSolana>);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: jest.fn() });
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: mockFundWalletSolana });

      render(<FundWallet />);

      // Select Solana wallet
      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "sol123" } });

      const fundSolButton = screen.getByTestId("action-Fund SOL");
      fireEvent.click(fundSolButton);

      expect(mockFundWalletSolana).toHaveBeenCalledWith("sol123", {
        amount: "1",
      });
    });

    it("should call fundWalletSolana with USDC asset for Fund USDC (Solana) action", () => {
      const mockFundWalletSolana = jest.fn();
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      mockUseWalletsEvm.mockReturnValue({ wallets: [] } as unknown as ReturnType<typeof useWalletsEvm>);
      mockUseWalletsSolana.mockReturnValue({ wallets: solanaWallets } as unknown as ReturnType<typeof useWalletsSolana>);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: jest.fn() });
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: mockFundWalletSolana });

      render(<FundWallet />);

      // Select Solana wallet
      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "sol123" } });

      const fundUsdcSolButton = screen.getByTestId("action-Fund USDC (Solana)");
      fireEvent.click(fundUsdcSolButton);

      expect(mockFundWalletSolana).toHaveBeenCalledWith("sol123", {
        amount: "1",
        asset: "USDC",
      });
    });

    it("should show error toast when trying to fund EVM with no EVM wallet selected", () => {
      const mockFundWalletEvm = jest.fn();
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup([], solanaWallets);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: mockFundWalletEvm });

      const fundEthButton = screen.getByTestId("action-Fund ETH");
      fireEvent.click(fundEthButton);

      expect(mockFundWalletEvm).not.toHaveBeenCalled();
      expect(mockShowErrorToast).toHaveBeenCalledWith("Please select an Ethereum wallet");
    });

    it("should show error toast when trying to fund Solana with no Solana wallet selected", () => {
      const mockFundWalletSolana = jest.fn();
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      setup(evmWallets);
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: mockFundWalletSolana });

      const fundSolButton = screen.getByTestId("action-Fund SOL");
      fireEvent.click(fundSolButton);

      expect(mockFundWalletSolana).not.toHaveBeenCalled();
      expect(mockShowErrorToast).toHaveBeenCalledWith("Please select a Solana wallet");
    });

    it("should show error toast when fundWalletEvm throws an error", () => {
      const mockFundWalletEvm = jest.fn().mockImplementation(() => {
        throw new Error("Test error");
      });
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      mockUseWalletsEvm.mockReturnValue({ wallets: evmWallets } as unknown as ReturnType<typeof useWalletsEvm>);
      mockUseWalletsSolana.mockReturnValue({ wallets: [] } as unknown as ReturnType<typeof useWalletsSolana>);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: mockFundWalletEvm });
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: jest.fn() });

      render(<FundWallet />);

      // Suppress console.log in test output
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();

      const fundEthButton = screen.getByTestId("action-Fund ETH");
      fireEvent.click(fundEthButton);

      expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to fund wallet. Please try again.");
      consoleSpy.mockRestore();
    });

    it("should show error toast when fundWalletSolana throws an error", () => {
      const mockFundWalletSolana = jest.fn().mockImplementation(() => {
        throw new Error("Test error");
      });
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      mockUseWalletsEvm.mockReturnValue({ wallets: [] } as unknown as ReturnType<typeof useWalletsEvm>);
      mockUseWalletsSolana.mockReturnValue({ wallets: solanaWallets } as unknown as ReturnType<typeof useWalletsSolana>);
      mockUseFundWalletEvm.mockReturnValue({ fundWallet: jest.fn() });
      mockUseFundWalletSolana.mockReturnValue({ fundWallet: mockFundWalletSolana });

      render(<FundWallet />);

      // Select Solana wallet
      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "sol123" } });

      // Suppress console.log in test output
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();

      const fundSolButton = screen.getByTestId("action-Fund SOL");
      fireEvent.click(fundSolButton);

      expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to fund wallet. Please try again.");
      consoleSpy.mockRestore();
    });
  });

  describe("wallet type detection", () => {
    it("should correctly identify EVM wallet type", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      // EVM wallet selected by default - EVM actions should be enabled
      expect(screen.getByTestId("action-Fund ETH")).toHaveAttribute("data-disabled", "false");
    });

    it("should correctly identify Solana wallet type", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      // Select Solana wallet
      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "sol123" } });

      // Solana wallet selected - Solana actions should be enabled
      expect(screen.getByTestId("action-Fund SOL")).toHaveAttribute("data-disabled", "false");
    });
  });

  describe("edge cases", () => {
    it("should handle empty wallet address selection gracefully", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      setup(evmWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: "" } });

      // Note: The component's useEffect will reset the selection to the first wallet
      // So the EVM actions remain enabled
      expect(screen.getByTestId("action-Fund ETH")).toHaveAttribute("data-disabled", "false");
      expect(screen.getByTestId("action-Fund SOL")).toHaveAttribute("data-disabled", "true");
    });

    it("should handle multiple wallet type switching", () => {
      const evmWallets: MockWallet[] = [{ address: "0x123", type: "ethereum" }];
      const solanaWallets: MockWallet[] = [{ address: "sol123", type: "solana" }];
      setup(evmWallets, solanaWallets);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;

      // Switch to Solana
      fireEvent.change(select, { target: { value: "sol123" } });
      expect(screen.getByTestId("action-Fund SOL")).toHaveAttribute("data-disabled", "false");

      // Switch back to EVM
      fireEvent.change(select, { target: { value: "0x123" } });
      expect(screen.getByTestId("action-Fund ETH")).toHaveAttribute("data-disabled", "false");
    });
  });
});
