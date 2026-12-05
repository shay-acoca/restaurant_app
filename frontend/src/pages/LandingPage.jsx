import HeroLanding from '../components/Landing/HeroLanding';
import CitiesSection from '../components/Landing/CitiesSection';
import RestaurantsSection from '../components/Landing/RestaurantsSection';
import DishesRail from '../components/Landing/DishesRail';
import CategoriesSection from '../components/Landing/CategoriesSection';
import DemoSection from '../components/Landing/DemoSection';

const LandingPage = () => (
  <div className="overflow-x-hidden">
    <HeroLanding />
    <CitiesSection />
    <RestaurantsSection />
    <DishesRail />
    <CategoriesSection />
    <DemoSection />
  </div>
);

export default LandingPage;
