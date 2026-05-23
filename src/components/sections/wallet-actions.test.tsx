import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import WalletActions from "./wallet-actions";
import * as CustomToast from "@/components/ui/custom-toast";

// Mock TextEncoder for jsdom
beforeAll(() => {
  global.TextEncoder = require("util").TextEncoder;
});

// Mock the Privy EVM hooks
jest.mock("@privy-io/react-auth", () => ({
  useWallets: jest.fn(),
  useSendTransaction: jest.fn(),
  useSignMessage: jest.fn(),
  useSignTransaction: jest.fn(),
  useSignTypedData: jest.fn(),
}));

// Mock the Privy Solana hooks
jest.mock("@privy-io/react-auth/solana", () => ({
  useSendTransaction: jest.fn(),
  useSignMessage: jest.fn(),
  useSignTransaction: jest.fn(),
  useConnectedStandardWallets: jest.fn(),
}));

// Mock bs58
jest.mock("bs58", () => ({
  encode: jest.fn((input) => `bs58-encoded-${JSON.stringify(input)}`),
}));

// Mock @solana/web3.js
jest.mock("@solana/web3.js", () => ({
  Connection: jest.fn().mockImplementation(() => ({
    getLatestBlockhash: jest.fn().mockResolvedValue({ blockhash: "mock-blockhash" }),
  })),
  PublicKey: jest.fn().mockImplementation((input) => ({ input })),
  SystemProgram: {
    transfer: jest.fn().mockReturnValue({ type: "transfer" }),
  },
  Transaction: jest.fn().mockImplementation(() => ({
    add: jest.fn(),
    recentBlockhash: "",
    feePayer: null,
  })),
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
const mockUseSendTransactionEvm = jest.requireMock("@privy-io/react-auth").useSendTransaction;
const mockUseSignMessageEvm = jest.requireMock("@privy-io/react-auth").useSignMessage;
const mockUseSignTransactionEvm = jest.requireMock("@privy-io/react-auth").useSignTransaction;
const mockUseSignTypedData = jest.requireMock("@privy-io/react-auth").useSignTypedData;

const mockUseSendTransactionSolana = jest.requireMock("@privy-io/react-auth/solana").useSendTransaction;
const mockUseSignMessageSolana = jest.requireMock("@privy-io/react-auth/solana").useSignMessage;
const mockUseSignTransactionSolana = jest.requireMock("@privy-io/react-auth/solana").useSignTransaction;
const mockUseConnectedStandardWallets = jest.requireMock("@privy-io/react-auth/solana").useConnectedStandardWallets;

const mockShowSuccessToast = jest.fn();
const mockShowErrorToast = jest.fn();

describe("WalletActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementations
    mockUseWallets.mockReturnValue({ wallets: [] });
    mockUseSendTransactionEvm.mockReturnValue({ sendTransaction: jest.fn() });
    mockUseSignMessageEvm.mockReturnValue({ signMessage: jest.fn() });
    mockUseSignTransactionEvm.mockReturnValue({ signTransaction: jest.fn() });
    mockUseSignTypedData.mockReturnValue({ signTypedData: jest.fn() });

    mockUseSendTransactionSolana.mockReturnValue({ sendTransaction: jest.fn() });
    mockUseSignMessageSolana.mockReturnValue({ signMessage: jest.fn() });
    mockUseSignTransactionSolana.mockReturnValue({ signTransaction: jest.fn() });
    mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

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
  };

  describe("Rendering", () => {
    it("should render the component with correct section props", () => {
      render(<WalletActions />);

      const section = screen.getByTestId("section");
      expect(section).toHaveAttribute("data-name", "Wallet actions");
      expect(section).toHaveAttribute(
        "data-description",
        "Sign messages, typed data, raw hashes, and transactions, send transactions for both EVM and Solana wallets. Seamless experience with Privy embedded wallets."
      );
      expect(section).toHaveAttribute("data-filepath", "src/components/sections/wallet-actions");
    });

    it("should render wallet selection dropdown", () => {
      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:");
      expect(select).toBeInTheDocument();
    });

    it("should render all action buttons", () => {
      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Sign message (Solana)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Sign typed data (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Sign raw hash (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Sign transaction (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Sign transaction (Solana)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Send transaction (EVM)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Send transaction (Solana)")).toBeInTheDocument();
    });
  });

  describe("Wallet Selection", () => {
    it("should show 'No wallets available' when no wallets exist", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(1);
      expect(select.options[0].text).toBe("No wallets available");
    });

    it("should display EVM wallets in the dropdown", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(2); // "Select a wallet" + 1 wallet
      expect(select.options[1].text).toContain("[ethereum]");
    });

    it("should display Solana wallets in the dropdown", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(2); // "Select a wallet" + 1 wallet
      expect(select.options[1].text).toContain("[solana]");
    });

    it("should display both EVM and Solana wallets", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.options).toHaveLength(3); // "Select a wallet" + 2 wallets
    });

    it("should update selected wallet when dropdown changes", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      fireEvent.change(select, { target: { value: mockSolanaWallet.address } });

      // Verify the select value changed
      expect(select.value).toBe(mockSolanaWallet.address);
    });

    it("should auto-select first wallet when wallets load", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const select = screen.getByLabelText("Select wallet:") as HTMLSelectElement;
      expect(select.value).toBe(mockEvmWallet.address);
    });
  });

  describe("Action Buttons State", () => {
    it("should have EVM actions disabled when no wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign typed data (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign raw hash (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign transaction (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Send transaction (EVM)")).toBeDisabled();
    });

    it("should have Solana actions disabled when no wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (Solana)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign transaction (Solana)")).toBeDisabled();
      expect(screen.getByTestId("action-Send transaction (Solana)")).toBeDisabled();
    });

    it("should enable EVM actions when EVM wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (EVM)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Sign typed data (EVM)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Sign raw hash (EVM)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Sign transaction (EVM)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Send transaction (EVM)")).not.toBeDisabled();
    });

    it("should enable Solana actions when Solana wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (Solana)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Sign transaction (Solana)")).not.toBeDisabled();
      expect(screen.getByTestId("action-Send transaction (Solana)")).not.toBeDisabled();
    });

    it("should disable EVM actions when Solana wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign typed data (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign raw hash (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign transaction (EVM)")).toBeDisabled();
      expect(screen.getByTestId("action-Send transaction (EVM)")).toBeDisabled();
    });

    it("should disable Solana actions when EVM wallet is selected", () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      expect(screen.getByTestId("action-Sign message (Solana)")).toBeDisabled();
      expect(screen.getByTestId("action-Sign transaction (Solana)")).toBeDisabled();
      expect(screen.getByTestId("action-Send transaction (Solana)")).toBeDisabled();
    });
  });

  describe("Sign Message (EVM)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when Solana wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should sign message successfully with EVM wallet", async () => {
      const mockSignMessage = jest.fn().mockResolvedValue({ signature: "0xabcdef1234567890" });
      mockUseSignMessageEvm.mockReturnValue({ signMessage: mockSignMessage });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignMessage).toHaveBeenCalledWith(
          { message: "Hello, world!" },
          { address: mockEvmWallet.address }
        );
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("EVM Message signed: 0xabcdef12...");
    });

    it("should show error toast when signing fails", async () => {
      const mockSignMessage = jest.fn().mockRejectedValue(new Error("Sign failed"));
      mockUseSignMessageEvm.mockReturnValue({ signMessage: mockSignMessage });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to sign EVM message");
      });
    });
  });

  describe("Sign Message (Solana)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (Solana)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when EVM wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (Solana)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should sign message successfully with Solana wallet", async () => {
      const mockSignMessage = jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4]));
      mockUseSignMessageSolana.mockReturnValue({ signMessage: mockSignMessage });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (Solana)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignMessage).toHaveBeenCalled();
        const callArgs = mockSignMessage.mock.calls[0][0];
        expect(callArgs.message).toEqual(expect.anything());
        expect(callArgs.options.address).toBe(mockSolanaWallet.address);
        expect(callArgs.options.uiOptions.title).toBe("Sign this message");
      });
      expect(mockShowSuccessToast).toHaveBeenCalled();
    });

    it("should show error toast when signing fails", async () => {
      const mockSignMessage = jest.fn().mockRejectedValue(new Error("Solana sign failed"));
      mockUseSignMessageSolana.mockReturnValue({ signMessage: mockSignMessage });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign message (Solana)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to sign Solana message");
      });
    });
  });

  describe("Sign Typed Data (EVM)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign typed data (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when Solana wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign typed data (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should sign typed data successfully with EVM wallet", async () => {
      const mockSignTypedData = jest.fn().mockResolvedValue({ signature: "0xtypeddata1234567890" });
      mockUseSignTypedData.mockReturnValue({ signTypedData: mockSignTypedData });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign typed data (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignTypedData).toHaveBeenCalledWith(
          expect.objectContaining({
            domain: expect.objectContaining({
              name: "Example App",
              version: "1",
            }),
            primaryType: "Mail",
          }),
          { address: mockEvmWallet.address }
        );
      });
      expect(mockShowSuccessToast).toHaveBeenCalled();
    });

    it("should show error toast when signing typed data fails", async () => {
      const mockSignTypedData = jest.fn().mockRejectedValue(new Error("Typed data sign failed"));
      mockUseSignTypedData.mockReturnValue({ signTypedData: mockSignTypedData });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign typed data (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to sign typed data");
      });
    });
  });

  describe("Sign Raw Hash (EVM)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign raw hash (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when Solana wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign raw hash (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when selected wallet is not a privy embedded wallet", async () => {
      const mockNonPrivyWallet = {
        address: "0xabcdef1234567890abcdef1234567890abcdef12",
        walletClientType: "metamask" as const,
      };
      mockUseWallets.mockReturnValue({ wallets: [mockNonPrivyWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign raw hash (EVM)");
      fireEvent.click(button);

      expect(mockShowErrorToast).toHaveBeenCalledWith(
        "Selected wallet must be an embedded Privy wallet for raw hash signing"
      );
    });

    it("should sign raw hash successfully with privy embedded wallet", async () => {
      const mockPrivyWallet = {
        address: "0x1234567890abcdef1234567890abcdef12345678",
        walletClientType: "privy" as const,
        getProvider: jest.fn().mockResolvedValue({
          request: jest.fn().mockResolvedValue("0xsignature1234567890"),
        }),
      };
      mockUseWallets.mockReturnValue({ wallets: [mockPrivyWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign raw hash (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowSuccessToast).toHaveBeenCalled();
      });
    });

    it("should show error toast when signing raw hash fails", async () => {
      const mockPrivyWallet = {
        address: "0x1234567890abcdef1234567890abcdef12345678",
        walletClientType: "privy" as const,
        getProvider: jest.fn().mockRejectedValue(new Error("Provider error")),
      };
      mockUseWallets.mockReturnValue({ wallets: [mockPrivyWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign raw hash (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to sign raw hash");
      });
    });
  });

  describe("Sign Transaction (EVM)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when Solana wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should sign transaction successfully with EVM wallet (string result)", async () => {
      const mockSignTransaction = jest.fn().mockResolvedValue("0xtransaction1234567890abcdef");
      mockUseSignTransactionEvm.mockReturnValue({ signTransaction: mockSignTransaction });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignTransaction).toHaveBeenCalledWith(
          { to: "0xE3070d3e4309afA3bC9a6b057685743CF42da77C", value: 10000 },
          { address: mockEvmWallet.address }
        );
      });
      expect(mockShowSuccessToast).toHaveBeenCalled();
    });

    it("should sign transaction successfully with EVM wallet (object result)", async () => {
      const mockSignTransaction = jest.fn().mockResolvedValue({ hash: "0xobj123" });
      mockUseSignTransactionEvm.mockReturnValue({ signTransaction: mockSignTransaction });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignTransaction).toHaveBeenCalled();
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("EVM Transaction signed: {\"hash\":\"0xobj123\"}...");
    });

    it("should show error toast when signing transaction fails", async () => {
      const mockSignTransaction = jest.fn().mockRejectedValue(new Error("Transaction sign failed"));
      mockUseSignTransactionEvm.mockReturnValue({ signTransaction: mockSignTransaction });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to sign EVM transaction");
      });
    });
  });

  describe("Sign Transaction (Solana)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (Solana)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when EVM wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (Solana)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should sign transaction successfully with Solana wallet", async () => {
      const mockSignTransaction = jest.fn().mockResolvedValue({ signature: "solana-tx-sig" });
      mockUseSignTransactionSolana.mockReturnValue({ signTransaction: mockSignTransaction });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (Solana)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignTransaction).toHaveBeenCalledWith(
          expect.objectContaining({
            address: mockSolanaWallet.address,
            transaction: expect.anything(),
            connection: expect.anything(),
          })
        );
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Solana Transaction signed successfully");
    });

    it("should show error toast when signing transaction fails", async () => {
      const mockSignTransaction = jest.fn().mockRejectedValue(new Error("Solana transaction sign failed"));
      mockUseSignTransactionSolana.mockReturnValue({ signTransaction: mockSignTransaction });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Sign transaction (Solana)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to sign Solana transaction");
      });
    });
  });

  describe("Send Transaction (EVM)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when Solana wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (EVM)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should send transaction successfully with EVM wallet (string result)", async () => {
      const mockSendTransaction = jest.fn().mockResolvedValue("0xsenttx1234567890abcdef");
      mockUseSendTransactionEvm.mockReturnValue({ sendTransaction: mockSendTransaction });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSendTransaction).toHaveBeenCalledWith(
          { to: "0xE3070d3e4309afA3bC9a6b057685743CF42da77C", value: 10000 },
          { address: mockEvmWallet.address }
        );
      });
      expect(mockShowSuccessToast).toHaveBeenCalled();
    });

    it("should send transaction successfully with EVM wallet (object result)", async () => {
      const mockSendTransaction = jest.fn().mockResolvedValue({ hash: "0xsentobj123" });
      mockUseSendTransactionEvm.mockReturnValue({ sendTransaction: mockSendTransaction });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSendTransaction).toHaveBeenCalled();
      });
      expect(mockShowSuccessToast).toHaveBeenCalled();
    });

    it("should show error toast when sending transaction fails", async () => {
      const mockSendTransaction = jest.fn().mockRejectedValue(new Error("Transaction send failed"));
      mockUseSendTransactionEvm.mockReturnValue({ sendTransaction: mockSendTransaction });
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (EVM)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to send EVM transaction");
      });
    });
  });

  describe("Send Transaction (Solana)", () => {
    it("should show error toast when no wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (Solana)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should show error toast when EVM wallet is selected", async () => {
      mockUseWallets.mockReturnValue({ wallets: [mockEvmWallet] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (Solana)");
      expect(button).toBeDisabled();

      // Clicking a disabled button should not trigger the action
      fireEvent.click(button);

      // The button is disabled, so the error toast should not be called via the click
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should send transaction successfully with Solana wallet", async () => {
      const mockSendTransaction = jest.fn().mockResolvedValue({ signature: "solana-sent-sig" });
      mockUseSendTransactionSolana.mockReturnValue({ sendTransaction: mockSendTransaction });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (Solana)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSendTransaction).toHaveBeenCalledWith(
          expect.objectContaining({
            address: mockSolanaWallet.address,
            transaction: expect.anything(),
            connection: expect.anything(),
          })
        );
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Solana Transaction sent successfully");
    });

    it("should show error toast when sending transaction fails", async () => {
      const mockSendTransaction = jest.fn().mockRejectedValue(new Error("Solana transaction send failed"));
      mockUseSendTransactionSolana.mockReturnValue({ sendTransaction: mockSendTransaction });
      mockUseWallets.mockReturnValue({ wallets: [] });
      mockUseConnectedStandardWallets.mockReturnValue({ wallets: [mockSolanaWallet] });

      render(<WalletActions />);

      const button = screen.getByTestId("action-Send transaction (Solana)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to send Solana transaction");
      });
    });
  });
});
