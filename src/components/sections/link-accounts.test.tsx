import { render, screen, fireEvent } from "@testing-library/react";
import LinkAccounts from "./link-accounts";
import { useLinkAccount, useCrossAppAccounts } from "@privy-io/react-auth";
import { showSuccessToast, showErrorToast } from "@/components/ui/custom-toast";

// Mock the custom toast functions
jest.mock("@/components/ui/custom-toast", () => ({
  showSuccessToast: jest.fn(),
  showErrorToast: jest.fn(),
}));

// Mock the Privy hooks
jest.mock("@privy-io/react-auth", () => ({
  useLinkAccount: jest.fn(),
  useCrossAppAccounts: jest.fn(),
}));

// Mock the Section component to avoid rendering complexity
jest.mock("../reusables/section", () => {
  return function MockSection({
    name,
    description,
    actions,
  }: {
    name: string;
    description: string;
    actions: Array<{ name: string; function: () => void }>;
  }) {
    return (
      <div data-testid="section">
        <h2>{name}</h2>
        <p>{description}</p>
        <div data-testid="actions">
          {actions.map((action, index) => (
            <button
              key={index}
              data-testid={`action-${action.name}`}
              onClick={action.function}
            >
              {action.name}
            </button>
          ))}
        </div>
      </div>
    );
  };
});

