import { Footer } from "./footer";
import { Header } from "./header";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
