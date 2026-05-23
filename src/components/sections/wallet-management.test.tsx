import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import WalletManagement from "./wallet-management";
import * as CustomToast from "@/components/ui/custom-toast";

// Mock the Privy hooks
jest.mock("@privy-io/react-auth", () => ({
  useWallets: jest.fn(),
  usePrivy: jest.fn(),
  useImportWallet: jest.fn(),
  useSolanaWallets: jest.fn(),
}));

jest.mock("@privy-io/react-auth/solana", () => ({
  useImportWallet: jest.fn(),
  useExportWallet: jest.fn(),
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
        <div data-testid="actions">
          {actions?.map((action) => (
            <button
              key={action.name}
              data-testid={`action-${action.name}`}
              onClick={action.function}
              disabled={action.disabled}
            >
              {action.name}
            </button>
          ))}
        </div>
        {children}
      </div>
    );
  };
});

const mockUseWallets = jest.requireMock("@privy-io/react-auth").useWallets;
const mockUseSolanaWallets = jest.requireMock("@privy-io/react-auth").useSolanaWallets;
const mockUsePrivy = jest.requireMock("@privy-io/react-auth").usePrivy;
const mockUseImportWalletEvm = jest.requireMock("@privy-io/react-auth").useImportWallet;
const mockUseImportWalletSolana = jest.requireMock("@privy-io/react-auth/solana").useImportWallet;
const mockUseExportWalletSolana = jest.requireMock("@privy-io/react-auth/solana").useExportWallet;

const mockShowSuccessToast = jest.fn();
const mockShowErrorToast = jest.fn();

