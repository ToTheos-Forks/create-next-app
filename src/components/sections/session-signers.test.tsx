import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SessionSigners from "./session-signers";
import { useWallets, useSessionSigners } from "@privy-io/react-auth";
import { showSuccessToast, showErrorToast } from "@/components/ui/custom-toast";

jest.mock("@privy-io/react-auth", () => ({
  useWallets: jest.fn(),
  useSessionSigners: jest.fn(),
}));

jest.mock("@/components/ui/custom-toast", () => ({
  showSuccessToast: jest.fn(),
  showErrorToast: jest.fn(),
}));

jest.mock("../reusables/section", () => {
  return function MockSection({
    children,
    actions,
  }: {
    children: React.ReactNode;
    actions?: { name: string; function: () => void; disabled: boolean }[];
  }) {
    return (
      <div data-testid="section">
        {children}
        {actions?.map((action) => (
          <button
            key={action.name}
            onClick={() => !action.disabled && action.function()}
            disabled={action.disabled}
            data-testid={`action-${action.name.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {action.name}
          </button>
        ))}
      </div>
    );
  };
});

const mockWallets = [
  { address: "0x1234567890abcdef1234567890abcdef12345678" },
  { address: "0xabcdef1234567890abcdef1234567890abcdef12" },
];

describe("SessionSigners", () => {
  const mockAddSessionSigners = jest.fn();
  const mockRemoveSessionSigners = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useWallets as jest.Mock).mockReturnValue({ wallets: mockWallets });
    (useSessionSigners as jest.Mock).mockReturnValue({
      addSessionSigners: mockAddSessionSigners,
      removeSessionSigners: mockRemoveSessionSigners,
    });
    process.env.NEXT_PUBLIC_PRIVY_SIGNER_ID = "test-signer-id";
  });

  afterEach(() => {
    jest.resetModules();
  });

  it("renders the component with wallet selector", () => {
    render(<SessionSigners />);

    expect(screen.getByLabelText(/select wallet:/i)).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("displays available wallets in the dropdown", () => {
    render(<SessionSigners />);

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    const options = Array.from(select.options).map((opt) => opt.value);

    expect(options).toContain(mockWallets[0].address);
    expect(options).toContain(mockWallets[1].address);
  });

  it("selects the first wallet by default", () => {
    render(<SessionSigners />);

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.value).toBe(mockWallets[0].address);
  });

  it("allows selecting a different wallet", () => {
    render(<SessionSigners />);

    const select = screen.getByRole("combobox");
    fireEvent.change(select, {
      target: { value: mockWallets[1].address },
    });

    expect((select as HTMLSelectElement).value).toBe(mockWallets[1].address);
  });

  it("enables action buttons when a wallet is selected", () => {
    render(<SessionSigners />);

    const addButton = screen.getByTestId("action-add-session-signer");
    const removeButton = screen.getByTestId("action-remove-session-signer");

    expect(addButton).toBeEnabled();
    expect(removeButton).toBeEnabled();
  });

  it("calls addSessionSigners with correct parameters when add button is clicked", async () => {
    mockAddSessionSigners.mockResolvedValue(undefined);
    render(<SessionSigners />);

    const addButton = screen.getByTestId("action-add-session-signer");
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(mockAddSessionSigners).toHaveBeenCalledWith({
        address: mockWallets[0].address,
        signers: [
          {
            signerId: "test-signer-id",
            policyIds: [],
          },
        ],
      });
    });
    expect(showSuccessToast).toHaveBeenCalledWith("Session signer added");
  });

  it("calls removeSessionSigners with correct parameters when remove button is clicked", async () => {
    mockRemoveSessionSigners.mockResolvedValue(undefined);
    render(<SessionSigners />);

    const removeButton = screen.getByTestId("action-remove-session-signer");
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(mockRemoveSessionSigners).toHaveBeenCalledWith({
        address: mockWallets[0].address,
      });
    });
    expect(showSuccessToast).toHaveBeenCalledWith("Session signer removed");
  });

  it("shows error toast when addSessionSigners fails", async () => {
    const errorMessage = "Failed to add";
    mockAddSessionSigners.mockRejectedValue(new Error(errorMessage));
    render(<SessionSigners />);

    const addButton = screen.getByTestId("action-add-session-signer");
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(showErrorToast).toHaveBeenCalledWith(`Error: ${errorMessage}`);
    });
  });

  it("shows error toast when removeSessionSigners fails", async () => {
    const errorMessage = "Failed to remove";
    mockRemoveSessionSigners.mockRejectedValue(new Error(errorMessage));
    render(<SessionSigners />);

    const removeButton = screen.getByTestId("action-remove-session-signer");
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(showErrorToast).toHaveBeenCalledWith(`Error: ${errorMessage}`);
    });
  });

  it("disables action buttons when no wallets are available", () => {
    (useWallets as jest.Mock).mockReturnValue({ wallets: [] });
    render(<SessionSigners />);

    const addButton = screen.getByTestId("action-add-session-signer");
    const removeButton = screen.getByTestId("action-remove-session-signer");

    expect(addButton).toBeDisabled();
    expect(removeButton).toBeDisabled();
  });

  it("shows 'No wallets available' option when wallets array is empty", () => {
    (useWallets as jest.Mock).mockReturnValue({ wallets: [] });
    render(<SessionSigners />);

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    const options = Array.from(select.options).map((opt) => opt.text);

    expect(options).toContain("No wallets available");
  });

  it("updates selected wallet when wallets change", () => {
    const newWallets = [
      { address: "0xnewaddress1234567890abcdef1234567890abcd" },
    ];
    const { rerender } = render(<SessionSigners />);

    (useWallets as jest.Mock).mockReturnValue({ wallets: newWallets });
    (useSessionSigners as jest.Mock).mockReturnValue({
      addSessionSigners: mockAddSessionSigners,
      removeSessionSigners: mockRemoveSessionSigners,
    });
    rerender(<SessionSigners />);

    // When wallets change, the component re-renders with new wallets
    // The select should show the new wallet options
    const select = screen.getByRole("combobox") as HTMLSelectElement;
    const options = Array.from(select.options).map((opt) => opt.value);
    expect(options).toContain(newWallets[0].address);
  });

  it("maps wallet type to 'ethereum' correctly", () => {
    render(<SessionSigners />);

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    const optionText = Array.from(select.options).find(
      (opt) => opt.value === mockWallets[0].address
    )?.text;

    expect(optionText).toContain("[ethereum]");
  });
});
