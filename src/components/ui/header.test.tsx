import { render, screen } from "@testing-library/react";
import { Header } from "./header";

describe("Header", () => {
  it("renders the Privy logo", () => {
    render(<Header />);
    const svgs = document.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(0);
    expect(svgs[0]).toHaveAttribute("viewBox", "0 0 188 42");
  });

  it("renders the Next.js Demo badge", () => {
    render(<Header />);
    expect(screen.getByText("Next.js Demo")).toBeInTheDocument();
  });

  it("renders the Docs link with correct href", () => {
    render(<Header />);
    const docsLink = screen.getByRole("link", { name: /docs/i });
    expect(docsLink).toBeInTheDocument();
    expect(docsLink).toHaveAttribute(
      "href",
      "https://docs.privy.io/basics/react/installation"
    );
  });

  it("renders the Go to dashboard button with correct href", () => {
    render(<Header />);
    const dashboardLink = screen.getByRole("link", { name: /go to dashboard/i });
    expect(dashboardLink).toBeInTheDocument();
    expect(dashboardLink).toHaveAttribute(
      "href",
      "https://dashboard.privy.io/"
    );
  });

  it("renders external links with target=_blank and rel=noreferrer", () => {
    render(<Header />);
    const links = screen.getAllByRole("link");
    links.forEach((link) => {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer");
    });
  });

  it("renders ArrowUpRightIcon in the Docs link", () => {
    render(<Header />);
    const docsLink = screen.getByRole("link", { name: /docs/i });
    expect(docsLink.querySelector("svg")).toBeInTheDocument();
  });

  it("renders ArrowRightIcon in the Go to dashboard button", () => {
    render(<Header />);
    const dashboardLink = screen.getByRole("link", { name: /go to dashboard/i });
    expect(dashboardLink.querySelector("svg")).toBeInTheDocument();
  });
});