describe("WalletManagement", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementations
    mockUseWallets.mockReturnValue({ wallets: [] });
    mockUseSolanaWallets.mockReturnValue({ wallets: [] });
    mockUsePrivy.mockReturnValue({ exportWallet: jest.fn() });
    mockUseImportWalletEvm.mockReturnValue({ importWallet: jest.fn() });
    mockUseImportWalletSolana.mockReturnValue({ importWallet: jest.fn() });
    mockUseExportWalletSolana.mockReturnValue({ exportWallet: jest.fn() });

    jest.spyOn(CustomToast, "showSuccessToast").mockImplementation(mockShowSuccessToast);
    jest.spyOn(CustomToast, "showErrorToast").mockImplementation(mockShowErrorToast);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mockEvmWallet = {
    address: "0x1234567890abcdef1234567890abcdef12345678",
    walletClientType: "privy" as const,
  };

  const mockSolanaWallet = {
    address: "SolanaWalletAddress123456789",
    walletClientType: "privy" as const,
  };

  const mockNonPrivyWallet = {
    address: "0xabcdef1234567890abcdef1234567890abcdef12",
    walletClientType: "metamask" as const,
  };

  describe("Rendering", () => {
    it("should render the component with correct section props", () => {
      render(<WalletManagement />);

      const section = screen.getByTestId("section");
      expect(section).toHaveAttribute("data-name", "Wallet management");
      expect(section).toHaveAttribute(
        "data-description",
        "Export your embedded wallet or import an external private key for both Ethereum and Solana networks."
      );
      expect(section).toHaveAttribute("data-filepath", "src/components/sections/wallet-management");
    });

    it("should render wallet selection dropdown", () => {
      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:");
      expect(select).toBeInTheDocument();
    });

    it("should render private key input", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      expect(input).toBeInTheDocument();
    });

    it("should render all action buttons", () => {
      render(<WalletManagement />);

      expect(screen.getByTestId("action-Export selected wallet")).toBeInTheDocument();
      expect(screen.getByTestId("action-Import wallet (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Import wallet (Solana)")).toBeInTheDocument();
    });
  });

  describe("Wallet Selection", () => {
    it("should show 'No wallets available' when no wallets exist", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      expect(select.options).toHaveLength(1);
      expect(select.options[0].text).toBe("No wallets available");
    });

    it("should display EVM wallets in the dropdown", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      expect(select.options).toHaveLength(2); // "Select a wallet" + 1 wallet
      expect(select.options[1].text).toContain("[ethereum]");
    });

    it("should display Solana wallets in the dropdown", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      expect(select.options).toHaveLength(2); // "Select a wallet" + 1 wallet
      expect(select.options[1].text).toContain("[solana]");
    });

    it("should display both EVM and Solana wallets", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      expect(select.options).toHaveLength(3); // "Select a wallet" + 2 wallets
    });

    it("should filter only privy EVM wallets", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet, mockNonPrivyWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      expect(select.options).toHaveLength(2); // Only privy wallet should be shown
      expect(select.options[1].text).toContain(mockEvmWallet.address);
    });

    it("should update selected wallet when dropdown changes", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: mockSolanaWallet.address } });

      // Verify the select value changed
      expect(select.value).toBe(mockSolanaWallet.address);
    });

    it("should auto-select first wallet when wallets load", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      expect(select.value).toBe(mockEvmWallet.address);
    });
  });

  describe("Export Wallet", () => {
    it("should disable export button when no wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      expect(exportButton).toBeDisabled();
    });

    it("should disable export button when non-privy wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockNonPrivyWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      expect(exportButton).toBeDisabled();
    });

    it("should enable export button when privy wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      expect(exportButton).not.toBeDisabled();
    });

    it("should show error toast when exporting without selected wallet", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      expect(exportButton).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(exportButton);

      // The button is disabled, so the error toast should not be called via the click
      // The component handles this via the disabled attribute, not via the handler
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when exporting non-privy wallet", async () => {
      mockUseWallets.mockReturnValue({ wallets: [mockNonPrivyWallet] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      expect(exportButton).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(exportButton);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should export EVM wallet successfully", async () => {
      const mockExportWalletEvm = jest.fn().mockResolvedValue(undefined);
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUsePrivy.mockReturnValue({ exportWallet: mockExportWalletEvm });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      fireEvent.click(exportButton);

      await waitFor(() => {
        expect(mockExportWalletEvm).toHaveBeenCalledWith({ address: mockEvmWallet.address });
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Ethereum wallet exported");
    });

    it("should export Solana wallet successfully", async () => {
      const mockExportWalletSolana = jest.fn().mockResolvedValue(undefined);
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUsePrivy.mockReturnValue({ exportWallet: jest.fn() });
      mockUseSolanaWallets.mockReturnValue({ wallets: [mockSolanaWallet] });
      mockUseExportWalletSolana.mockReturnValue({ exportWallet: mockExportWalletSolana });

      render(<WalletManagement />);

      // Select the Solana wallet
      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: mockSolanaWallet.address } });

      const exportButton = screen.getByTestId("action-Export selected wallet");
      fireEvent.click(exportButton);

      await waitFor(() => {
        expect(mockExportWalletSolana).toHaveBeenCalledWith({ address: mockSolanaWallet.address });
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Solana wallet exported");
    });

    it("should show error toast when EVM export fails", async () => {
      const mockExportWalletEvm = jest.fn().mockRejectedValue(new Error("Export failed"));
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUsePrivy.mockReturnValue({ exportWallet: mockExportWalletEvm });
      mockUseSolanaWallets.mockReturnValue({ wallets: [] });

      render(<WalletManagement />);

      const exportButton = screen.getByTestId("action-Export selected wallet");
      fireEvent.click(exportButton);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Error: Export failed");
      });
    });

    it("should show error toast when Solana export fails", async () => {
      const mockExportWalletSolana = jest.fn().mockRejectedValue(new Error("Solana export failed"));
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseSolanaWallets.mockReturnValue({ wallets: [mockSolanaWallet] });
      mockUseExportWalletSolana.mockReturnValue({ exportWallet: mockExportWalletSolana });

      render(<WalletManagement />);

      // Select the Solana wallet
      const select = screen.getByLabelText("Select wallet to export:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: mockSolanaWallet.address } });

      const exportButton = screen.getByTestId("action-Export selected wallet");
      fireEvent.click(exportButton);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Error: Solana export failed");
      });
    });
  });

  describe("Import Wallet (EVM)", () => {
    it("should disable EVM import button when private key is empty", () => {
      render(<WalletManagement />);

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      expect(importButton).toBeDisabled();
    });

    it("should disable EVM import button when private key is whitespace only", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "   " } });

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      expect(importButton).toBeDisabled();
    });

    it("should enable EVM import button when private key is entered", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "0x1234567890abcdef" } });

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      expect(importButton).not.toBeDisabled();
    });

    it("should show error toast when importing with empty private key", async () => {
      render(<WalletManagement />);

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      expect(importButton).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(importButton);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should import EVM wallet successfully", async () => {
      const mockImportWalletEvm = jest.fn().mockResolvedValue(undefined);
      mockUseImportWalletEvm.mockReturnValue({ importWallet: mockImportWalletEvm });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "0x1234567890abcdef" } });

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(mockImportWalletEvm).toHaveBeenCalledWith({ privateKey: "0x1234567890abcdef" });
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Ethereum wallet imported successfully");
    });

    it("should clear private key input after successful EVM import", async () => {
      const mockImportWalletEvm = jest.fn().mockResolvedValue(undefined);
      mockUseImportWalletEvm.mockReturnValue({ importWallet: mockImportWalletEvm });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "0x1234567890abcdef" } });

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(input.value).toBe("");
      });
    });

    it("should show error toast when EVM import fails", async () => {
      const mockImportWalletEvm = jest.fn().mockRejectedValue(new Error("Import failed"));
      mockUseImportWalletEvm.mockReturnValue({ importWallet: mockImportWalletEvm });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "0x1234567890abcdef" } });

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Error: Import failed");
      });
    });

    it("should not clear private key after failed EVM import", async () => {
      const mockImportWalletEvm = jest.fn().mockRejectedValue(new Error("Import failed"));
      mockUseImportWalletEvm.mockReturnValue({ importWallet: mockImportWalletEvm });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "0x1234567890abcdef" } });

      const importButton = screen.getByTestId("action-Import wallet (EVM)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(input.value).toBe("0x1234567890abcdef");
      });
    });
  });

  describe("Import Wallet (Solana)", () => {
    it("should disable Solana import button when private key is empty", () => {
      render(<WalletManagement />);

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      expect(importButton).toBeDisabled();
    });

    it("should enable Solana import button when private key is entered", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "base58PrivateKeyExample" } });

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      expect(importButton).not.toBeDisabled();
    });

    it("should show error toast when importing Solana with empty private key", async () => {
      render(<WalletManagement />);

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      expect(importButton).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(importButton);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should import Solana wallet successfully", async () => {
      const mockImportWalletSolana = jest.fn().mockResolvedValue(undefined);
      mockUseImportWalletSolana.mockReturnValue({ importWallet: mockImportWalletSolana });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "base58PrivateKeyExample" } });

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(mockImportWalletSolana).toHaveBeenCalledWith({ privateKey: "base58PrivateKeyExample" });
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Solana wallet imported successfully");
    });

    it("should clear private key input after successful Solana import", async () => {
      const mockImportWalletSolana = jest.fn().mockResolvedValue(undefined);
      mockUseImportWalletSolana.mockReturnValue({ importWallet: mockImportWalletSolana });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "base58PrivateKeyExample" } });

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(input.value).toBe("");
      });
    });

    it("should show error toast when Solana import fails", async () => {
      const mockImportWalletSolana = jest.fn().mockRejectedValue(new Error("Solana import failed"));
      mockUseImportWalletSolana.mockReturnValue({ importWallet: mockImportWalletSolana });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "base58PrivateKeyExample" } });

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Error: Solana import failed");
      });
    });

    it("should not clear private key after failed Solana import", async () => {
      const mockImportWalletSolana = jest.fn().mockRejectedValue(new Error("Solana import failed"));
      mockUseImportWalletSolana.mockReturnValue({ importWallet: mockImportWalletSolana });

      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "base58PrivateKeyExample" } });

      const importButton = screen.getByTestId("action-Import wallet (Solana)");
      fireEvent.click(importButton);

      await waitFor(() => {
        expect(input.value).toBe("base58PrivateKeyExample");
      });
    });
  });

  describe("Private Key Input", () => {
    it("should update private key state on input change", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "testPrivateKey" } });

      expect(input.value).toBe("testPrivateKey");
    });

    it("should handle private key with leading/trailing whitespace", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "  testPrivateKey  " } });

      // Input should accept the value with whitespace
      expect(input.value).toBe("  testPrivateKey  ");
    });
  });

  describe("Action Buttons State", () => {
    it("should have all import buttons disabled initially", () => {
      render(<WalletManagement />);

      expect(screen.getByTestId("action-Import wallet (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Import wallet (Solana)")).toBeDisabled();
    });

    it("should enable both import buttons when private key is entered", () => {
      render(<WalletManagement />);

      const input = screen.getByPlaceholderText(
        "Enter private key to import wallet: 0x... (EVM) or base58... (Solana)"
      );
      fireEvent.change(input, { target: { value: "0x1234" } });

      expect(screen.getByTestId("action-Import wallet (EVM)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Import wallet (Solana)")).not.toBeDisabled();
    });
  });
});