describe("LinkAccounts", () => {
  const mockLinkEmail = jest.fn();
  const mockLinkPhone = jest.fn();
  const mockLinkWallet = jest.fn();
  const mockLinkGoogle = jest.fn();
  const mockLinkApple = jest.fn();
  const mockLinkTwitter = jest.fn();
  const mockLinkDiscord = jest.fn();
  const mockLinkGithub = jest.fn();
  const mockLinkLinkedIn = jest.fn();
  const mockLinkTiktok = jest.fn();
  const mockLinkLine = jest.fn();
  const mockLinkSpotify = jest.fn();
  const mockLinkInstagram = jest.fn();
  const mockLinkFarcaster = jest.fn();
  const mockLinkTelegram = jest.fn();
  const mockLinkPasskey = jest.fn();
  const mockLinkCrossAppAccount = jest.fn();

  const mockUseLinkAccount = {
    linkEmail: mockLinkEmail,
    linkPhone: mockLinkPhone,
    linkWallet: mockLinkWallet,
    linkGoogle: mockLinkGoogle,
    linkApple: mockLinkApple,
    linkTwitter: mockLinkTwitter,
    linkDiscord: mockLinkDiscord,
    linkGithub: mockLinkGithub,
    linkLinkedIn: mockLinkLinkedIn,
    linkTiktok: mockLinkTiktok,
    linkLine: mockLinkLine,
    linkSpotify: mockLinkSpotify,
    linkInstagram: mockLinkInstagram,
    linkFarcaster: mockLinkFarcaster,
    linkTelegram: mockLinkTelegram,
    linkPasskey: mockLinkPasskey,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useLinkAccount as jest.Mock).mockReturnValue(mockUseLinkAccount);
    (useCrossAppAccounts as jest.Mock).mockReturnValue({
      linkCrossAppAccount: mockLinkCrossAppAccount,
    });
  });

  it("renders the section with correct name and description", () => {
    render(<LinkAccounts />);

    expect(screen.getByText("Link accounts")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Link social accounts or external wallets to the current user."
      )
    ).toBeInTheDocument();
  });

  it("renders all available link action buttons", () => {
    render(<LinkAccounts />);

    const expectedActions = [
      "Link Email",
      "Link Phone",
      "Link Wallet",
      "Link Google",
      "Link Apple",
      "Link Twitter",
      "Link Discord",
      "Link Github",
      "Link Linkedin",
      "Link Tiktok",
      "Link Line",
      "Link Spotify",
      "Link Instagram",
      "Link Farcaster",
      "Link Telegram",
      "Link Passkey",
      "Link CrossAppAccount",
    ];

    expectedActions.forEach((action) => {
      expect(
        screen.getByTestId(`action-${action}`)
      ).toBeInTheDocument();
    });
  });

  it("calls linkEmail when Link Email button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Email"));

    expect(mockLinkEmail).toHaveBeenCalledTimes(1);
  });

  it("calls linkPhone when Link Phone button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Phone"));

    expect(mockLinkPhone).toHaveBeenCalledTimes(1);
  });

  it("calls linkWallet when Link Wallet button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Wallet"));

    expect(mockLinkWallet).toHaveBeenCalledTimes(1);
  });

  it("calls linkGoogle when Link Google button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Google"));

    expect(mockLinkGoogle).toHaveBeenCalledTimes(1);
  });

  it("calls linkApple when Link Apple button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Apple"));

    expect(mockLinkApple).toHaveBeenCalledTimes(1);
  });

  it("calls linkTwitter when Link Twitter button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Twitter"));

    expect(mockLinkTwitter).toHaveBeenCalledTimes(1);
  });

  it("calls linkDiscord when Link Discord button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Discord"));

    expect(mockLinkDiscord).toHaveBeenCalledTimes(1);
  });

  it("calls linkGithub when Link Github button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Github"));

    expect(mockLinkGithub).toHaveBeenCalledTimes(1);
  });

  it("calls linkLinkedIn when Link Linkedin button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Linkedin"));

    expect(mockLinkLinkedIn).toHaveBeenCalledTimes(1);
  });

  it("calls linkTiktok when Link Tiktok button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Tiktok"));

    expect(mockLinkTiktok).toHaveBeenCalledTimes(1);
  });

  it("calls linkLine when Link Line button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Line"));

    expect(mockLinkLine).toHaveBeenCalledTimes(1);
  });

  it("calls linkSpotify when Link Spotify button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Spotify"));

    expect(mockLinkSpotify).toHaveBeenCalledTimes(1);
  });

  it("calls linkInstagram when Link Instagram button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Instagram"));

    expect(mockLinkInstagram).toHaveBeenCalledTimes(1);
  });

  it("calls linkFarcaster when Link Farcaster button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Farcaster"));

    expect(mockLinkFarcaster).toHaveBeenCalledTimes(1);
  });

  it("calls linkTelegram with empty launchParams when Link Telegram button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Telegram"));

    expect(mockLinkTelegram).toHaveBeenCalledTimes(1);
    expect(mockLinkTelegram).toHaveBeenCalledWith({ launchParams: {} });
  });

  it("calls linkPasskey when Link Passkey button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link Passkey"));

    expect(mockLinkPasskey).toHaveBeenCalledTimes(1);
  });

  it("calls linkCrossAppAccount with correct appId when Link CrossAppAccount button is clicked", () => {
    render(<LinkAccounts />);

    fireEvent.click(screen.getByTestId("action-Link CrossAppAccount"));

    expect(mockLinkCrossAppAccount).toHaveBeenCalledTimes(1);
    expect(mockLinkCrossAppAccount).toHaveBeenCalledWith({
      appId: "cm04asygd041fmry9zmcyn5o5",
    });
  });

  it("shows success toast when linking succeeds", () => {
    // Simulate the onSuccess callback being triggered
    const mockOnSuccess = jest.fn();
    (useLinkAccount as jest.Mock).mockImplementation(({ onSuccess }) => {
      // Trigger the success callback to simulate a successful link
      onSuccess({ linkMethod: "google" });
      return mockUseLinkAccount;
    });

    render(<LinkAccounts />);

    expect(showSuccessToast).toHaveBeenCalledWith(
      "google account linked successfully"
    );
  });

  it("shows error toast when linking fails", () => {
    const mockError = new Error("Linking failed");
    // Simulate the onError callback being triggered
    (useLinkAccount as jest.Mock).mockImplementation(({ onError }) => {
      // Trigger the error callback to simulate a failed link
      onError(mockError);
      return mockUseLinkAccount;
    });

    // Mock console.log to avoid polluting test output
    const consoleLogSpy = jest.spyOn(console, "log").mockImplementation();

    render(<LinkAccounts />);

    expect(showErrorToast).toHaveBeenCalledWith(
      "Account linking failed"
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(mockError);

    consoleLogSpy.mockRestore();
  });

  it("initializes useLinkAccount with correct callbacks", () => {
    render(<LinkAccounts />);

    expect(useLinkAccount).toHaveBeenCalledWith({
      onSuccess: expect.any(Function),
      onError: expect.any(Function),
    });
  });

  it("initializes useCrossAppAccounts hook", () => {
    render(<LinkAccounts />);

    expect(useCrossAppAccounts).toHaveBeenCalled();
  });
});
