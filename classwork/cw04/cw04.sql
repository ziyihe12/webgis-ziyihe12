#a1
SELECT COUNT(*)
FROM cooling_centers
WHERE city = 'Phoenix'
AND kind = 'Hydration Station';

#a2
SELECT name
FROM cooling_centers
WHERE city = 'Mesa'
AND pets = 'Yes';

#a3
SELECT name
FROM cooling_centers
WHERE city = 'Scottsdale'
ORDER BY name;

#a4
SELECT COUNT(*)
FROM cooling_centers
WHERE city = 'Tempe';

#b1
SELECT city, COUNT(*) AS stations
FROM rail_stations
GROUP BY city
ORDER BY stations DESC;

#b2
SELECT c.name, c.city, ci.pop_2020
FROM cooling_centers c
JOIN cities ci
ON c.city = ci.name
WHERE ci.pop_2020 < 50000;

#b3
SELECT DISTINCT ci.name
FROM cities ci
JOIN cooling_centers c
ON ci.name = c.city
WHERE ci.county = 'Maricopa'
AND c.name ILIKE '%library%';

#b4
WITH site_cities AS (
    SELECT DISTINCT city
    FROM cooling_centers
)
SELECT AVG(ci.pop_2020)
FROM cities ci
JOIN site_cities sc
ON ci.name = sc.city;

#c1
SELECT COUNT(DISTINCT c.id)
FROM cooling_centers c
JOIN rail_stations s
ON ST_DWithin(c.geom::geography, s.geom::geography, 400)
WHERE c.kind = 'Hydration Station';

#c2
SELECT city, COUNT(*) AS stops
FROM rail_stations
WHERE service = 'StreetCar'
GROUP BY city;

#c3
SELECT s.name,
       ROUND(ST_Distance(c.geom::geography, s.geom::geography)) AS metres
FROM cooling_centers c
CROSS JOIN rail_stations s
WHERE c.name = 'Burton Barr Central Library'
ORDER BY metres
LIMIT 1;

#c4
SELECT COUNT(*)
FROM cooling_centers c
JOIN cities ci ON ST_Within(c.geom, ci.geom)
WHERE ci.name = 'Mesa';

SELECT COUNT(*)
FROM cooling_centers
WHERE city = 'Mesa';