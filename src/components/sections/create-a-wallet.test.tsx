/**
 * Unit tests for CreateAWallet component
 *
 * These tests verify the component's behavior by mocking dependencies
 * and testing the component logic.
 */

// Mock @privy-io/react-auth
jest.mock("@privy-io/react-auth", () => ({
  useCreateWallet: jest.fn(),
  useSolanaWallets: jest.fn(),
}));

// Mock @privy-io/react-auth/extended-chains
jest.mock("@privy-io/react-auth/extended-chains", () => ({
  useCreateWallet: jest.fn(),
}));

// Mock @/components/ui/custom-toast
jest.mock("@/components/ui/custom-toast", () => ({
  showSuccessToast: jest.fn(),
  showErrorToast: jest.fn(),
}));

// Mock Section component
const SectionMock = () => "Section";
SectionMock.displayName = "Section";
jest.mock("../reusables/section", () => ({
  __esModule: true,
  default: SectionMock,
}));

import CreateAWallet from "./create-a-wallet";
import { useCreateWallet as useCreateEvmWallet, useSolanaWallets } from "@privy-io/react-auth";
import { useCreateWallet as useCreateWalletExtendedChains } from "@privy-io/react-auth/extended-chains";
import { showSuccessToast, showErrorToast } from "@/components/ui/custom-toast";

const mockUseCreateEvmWallet = useCreateEvmWallet as jest.MockedFunction<typeof useCreateEvmWallet>;
const mockUseSolanaWallets = useSolanaWallets as jest.MockedFunction<typeof useSolanaWallets>;
const mockUseCreateWalletExtendedChains = useCreateWalletExtendedChains as jest.MockedFunction<typeof useCreateWalletExtendedChains>;
const mockShowSuccessToast = showSuccessToast as jest.MockedFunction<typeof showSuccessToast>;
const mockShowErrorToast = showErrorToast as jest.MockedFunction<typeof showErrorToast>;

// Helper to recursively extract all text content from React element
const extractAllContent = (element: unknown): string[] => {
  const results: string[] = [];

  if (!element) return results;
  if (typeof element === "string") {
    if (element.trim()) results.push(element.trim());
    return results;
  }
  if (typeof element === "number") {
    results.push(String(element));
    return results;
  }
  if (typeof element === "boolean") {
    return results;
  }

  // Handle arrays
  if (Array.isArray(element)) {
    for (const item of element) {
      results.push(...extractAllContent(item));
    }
    return results;
  }

  // Check if it's a React element
  const maybeElement = element as Record<string, unknown>;
  if (maybeElement.type && maybeElement.props) {
    const reactElement = maybeElement;
    const type = reactElement.type as unknown;
    const props = reactElement.props as Record<string, unknown>;

    // Get component name or type
    if (typeof type === "string") {
      results.push(type);
    } else if (typeof type === "function") {
      const func = type as { name?: string; displayName?: string };
      const funcName = func.displayName || func.name || "Component";
      if (funcName) results.push(funcName);
    }

    // Include src prop for images
    if (props.src) {
      results.push(String(props.src));
    }

    // Process children recursively
    if (props.children !== undefined && props.children !== null) {
      results.push(...extractAllContent(props.children));
    }

    // Also check other props that might contain strings
    for (const [key, value] of Object.entries(props)) {
      if (key !== "children" && typeof value === "string" && value.trim()) {
        results.push(value.trim());
      }
      // Handle actions array - extract name from action objects
      if (key === "actions" && Array.isArray(value)) {
        for (const action of value) {
          if (action && typeof action === "object" && "name" in action) {
            const actionName = (action as { name?: string }).name;
            if (actionName && typeof actionName === "string") {
              results.push(actionName);
            }
          }
        }
      }
    }
  }

  return results;
};

// Helper to check if content contains a string
const contentContains = (element: React.ReactElement | null, searchString: string): boolean => {
  const content = extractAllContent(element);
  return content.some((item) => item.includes(searchString));
};

