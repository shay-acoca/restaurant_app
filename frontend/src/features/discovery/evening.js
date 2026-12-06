// "Plan My Evening": a dinner from the catalog, then the nearest café or
// ice-cream place for dessert, with an indicative budget and route links.
import { recommend } from './assistant';
import { distanceKm, routeLinks } from './geo';

export function planEvening(
  data,
  { city, occasion, people = 2, budgetTotal = null, cuisines = [], kosher = null }
) {
  const perPerson = budgetTotal && people ? Math.round(budgetTotal / people) : null;
  const criteria = {
    city,
    occasion,
    people,
    budgetTotal,
    budgetPerPerson: perPerson,
    cuisines,
    kosher,
    features: [],
  };
  const dinners = recommend(data.restaurants, criteria, { limit: 3 });
  if (!dinners.length) return null;
  const dinner = dinners[0].restaurant;
  const desserts = data.afterDinner
    .filter((p) => p.city === dinner.city && !(kosher === true && p.kosher === 'not-kosher'))
    .map((p) => ({ place: p, km: distanceKm(dinner.coordinates, p.coordinates) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 2);
  const band = (r) => r.priceTier.range;
  const low =
    band(dinner)[0] * people +
    (desserts[0] ? desserts[0].place.priceTier.range[0] * people * 0.3 : 0);
  const high =
    band(dinner)[1] * people +
    (desserts[0] ? desserts[0].place.priceTier.range[1] * people * 0.3 : 0);
  return {
    criteria,
    dinner: dinners[0],
    alternatives: dinners.slice(1),
    desserts,
    budget: {
      low: Math.round(low),
      high: Math.round(high),
      estimated: true,
      fitsBudget: budgetTotal ? low <= budgetTotal : null,
    },
    routes: {
      dinner: routeLinks(dinner.coordinates, dinner.name),
      dessert: desserts[0]
        ? routeLinks(desserts[0].place.coordinates, desserts[0].place.name)
        : null,
    },
  };
}
