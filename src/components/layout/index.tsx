import CartNotice from "@/features/cart/CartNotice";
import Footer from "./footer/footer";
import Header from "./header/Header";
import BackToTop from "./backToTop/backToTop";

interface Props {
  children: React.ReactNode;
}

export default function Layout({ children }: Props) {
  return (
    <div>
      <Header />
      <CartNotice />
      {children}
      <Footer />
      <BackToTop />
    </div>
  );
}