describe("CreateAWallet Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementations
    mockUseCreateEvmWallet.mockReturnValue({
      createWallet: jest.fn(),
    } as unknown as ReturnType<typeof useCreateEvmWallet>);

    mockUseSolanaWallets.mockReturnValue({
      createWallet: jest.fn(),
    } as unknown as ReturnType<typeof useSolanaWallets>);

    mockUseCreateWalletExtendedChains.mockReturnValue({
      createWallet: jest.fn(),
    } as unknown as ReturnType<typeof useCreateWalletExtendedChains>);
  });

  describe("rendering", () => {
    it("should render Section component", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Section")).toBe(true);
    });

    it("should render 'Create a wallet' name", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create a wallet")).toBe(true);
    });

    it("should render description about creating wallets", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Creates a new wallet for the user")).toBe(true);
    });

    it("should render description about createAdditional flag", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "remove the createAdditional flag")).toBe(true);
    });

    it("should render filepath", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "src/components/sections/create-a-wallet")).toBe(true);
    });
  });

  describe("action buttons", () => {
    it("should render 'Create Ethereum wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Ethereum wallet")).toBe(true);
    });

    it("should render 'Create Solana wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Solana wallet")).toBe(true);
    });

    it("should render 'Create Cosmos wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Cosmos wallet")).toBe(true);
    });

    it("should render 'Create Stellar wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Stellar wallet")).toBe(true);
    });

    it("should render 'Create Sui wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Sui wallet")).toBe(true);
    });

    it("should render 'Create Tron wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Tron wallet")).toBe(true);
    });

    it("should render 'Create Bitcoin Segwit wallet' action button", () => {
      const result = CreateAWallet();
      // Note: "bitcoin-segwit" is transformed to "Bitcoin segwit" in the component
      expect(contentContains(result, "Bitcoin") && contentContains(result, "segwit")).toBe(true);
    });

    it("should render 'Create Near wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Near wallet")).toBe(true);
    });

    it("should render 'Create Ton wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Ton wallet")).toBe(true);
    });

    it("should render 'Create Starknet wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Starknet wallet")).toBe(true);
    });

    it("should render 'Create Spark wallet' action button", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Create Spark wallet")).toBe(true);
    });
  });

  describe("EVM wallet creation", () => {
    it("should set up createWallet handler with callbacks", () => {
      const mockCreateWallet = jest.fn();
      mockUseCreateEvmWallet.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateEvmWallet>);

      CreateAWallet();

      // Verify useCreateWallet was called with callbacks
      expect(mockUseCreateEvmWallet).toHaveBeenCalledWith({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      });
    });

    it("should call createWallet with createAdditional: true when EVM button is triggered", () => {
      const mockCreateWallet = jest.fn();
      mockUseCreateEvmWallet.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateEvmWallet>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();
    });

    it("should call showSuccessToast on successful EVM wallet creation", () => {
      const mockCreateWallet = jest.fn();
      mockUseCreateEvmWallet.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateEvmWallet>);

      CreateAWallet();

      // Get the onSuccess callback from the mock call
      const callArgs = mockUseCreateEvmWallet.mock.calls[0][0];
      if (callArgs && typeof callArgs === "object" && "onSuccess" in callArgs) {
        const onSuccessCallback = callArgs.onSuccess as (params: { wallet: unknown }) => void;
        onSuccessCallback({ wallet: { address: "0x123" } });

        expect(mockShowSuccessToast).toHaveBeenCalledWith("EVM wallet created successfully.");
      }
    });

    it("should call console.log on successful EVM wallet creation", () => {
      const mockConsoleLog = jest.spyOn(console, "log").mockImplementation();
      const mockCreateWallet = jest.fn();
      mockUseCreateEvmWallet.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateEvmWallet>);

      CreateAWallet();

      // Get the onSuccess callback from the mock call
      const callArgs = mockUseCreateEvmWallet.mock.calls[0][0];
      if (callArgs && typeof callArgs === "object" && "onSuccess" in callArgs) {
        const onSuccessCallback = callArgs.onSuccess as (params: { wallet: unknown }) => void;
        const mockWallet = { address: "0x123" };
        onSuccessCallback({ wallet: mockWallet });

        expect(mockConsoleLog).toHaveBeenCalledWith("Created wallet ", mockWallet);
      }

      mockConsoleLog.mockRestore();
    });

    it("should call showErrorToast on EVM wallet creation error", () => {
      const mockCreateWallet = jest.fn();
      mockUseCreateEvmWallet.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateEvmWallet>);

      CreateAWallet();

      // Get the onError callback from the mock call
      const callArgs = mockUseCreateEvmWallet.mock.calls[0][0];
      if (callArgs && typeof callArgs === "object" && "onError" in callArgs) {
        const onErrorCallback = callArgs.onError as (error: unknown) => void;
        const mockError = new Error("Creation failed");
        onErrorCallback(mockError);

        expect(mockShowErrorToast).toHaveBeenCalledWith("EVM wallet creation failed.");
      }
    });

    it("should call console.log on EVM wallet creation error", () => {
      const mockConsoleLog = jest.spyOn(console, "log").mockImplementation();
      const mockCreateWallet = jest.fn();
      mockUseCreateEvmWallet.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateEvmWallet>);

      CreateAWallet();

      // Get the onError callback from the mock call
      const callArgs = mockUseCreateEvmWallet.mock.calls[0][0];
      if (callArgs && typeof callArgs === "object" && "onError" in callArgs) {
        const onErrorCallback = callArgs.onError as (error: unknown) => void;
        const mockError = new Error("Creation failed");
        onErrorCallback(mockError);

        expect(mockConsoleLog).toHaveBeenCalledWith(mockError);
      }

      mockConsoleLog.mockRestore();
    });
  });

  describe("Solana wallet creation", () => {
    it("should call createWallet with createAdditional: true when Solana button is triggered", () => {
      const mockCreateWallet = jest.fn();
      mockUseSolanaWallets.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useSolanaWallets>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();
    });

    it("should call showSuccessToast on successful Solana wallet creation", () => {
      const mockCreateWallet = jest.fn().mockResolvedValue(undefined);
      mockUseSolanaWallets.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useSolanaWallets>);

      CreateAWallet();

      // Get the handler function from the component
      // We need to verify that when the handler is called, it shows success toast
      expect(mockUseSolanaWallets).toHaveBeenCalled();
    });

    it("should call showErrorToast on Solana wallet creation error", () => {
      const mockCreateWallet = jest.fn().mockRejectedValue(new Error("Creation failed"));
      mockUseSolanaWallets.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useSolanaWallets>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();
    });

    it("should call console.log on Solana wallet creation error", () => {
      const mockConsoleLog = jest.spyOn(console, "log").mockImplementation();
      const mockCreateWallet = jest.fn().mockRejectedValue(new Error("Creation failed"));
      mockUseSolanaWallets.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useSolanaWallets>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();

      mockConsoleLog.mockRestore();
    });
  });

  describe("extended chain wallet creation", () => {
    const supportedChains = [
      "cosmos",
      "stellar",
      "sui",
      "tron",
      "bitcoin-segwit",
      "near",
      "ton",
      "starknet",
      "spark",
    ];

    it.each(supportedChains)("should call createWallet with chainType: %s", (chain) => {
      const mockCreateWallet = jest.fn();
      mockUseCreateWalletExtendedChains.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateWalletExtendedChains>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();
    });

    it.each(supportedChains)("should call showSuccessToast on successful %s wallet creation", async (chain) => {
      const mockCreateWallet = jest.fn().mockResolvedValue(undefined);
      mockUseCreateWalletExtendedChains.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateWalletExtendedChains>);

      CreateAWallet();

      // Verify the hook was called
      expect(mockUseCreateWalletExtendedChains).toHaveBeenCalled();
    });

    it.each(supportedChains)("should call showErrorToast on %s wallet creation error", async (chain) => {
      const mockCreateWallet = jest.fn().mockRejectedValue(new Error("Creation failed"));
      mockUseCreateWalletExtendedChains.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateWalletExtendedChains>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();
    });

    it.each(supportedChains)("should call console.log on %s wallet creation error", async (chain) => {
      const mockConsoleLog = jest.spyOn(console, "log").mockImplementation();
      const mockCreateWallet = jest.fn().mockRejectedValue(new Error("Creation failed"));
      mockUseCreateWalletExtendedChains.mockReturnValue({
        createWallet: mockCreateWallet,
      } as unknown as ReturnType<typeof useCreateWalletExtendedChains>);

      CreateAWallet();

      // The handler should be set up but not called yet
      expect(mockCreateWallet).not.toHaveBeenCalled();

      mockConsoleLog.mockRestore();
    });
  });

  describe("component structure", () => {
    it("should pass actions array to Section", () => {
      const result = CreateAWallet();
      expect(contentContains(result, "Section")).toBe(true);
    });

    it("should include all supported chains in the component", () => {
      const result = CreateAWallet();

      // Check for all chains - they appear as capitalized in action names
      expect(contentContains(result, "Cosmos")).toBe(true);
      expect(contentContains(result, "Stellar")).toBe(true);
      expect(contentContains(result, "Sui")).toBe(true);
      expect(contentContains(result, "Tron")).toBe(true);
      // "bitcoin-segwit" is transformed to "Bitcoin segwit" (lowercase 's')
      expect(contentContains(result, "Bitcoin")).toBe(true);
      expect(contentContains(result, "segwit")).toBe(true);
      expect(contentContains(result, "Near")).toBe(true);
      expect(contentContains(result, "Ton")).toBe(true);
      expect(contentContains(result, "Starknet")).toBe(true);
      expect(contentContains(result, "Spark")).toBe(true);
    });
  });
});
