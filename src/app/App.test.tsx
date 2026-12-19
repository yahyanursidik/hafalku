import { render, screen } from "@testing-library/react";
import { App } from "./App";
import { AppProviders } from "../providers/AppProviders";

describe("App", () => {
  it("renders the child home route", () => {
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    expect(screen.getByRole("heading", { name: "Yuk, menghafal!" })).toBeInTheDocument();
    expect(document.title).toBe("Hafalan Juz Amma");
    const brand = screen.getByRole("link", { name: "Hafalan Juz Amma, beranda" });
    expect(brand.querySelector("img")).toHaveAccessibleName("Hafalan Juz Amma");
    expect(brand).toHaveAttribute("href", "/");
    expect(brand.querySelector("img")).toHaveAttribute("src", "/brand/navbar.png");
    expect(brand.textContent).toBe("");
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toBe("");
    expect(footer.querySelector("img")).toHaveAccessibleName("Logo Yahya Nursidik");
    expect(footer.querySelector("img")).toHaveAttribute("src", "/brand/yahya-nursidik.svg");
  });
});
