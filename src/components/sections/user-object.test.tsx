import { render, screen } from "@testing-library/react";
import UserObject from "./user-object";

// Mock @privy-io/react-auth
jest.mock("@privy-io/react-auth", () => ({
  usePrivy: jest.fn(),
}));

const { usePrivy } = jest.requireMock("@privy-io/react-auth");

describe("UserObject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the component with title", () => {
    usePrivy.mockReturnValue({ user: null });
    render(<UserObject />);
    expect(screen.getByText("User object")).toBeInTheDocument();
  });

  it("renders null user correctly", () => {
    usePrivy.mockReturnValue({ user: null });
    render(<UserObject />);
    expect(screen.getByText("null")).toBeInTheDocument();
  });

  it("renders user object with correct JSON formatting", () => {
    const mockUser = {
      id: "user123",
      email: "test@example.com",
      name: "Test User",
    };
    usePrivy.mockReturnValue({ user: mockUser });
    render(<UserObject />);

    expect(screen.getByText(/"id": "user123"/)).toBeInTheDocument();
    expect(screen.getByText(/"email": "test@example.com"/)).toBeInTheDocument();
    expect(screen.getByText(/"name": "Test User"/)).toBeInTheDocument();
  });

  it("renders with empty user object", () => {
    usePrivy.mockReturnValue({ user: {} });
    render(<UserObject />);
    expect(screen.getByText("{}")).toBeInTheDocument();
  });

  it("renders with complex nested user object", () => {
    const mockUser = {
      id: "user123",
      profile: {
        name: "Test User",
        settings: {
          theme: "dark",
          notifications: true,
        },
      },
      roles: ["admin", "user"],
    };
    usePrivy.mockReturnValue({ user: mockUser });
    render(<UserObject />);

    expect(screen.getByText(/"id": "user123"/)).toBeInTheDocument();
    expect(screen.getByText(/"theme": "dark"/)).toBeInTheDocument();
    expect(screen.getByText(/"notifications": true/)).toBeInTheDocument();
  });
});
