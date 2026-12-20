import Layout from "@/components/layout";
import MainSlider from "./sections/mainSlider";
import TrendyProducts from "./sections/trendyProducts";
import Category from "./sections/category";
import LimitedEdition from "./sections/limitedEdition";
import SpringCollection from "./sections/springCollection";

export default function Home() {
  return (
    <Layout>
      <MainSlider />
      <Category />
      <TrendyProducts />
      <SpringCollection />
      <LimitedEdition />
    </Layout>
  );
}
