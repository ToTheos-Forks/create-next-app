import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import UnlinkAccounts from "./unlink-accounts";
import * as CustomToast from "@/components/ui/custom-toast";

// Mock the usePrivy hook from @privy-io/react-auth
jest.mock("@privy-io/react-auth", () => ({
  usePrivy: jest.fn(),
}));

// Mock the Section component
jest.mock("../reusables/section", () => {
  return function MockSection({
    actions,
    name,
    description,
    filepath,
  }: {
    actions?: Array<{
      name: string;
      function: () => void;
      disabled?: boolean;
    }>;
    name: string;
    description: string;
    filepath: string;
  }) {
    return (
      <div data-testid="section" data-name={name} data-description={description} data-filepath={filepath}>
        <div data-testid="actions">
          {actions?.map((action, index) => (
            <button
              key={index}
              data-testid={`action-${action.name}`}
              onClick={action.function}
              disabled={action.disabled}
            >
              {action.name}
            </button>
          ))}
        </div>
      </div>
    );
  };
});

const mockUsePrivy = jest.requireMock("@privy-io/react-auth").usePrivy;

const mockShowSuccessToast = jest.fn();
const mockShowErrorToast = jest.fn();

describe("UnlinkAccounts", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementation - no user, no linked accounts
    mockUsePrivy.mockReturnValue({
      user: null,
      unlinkEmail: jest.fn(),
      unlinkPhone: jest.fn(),
      unlinkWallet: jest.fn(),
      unlinkGoogle: jest.fn(),
      unlinkTwitter: jest.fn(),
      unlinkDiscord: jest.fn(),
      unlinkGithub: jest.fn(),
      unlinkSpotify: jest.fn(),
      unlinkInstagram: jest.fn(),
      unlinkTiktok: jest.fn(),
      unlinkLine: jest.fn(),
      unlinkLinkedIn: jest.fn(),
      unlinkApple: jest.fn(),
      unlinkFarcaster: jest.fn(),
      unlinkTelegram: jest.fn(),
      unlinkPasskey: jest.fn(),
    });

    jest.spyOn(CustomToast, "showSuccessToast").mockImplementation(mockShowSuccessToast);
    jest.spyOn(CustomToast, "showErrorToast").mockImplementation(mockShowErrorToast);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("Rendering", () => {
    it("should render the component with correct section props", () => {
      render(<UnlinkAccounts />);

      const section = screen.getByTestId("section");
      expect(section).toHaveAttribute("data-name", "Unlink accounts");
      expect(section).toHaveAttribute(
        "data-description",
        "Unlink social accounts or external wallets from the current user."
      );
      expect(section).toHaveAttribute("data-filepath", "src/components/sections/unlink-accounts");
    });

    it("should render with no actions when user is null", () => {
      mockUsePrivy.mockReturnValue({
        user: null,
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const actionsContainer = screen.getByTestId("actions");
      expect(actionsContainer.children).toHaveLength(0);
    });

    it("should render with no actions when user has no linked accounts", () => {
      mockUsePrivy.mockReturnValue({
        user: { linkedAccounts: [] },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const actionsContainer = screen.getByTestId("actions");
      expect(actionsContainer.children).toHaveLength(0);
    });
  });

  describe("Email Unlinking", () => {
    it("should show email unlink action when email account is linked", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "email" }],
          email: { address: "test@example.com" },
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Email (test@e...)")).toBeInTheDocument();
    });

    it("should successfully unlink email account", async () => {
      const mockUnlinkEmail = jest.fn().mockResolvedValue(undefined);
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "email" }],
          email: { address: "test@example.com" },
        },
        unlinkEmail: mockUnlinkEmail,
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Email (test@e...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockUnlinkEmail).toHaveBeenCalledWith("test@example.com");
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Email account unlinked successfully");
    });

    it("should show error toast when email unlinking fails", async () => {
      const mockUnlinkEmail = jest.fn().mockRejectedValue(new Error("Unlink failed"));
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "email" }],
          email: { address: "test@example.com" },
        },
        unlinkEmail: mockUnlinkEmail,
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Email (test@e...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to unlink email account");
      });
    });
  });

  describe("Phone Unlinking", () => {
    it("should show phone unlink action when phone account is linked", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "phone" }],
          phone: { number: "+1234567890" },
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Phone (+12345...)")).toBeInTheDocument();
    });

    it("should successfully unlink phone account", async () => {
      const mockUnlinkPhone = jest.fn().mockResolvedValue(undefined);
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "phone" }],
          phone: { number: "+1234567890" },
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: mockUnlinkPhone,
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Phone (+12345...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockUnlinkPhone).toHaveBeenCalledWith("+1234567890");
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Phone account unlinked successfully");
    });

    it("should show error toast when phone unlinking fails", async () => {
      const mockUnlinkPhone = jest.fn().mockRejectedValue(new Error("Unlink failed"));
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "phone" }],
          phone: { number: "+1234567890" },
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: mockUnlinkPhone,
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Phone (+12345...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to unlink phone account");
      });
    });
  });

  describe("Wallet Unlinking", () => {
    it("should show wallet unlink action for external wallets only", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [
            { type: "wallet", address: "0x1234567890abcdef1234567890abcdef12345678", walletClientType: "metamask" },
            { type: "wallet", address: "0xabcdef1234567890abcdef1234567890abcdef12", walletClientType: "privy" },
            { type: "wallet", address: "0x9876543210fedcba9876543210fedcba98765432", walletClientType: "privy-v2" },
          ],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Wallet (0x1234...)")).toBeInTheDocument();
      expect(screen.queryByTestId("action-Unlink Wallet (0xabcd...)")).not.toBeInTheDocument();
      expect(screen.queryByTestId("action-Unlink Wallet (0x9876...)")).not.toBeInTheDocument();
    });

    it("should not show wallet unlink action when walletClientType is undefined", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [
            { type: "wallet", address: "0x1234567890abcdef1234567890abcdef12345678" },
          ],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.queryByTestId("action-Unlink Wallet (0x1234...)")).not.toBeInTheDocument();
    });

    it("should successfully unlink external wallet", async () => {
      const mockUnlinkWallet = jest.fn().mockResolvedValue(undefined);
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [
            { type: "wallet", address: "0x1234567890abcdef1234567890abcdef12345678", walletClientType: "metamask" },
          ],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: mockUnlinkWallet,
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Wallet (0x1234...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockUnlinkWallet).toHaveBeenCalledWith("0x1234567890abcdef1234567890abcdef12345678");
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Wallet account unlinked successfully");
    });

    it("should show error toast when wallet unlinking fails", async () => {
      const mockUnlinkWallet = jest.fn().mockRejectedValue(new Error("Unlink failed"));
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [
            { type: "wallet", address: "0x1234567890abcdef1234567890abcdef12345678", walletClientType: "metamask" },
          ],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: mockUnlinkWallet,
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Wallet (0x1234...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to unlink wallet account");
      });
    });
  });

  describe("OAuth Provider Unlinking", () => {
    const oauthProviders = [
      { type: "google_oauth", subject: "google-subject-123", name: "Google", fnName: "unlinkGoogle", successMsg: "Google account unlinked successfully", errorMsg: "Failed to unlink Google account" },
      { type: "apple_oauth", subject: "apple-subject-123", name: "Apple", fnName: "unlinkApple", successMsg: "Apple account unlinked successfully", errorMsg: "Failed to unlink Apple account" },
      { type: "twitter_oauth", subject: "twitter-subject-123", name: "Twitter", fnName: "unlinkTwitter", successMsg: "Twitter account unlinked successfully", errorMsg: "Failed to unlink Twitter account" },
      { type: "discord_oauth", subject: "discord-subject-123", name: "Discord", fnName: "unlinkDiscord", successMsg: "Discord account unlinked successfully", errorMsg: "Failed to unlink Discord account" },
      { type: "github_oauth", subject: "github-subject-123", name: "GitHub", fnName: "unlinkGithub", successMsg: "GitHub account unlinked successfully", errorMsg: "Failed to unlink GitHub account" },
      { type: "linkedin_oauth", subject: "linkedin-subject-123", name: "LinkedIn", fnName: "unlinkLinkedIn", successMsg: "LinkedIn account unlinked successfully", errorMsg: "Failed to unlink LinkedIn account" },
      { type: "tiktok_oauth", subject: "tiktok-subject-123", name: "Tiktok", fnName: "unlinkTiktok", successMsg: "Tiktok account unlinked successfully", errorMsg: "Failed to unlink Tiktok account" },
      { type: "line_oauth", subject: "line-subject-123", name: "Line", fnName: "unlinkLine", successMsg: "Line account unlinked successfully", errorMsg: "Failed to unlink Line account" },
      { type: "spotify_oauth", subject: "spotify-subject-123", name: "Spotify", fnName: "unlinkSpotify", successMsg: "Spotify account unlinked successfully", errorMsg: "Failed to unlink Spotify account" },
      { type: "instagram_oauth", subject: "instagram-subject-123", name: "Instagram", fnName: "unlinkInstagram", successMsg: "Instagram account unlinked successfully", errorMsg: "Failed to unlink Instagram account" },
    ];

    oauthProviders.forEach((provider) => {
      it(`should show ${provider.name} unlink action when ${provider.name} account is linked`, () => {
        mockUsePrivy.mockReturnValue({
          user: {
            linkedAccounts: [{ type: provider.type, subject: provider.subject }],
          },
          unlinkEmail: jest.fn(),
          unlinkPhone: jest.fn(),
          unlinkWallet: jest.fn(),
          unlinkGoogle: jest.fn(),
          unlinkTwitter: jest.fn(),
          unlinkDiscord: jest.fn(),
          unlinkGithub: jest.fn(),
          unlinkSpotify: jest.fn(),
          unlinkInstagram: jest.fn(),
          unlinkTiktok: jest.fn(),
          unlinkLine: jest.fn(),
          unlinkLinkedIn: jest.fn(),
          unlinkApple: jest.fn(),
          unlinkFarcaster: jest.fn(),
          unlinkTelegram: jest.fn(),
          unlinkPasskey: jest.fn(),
        });

        render(<UnlinkAccounts />);

        expect(screen.getByTestId(`action-Unlink ${provider.name} (${provider.subject.slice(0, 6)}...)`)).toBeInTheDocument();
      });

      it(`should successfully unlink ${provider.name} account`, async () => {
        const mockUnlinkFn = jest.fn().mockResolvedValue(undefined);
        mockUsePrivy.mockReturnValue({
          user: {
            linkedAccounts: [{ type: provider.type, subject: provider.subject }],
          },
          unlinkEmail: jest.fn(),
          unlinkPhone: jest.fn(),
          unlinkWallet: jest.fn(),
          unlinkGoogle: provider.fnName === "unlinkGoogle" ? mockUnlinkFn : jest.fn(),
          unlinkTwitter: provider.fnName === "unlinkTwitter" ? mockUnlinkFn : jest.fn(),
          unlinkDiscord: provider.fnName === "unlinkDiscord" ? mockUnlinkFn : jest.fn(),
          unlinkGithub: provider.fnName === "unlinkGithub" ? mockUnlinkFn : jest.fn(),
          unlinkSpotify: provider.fnName === "unlinkSpotify" ? mockUnlinkFn : jest.fn(),
          unlinkInstagram: provider.fnName === "unlinkInstagram" ? mockUnlinkFn : jest.fn(),
          unlinkTiktok: provider.fnName === "unlinkTiktok" ? mockUnlinkFn : jest.fn(),
          unlinkLine: provider.fnName === "unlinkLine" ? mockUnlinkFn : jest.fn(),
          unlinkLinkedIn: provider.fnName === "unlinkLinkedIn" ? mockUnlinkFn : jest.fn(),
          unlinkApple: provider.fnName === "unlinkApple" ? mockUnlinkFn : jest.fn(),
          unlinkFarcaster: jest.fn(),
          unlinkTelegram: jest.fn(),
          unlinkPasskey: jest.fn(),
        });

        render(<UnlinkAccounts />);

        const button = screen.getByTestId(`action-Unlink ${provider.name} (${provider.subject.slice(0, 6)}...)`);
        fireEvent.click(button);

        await waitFor(() => {
          expect(mockUnlinkFn).toHaveBeenCalledWith(provider.subject);
        });
        expect(mockShowSuccessToast).toHaveBeenCalledWith(provider.successMsg);
      });

      it(`should show error toast when ${provider.name} unlinking fails`, async () => {
        const mockUnlinkFn = jest.fn().mockRejectedValue(new Error("Unlink failed"));
        mockUsePrivy.mockReturnValue({
          user: {
            linkedAccounts: [{ type: provider.type, subject: provider.subject }],
          },
          unlinkEmail: jest.fn(),
          unlinkPhone: jest.fn(),
          unlinkWallet: jest.fn(),
          unlinkGoogle: provider.fnName === "unlinkGoogle" ? mockUnlinkFn : jest.fn(),
          unlinkTwitter: provider.fnName === "unlinkTwitter" ? mockUnlinkFn : jest.fn(),
          unlinkDiscord: provider.fnName === "unlinkDiscord" ? mockUnlinkFn : jest.fn(),
          unlinkGithub: provider.fnName === "unlinkGithub" ? mockUnlinkFn : jest.fn(),
          unlinkSpotify: provider.fnName === "unlinkSpotify" ? mockUnlinkFn : jest.fn(),
          unlinkInstagram: provider.fnName === "unlinkInstagram" ? mockUnlinkFn : jest.fn(),
          unlinkTiktok: provider.fnName === "unlinkTiktok" ? mockUnlinkFn : jest.fn(),
          unlinkLine: provider.fnName === "unlinkLine" ? mockUnlinkFn : jest.fn(),
          unlinkLinkedIn: provider.fnName === "unlinkLinkedIn" ? mockUnlinkFn : jest.fn(),
          unlinkApple: provider.fnName === "unlinkApple" ? mockUnlinkFn : jest.fn(),
          unlinkFarcaster: jest.fn(),
          unlinkTelegram: jest.fn(),
          unlinkPasskey: jest.fn(),
        });

        render(<UnlinkAccounts />);

        const button = screen.getByTestId(`action-Unlink ${provider.name} (${provider.subject.slice(0, 6)}...)`);
        fireEvent.click(button);

        await waitFor(() => {
          expect(mockShowErrorToast).toHaveBeenCalledWith(provider.errorMsg);
        });
      });
    });
  });

  describe("Farcaster Unlinking", () => {
    it("should show Farcaster unlink action when Farcaster account is linked with fid", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "farcaster", fid: "12345" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Farcaster (12345)")).toBeInTheDocument();
    });

    it("should not show Farcaster unlink action when fid is null", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "farcaster", fid: null }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.queryByTestId("action-Unlink Farcaster")).not.toBeInTheDocument();
    });

    it("should successfully unlink Farcaster account", async () => {
      const mockUnlinkFarcaster = jest.fn().mockResolvedValue(undefined);
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "farcaster", fid: "12345" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: mockUnlinkFarcaster,
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Farcaster (12345)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockUnlinkFarcaster).toHaveBeenCalledWith("12345");
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Farcaster account unlinked successfully");
    });

    it("should show error toast when Farcaster unlinking fails", async () => {
      const mockUnlinkFarcaster = jest.fn().mockRejectedValue(new Error("Unlink failed"));
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "farcaster", fid: "12345" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: mockUnlinkFarcaster,
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Farcaster (12345)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to unlink Farcaster account");
      });
    });
  });

  describe("Telegram Unlinking", () => {
    it("should show Telegram unlink action when Telegram account is linked with telegramUserId", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "telegram", telegramUserId: "telegram-user-id-123" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Telegram (telegr...)")).toBeInTheDocument();
    });

    it("should not show Telegram unlink action when telegramUserId is not present", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "telegram" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.queryByTestId("action-Unlink Telegram")).not.toBeInTheDocument();
    });

    it("should successfully unlink Telegram account", async () => {
      const mockUnlinkTelegram = jest.fn().mockResolvedValue(undefined);
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "telegram", telegramUserId: "telegram-user-id-123" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: mockUnlinkTelegram,
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Telegram (telegr...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockUnlinkTelegram).toHaveBeenCalledWith("telegram-user-id-123");
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Telegram account unlinked successfully");
    });

    it("should show error toast when Telegram unlinking fails", async () => {
      const mockUnlinkTelegram = jest.fn().mockRejectedValue(new Error("Unlink failed"));
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "telegram", telegramUserId: "telegram-user-id-123" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: mockUnlinkTelegram,
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Telegram (telegr...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to unlink Telegram account");
      });
    });
  });

  describe("Passkey Unlinking", () => {
    it("should show Passkey unlink action when Passkey account is linked with credentialId", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "passkey", credentialId: "credential-id-123" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Passkey (creden...)")).toBeInTheDocument();
    });

    it("should not show Passkey unlink action when credentialId is not present", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "passkey" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.queryByTestId("action-Unlink Passkey")).not.toBeInTheDocument();
    });

    it("should successfully unlink Passkey account", async () => {
      const mockUnlinkPasskey = jest.fn().mockResolvedValue(undefined);
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "passkey", credentialId: "credential-id-123" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: mockUnlinkPasskey,
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Passkey (creden...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockUnlinkPasskey).toHaveBeenCalledWith("credential-id-123");
      });
      expect(mockShowSuccessToast).toHaveBeenCalledWith("Passkey account unlinked successfully");
    });

    it("should show error toast when Passkey unlinking fails", async () => {
      const mockUnlinkPasskey = jest.fn().mockRejectedValue(new Error("Unlink failed"));
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [{ type: "passkey", credentialId: "credential-id-123" }],
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: mockUnlinkPasskey,
      });

      render(<UnlinkAccounts />);

      const button = screen.getByTestId("action-Unlink Passkey (creden...)");
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockShowErrorToast).toHaveBeenCalledWith("Failed to unlink Passkey account");
      });
    });
  });

  describe("Multiple Linked Accounts", () => {
    it("should show all available unlink actions when multiple account types are linked", () => {
      mockUsePrivy.mockReturnValue({
        user: {
          linkedAccounts: [
            { type: "email" },
            { type: "phone" },
            { type: "google_oauth", subject: "google-123" },
            { type: "wallet", address: "0x1234567890abcdef1234567890abcdef12345678", walletClientType: "metamask" },
          ],
          email: { address: "test@example.com" },
          phone: { number: "+1234567890" },
        },
        unlinkEmail: jest.fn(),
        unlinkPhone: jest.fn(),
        unlinkWallet: jest.fn(),
        unlinkGoogle: jest.fn(),
        unlinkTwitter: jest.fn(),
        unlinkDiscord: jest.fn(),
        unlinkGithub: jest.fn(),
        unlinkSpotify: jest.fn(),
        unlinkInstagram: jest.fn(),
        unlinkTiktok: jest.fn(),
        unlinkLine: jest.fn(),
        unlinkLinkedIn: jest.fn(),
        unlinkApple: jest.fn(),
        unlinkFarcaster: jest.fn(),
        unlinkTelegram: jest.fn(),
        unlinkPasskey: jest.fn(),
      });

      render(<UnlinkAccounts />);

      expect(screen.getByTestId("action-Unlink Email (test@e...)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Unlink Phone (+12345...)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Unlink Google (google...)")).toBeInTheDocument();
      expect(screen.getByTestId("action-Unlink Wallet (0x1234...)")).toBeInTheDocument();
    });
  });
});
