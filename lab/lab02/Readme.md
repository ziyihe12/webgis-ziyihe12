## Lab 02: Cool Corridors
### Ziyi He
I built a two-page website for Cool Corridors using HTML and CSS. The home page includes shaded routes, a walk schedule, and a sign-up form.
The first console reading was 916 / 916. After adding img { max-width: 100%; height: auto; }, it changed to 469 / 469. After wrapping the schedule table in .table-wrap with overflow-x: auto, the final reading was 390 / 390.
The initial Lighthouse accessibility score was 97. It flagged insufficient color contrast in the navigation header. I removed the CSS rule causing the contrast issue and ran Lighthouse again. The score goes 100.
I would suggest that Mark include the estimated duration for each route in the walking event schedule. That way, volunteers can better plan their time before signing up.