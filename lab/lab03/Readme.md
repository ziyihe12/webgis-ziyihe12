## Lab 03: Cool Corridors now with JS
### Ziyi He
## What moved
The four route cards, which were originally written manually in `index.html`, are now automatically generated using JavaScript in `app.js`.
## Mark's four requests
1. Use JavaScript to automatically generate route cards, preventing the webpage structure from being disrupted when manually editing HTML.
2. Added a fifth route, “Rio Salado Path,” to the `routes` array; new routes can now be added directly in the future.
3. Added three buttons—Walk, Bike, and Drive—that automatically calculate travel time based on route distance and different travel speeds.
4. Used the `shadeRating` function to convert the shade percentage into a textual rating, making it easier for users to understand the shade conditions along the route.
## Return
The `minutesFor` function uses `return` to pass the calculated time back to the `routeCard` function, which then displays the time on the web page. If you use `console.log` instead of `return`, the result will only appear in the console, and the time displayed on the web page will be `undefined`.