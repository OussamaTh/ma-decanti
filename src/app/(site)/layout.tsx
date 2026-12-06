import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PrivacyNotice from "@/components/PrivacyNotice";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <PrivacyNotice />
    </>
  );
}
