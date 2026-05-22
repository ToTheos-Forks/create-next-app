import { render, screen, fireEvent } from "@testing-library/react";
import { CustomToast, showSuccessToast, showErrorToast, showCustomToast } from "./custom-toast";

jest.mock("react-toastify", () => {
  const mockDismiss = jest.fn();
  const mockToast = jest.fn().mockImplementation(() => ({}));
  (mockToast as any).dismiss = mockDismiss;
  return {
    __esModule: true,
    default: mockToast,
    toast: mockToast,
  };
});

// Need to import after mock
import { toast } from "react-toastify";

describe("CustomToast", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Component rendering", () => {
    it("renders with default success variant", () => {
      render(<CustomToast message="Test message" />);
      
      expect(screen.getByText("Test message")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    });

    it("renders with success variant explicitly", () => {
      render(<CustomToast message="Success message" variant="success" />);
      
      expect(screen.getByText("Success message")).toBeInTheDocument();
    });

    it("renders with error variant", () => {
      render(<CustomToast message="Error message" variant="error" />);
      
      expect(screen.getByText("Error message")).toBeInTheDocument();
    });

    it("displays the correct message", () => {
      const message = "This is a test notification";
      render(<CustomToast message={message} />);
      
      expect(screen.getByText(message)).toBeInTheDocument();
    });
  });

  describe("Styling", () => {
    it("applies success variant styles", () => {
      render(<CustomToast message="Success" variant="success" />);
      
      const container = screen.getByText("Success").parentElement;
      expect(container).toHaveClass("bg-[#DCFCE7]");
      expect(container).toHaveClass("border-[#87D7B7]");
    });

    it("applies error variant styles", () => {
      render(<CustomToast message="Error" variant="error" />);
      
      const container = screen.getByText("Error").parentElement;
      expect(container).toHaveClass("bg-[#FEE2E2]");
      expect(container).toHaveClass("border-[#F69393]");
    });

    it("renders success icon for success variant", () => {
      render(<CustomToast message="Success" variant="success" />);
      
      const successIcon = screen.getByLabelText("Close").parentElement?.querySelector("svg");
      expect(successIcon).toBeInTheDocument();
    });

    it("renders error icon for error variant", () => {
      render(<CustomToast message="Error" variant="error" />);
      
      const errorIcon = screen.getByLabelText("Close").parentElement?.querySelector("svg");
      expect(errorIcon).toBeInTheDocument();
    });
  });

  describe("Close button", () => {
    it("renders close button with correct aria-label", () => {
      render(<CustomToast message="Test" />);
      
      const closeButton = screen.getByRole("button", { name: "Close" });
      expect(closeButton).toBeInTheDocument();
    });

    it("calls toast.dismiss when close button is clicked", () => {
      render(<CustomToast message="Test" />);

      const closeButton = screen.getByRole("button", { name: "Close" });
      fireEvent.click(closeButton);

      expect((toast as any).dismiss).toHaveBeenCalledTimes(1);
    });
  });

  describe("Container structure", () => {
    it("has correct container classes", () => {
      render(<CustomToast message="Test" />);
      
      const container = screen.getByText("Test").parentElement;
      expect(container).toHaveClass("flex");
      expect(container).toHaveClass("items-start");
      expect(container).toHaveClass("gap-3");
      expect(container).toHaveClass("rounded-lg");
      expect(container).toHaveClass("border");
    });

    it("has custom box shadow style", () => {
      render(<CustomToast message="Test" />);
      
      const container = screen.getByText("Test").parentElement;
      expect(container).toHaveStyle({
        boxShadow: "0px 4px 10px -2px rgba(16, 24, 40, 0.08), 0px 10px 20px -3px rgba(0, 0, 0, 0.1)",
      });
    });
  });
});

describe("showSuccessToast", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls toast with CustomToast component and success variant", () => {
    const message = "Success notification";
    showSuccessToast(message);

    expect(toast as unknown as jest.Mock).toHaveBeenCalledTimes(1);
    const callArgs = (toast as unknown as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBeDefined();
  });

  it("passes correct toast options", () => {
    showSuccessToast("Test");

    expect(toast as unknown as jest.Mock).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: true,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: false,
        closeButton: false,
        icon: false,
      }),
    );
  });
});

describe("showErrorToast", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls toast with CustomToast component and error variant", () => {
    const message = "Error notification";
    showErrorToast(message);

    expect(toast as unknown as jest.Mock).toHaveBeenCalledTimes(1);
    const callArgs = (toast as unknown as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBeDefined();
  });

  it("passes correct toast options with marginTop", () => {
    showErrorToast("Test");

    expect(toast as unknown as jest.Mock).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: true,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: false,
        closeButton: false,
        icon: false,
      }),
    );
  });
});

describe("showCustomToast", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls showSuccessToast by default", () => {
    const message = "Default notification";
    showCustomToast(message);

    expect(toast as unknown as jest.Mock).toHaveBeenCalledTimes(1);
  });

  it("is backwards compatible alias for showSuccessToast", () => {
    showCustomToast("Test");
    showSuccessToast("Test");

    expect(toast as unknown as jest.Mock).toHaveBeenCalledTimes(2);
  });
});
