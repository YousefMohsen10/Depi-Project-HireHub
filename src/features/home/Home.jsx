import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Categories from "./components/Categories";
import FeaturedJobs from "./components/FeaturedJobs";
import TopCompanies from "./components/TopCompanies";
import HowItWorks from "./components/HowItWorks";
import PostJobCta from "./components/PostJobCta";
import "./Home.css";

function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Categories />
      <FeaturedJobs />
      <TopCompanies />
      <HowItWorks />
      <PostJobCta />
    </>
  );
}

export default Home;
