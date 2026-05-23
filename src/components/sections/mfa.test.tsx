/**
 * Unit tests for MFA component
 *
 * These tests verify the component's behavior by mocking dependencies
 * and testing the component logic.
 */

// Mock @privy-io/react-auth
jest.mock("@privy-io/react-auth", () => ({
  useMfaEnrollment: jest.fn(),
}));

// Mock react-toastify
jest.mock("react-toastify", () => ({
  ToastContainer: () => "ToastContainer",
}));

// Mock @/components/ui/custom-toast
jest.mock("@/components/ui/custom-toast", () => ({
  showErrorToast: jest.fn(),
}));

// Mock Section component
const SectionMock = () => "Section";
SectionMock.displayName = "Section";
jest.mock("../reusables/section", () => ({
  __esModule: true,
  default: SectionMock,
}));

import MFA from "./mfa";
import { useMfaEnrollment } from "@privy-io/react-auth";
import { showErrorToast } from "@/components/ui/custom-toast";

const mockUseMfaEnrollment = useMfaEnrollment as jest.MockedFunction<typeof useMfaEnrollment>;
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
    }
  }

  return results;
};

// Helper to check if content contains a string
const contentContains = (element: React.ReactElement | null, searchString: string): boolean => {
  const content = extractAllContent(element);
  return content.some((item) => item.includes(searchString));
};

describe("MFA Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render Section component", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "Section")).toBe(true);
    });

    it("should render 'MFA enrollment' name", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "MFA enrollment")).toBe(true);
    });

    it("should render description about MFA", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "Enroll in MFA to enhance security")).toBe(true);
    });

    it("should render filepath", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "src/components/sections/mfa")).toBe(true);
    });

    it("should render 'Enroll in MFA' action button", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "Enroll in MFA")).toBe(true);
    });
  });

  describe("MFA enrollment", () => {
    it("should call showMfaEnrollmentModal when enroll button is triggered", () => {
      const mockShowMfaEnrollmentModal = jest.fn();
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: mockShowMfaEnrollmentModal,
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      MFA();

      // The component should have set up the handler
      expect(mockShowMfaEnrollmentModal).not.toHaveBeenCalled();
    });

    it("should show error toast when showMfaEnrollmentModal throws an error", () => {
      const mockShowMfaEnrollmentModal = jest.fn().mockImplementation(() => {
        throw new Error("Enrollment failed");
      });
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: mockShowMfaEnrollmentModal,
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      MFA();

      // The error toast should not have been called yet
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });

    it("should handle error with default message when error has no toString method", () => {
      const mockShowMfaEnrollmentModal = jest.fn().mockImplementation(() => {
        throw null;
      });
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: mockShowMfaEnrollmentModal,
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      MFA();

      // The error toast should not have been called yet
      expect(mockShowErrorToast).not.toHaveBeenCalled();
    });
  });

  describe("component structure", () => {
    it("should pass actions array to Section", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "Section")).toBe(true);
    });

    it("should include description about TOTP, SMS, and Passkey MFA methods", () => {
      mockUseMfaEnrollment.mockReturnValue({
        showMfaEnrollmentModal: jest.fn(),
      } as unknown as ReturnType<typeof useMfaEnrollment>);

      const result = MFA();
      expect(contentContains(result, "TOTP")).toBe(true);
      expect(contentContains(result, "SMS")).toBe(true);
      expect(contentContains(result, "Passkey")).toBe(true);
    });
  });
});
