# ASU Gap Time Map: Capstone Proposal

## Team
| Name | Level |
|---|---|
| Yi-Wen Mo | GIS 598 |
| Mahin Rahman | GIS 598 |
| Cade Garner | GIS 494 |
| Ziyi He | GIS 494 |

## Team repository

https://github.com/yiwenmo/ASU_gap_map

Layout: `pipeline/` (Python data scripts), `data/` (processed files), `web/` (the page), `docs/` (plan, data contract, architecture, conventions). Work goes through branches and pull requests, with one teammate reviewing each.


## 1. Problem statement

**The problem.** ASU has new events every day, but many students do not know about them. Events are spread across ASU Events, Sun Devil Central, Instagram and department pages, so a student has to check each source one by one to find out when and where something happens. Students also have short gaps between classes, often 30 to 90 minutes, that could be used to attend an event. But it is hard to tell which events are close enough to attend and still reach the next class on time. As a result, many events and campus resources may go unused and gap time is wasted.

**Intended users.** ASU students on the Tempe campus who have a gap between classes and want to find an event they can attend without being late. New students are an important group. They do not yet know the campus layout, and they often know the least about what is happening on campus, so they have the most to gain from seeing events on a map.

**Why WebGIS.** The main barrier is not a lack of events. It is that students cannot easily see what is happening near them, right now. Every event has a place and a time, so the real question is "what can I reach in my gap?". A map answers this better than a list or a calendar. It brings the events into one place, shows where each one is, and shows which ones are reachable on foot. The walking network analysis (real campus paths and building entrances) is how the app decides what is reachable, and it turns a list of events into answer. Geocoding event locations to buildings, and a spatial query that combines walking time, event time and class time, make this possible.

## 2. Scope

The proposal is intentionally small. The goal is a website that works completely for one campus.

**In scope (Tempe campus only)**
- Events from the ASU Events feed, matched to Tempe campus buildings.
- A walking network and a precomputed building-to-building walking-time matrix.
- A gap planner: where I am, where my next class is, when it starts, and a day.
- Filters by category, free events and date, and walking routes drawn on campus paths.
- The last inputs (buildings, time, day) are remembered in the browser (no accounts).

**Out of scope**
- Other campuses, online events and off-campus venues (kept in the data files, not shown on the map).
- Sun Devil Central and Instagram (no reliable public feed; listed as future work).
- Room-level or indoor routing, stairs, elevation and shade.
- User accounts, live crowd data, and push notifications.


## 3. Functional requirements

| ID | Priority | Requirement | How to test |
|---|---|---|---|
| FR1 | Must | The user can choose "I'm at" and "next class" by typing a building name or code (with autocomplete) or by clicking the map, and can enter the class start time and a date. | Type "Memorial" and "COOR", pick a date and time. Both pins appear on the correct buildings. |
| FR2 | Must | An event is listed only if walk(here to event) + time at the event + walk(event to class) + buffer fits before class starts and after the user is free. | Use two buildings with a known matrix value. Hand-calculate the limit and check that an event just inside is listed and one just outside is not. |
| FR3 | Must | Events already in progress are included if the user can still stay for the chosen time at the event. | Pick an event that started 20 minutes ago and ends later. It is listed. |
| FR4 | Must | The user can filter results by event category and "free events only", and can plan ahead by choosing a future date within the data range. | Change the date to a day with events. The list and the map markers update. |
| FR5 | Must | Selecting an event draws the route here to event to class on the walking network and shows the total walking minutes and the time left. | Pick an event. The route follows paths, and its minutes match the matrix within 0.1 min. |
| FR6 | Should | The map shows one marker per building with an event count, and the list and map stay linked. | Click a marker. The list shows that building's events. |

**Others.** The event data is refreshed by running two scripts (`test_WebGIS.py`, then `pipeline/match_events.py`). The app will be deployed as a static site on GitHub Pages, and the layout should work on a phone-sized screen.

## 4. Wireframes

These are tentative sketches. The first two are the team's first wireframe drafts, made by Cade Garner (the interactive version is in `Wireframe/sun-devil-gap-prototype/` in the team repository). The third is the current working page revised by Yi-Wen.

**Wireframe 1: Plan your gap.** The user enters where they are, where the next class is, the class start time and the date.

![Plan your gap draft](wireframes/plan-your-gap.png)

**Wireframe 2: Explore campus.** The user filters by activity category, minimum visit time and a future date, and sees sample result cards on a campus map.

![Explore campus draft](wireframes/explore-campus.png)

**Current working page.** A working version built on real ASU event data and the campus walking network. The user picks a starting building, the next class building and the class time. The page lists the events that fit in the gap, and the map shows them with the walking route.

![Current gap page](wireframes/latestversion.png)

**Note on scope.** Our original first draft shows coffee, food and study spots as result categories. For this proposal, we decided to narrowed the scope to events only.


## 5. Data

| Dataset | Source | Format | Details |
|---|---|---|---|
| Events | ASU Events feed (`asuevents.asu.edu/feed-json`) | JSON, saved as CSV, GeoJSON and JS | 500 event times (385 events) from 10/25 to 11/19. The feed only lists upcoming events, so we refresh weekly. |
| Event coordinates | Nominatim geocoder, with a local cache | lat/lon in CSV | 395 of 500 have a location. |
| Buildings | ASU Facilities ArcGIS layer (building centroids) | GeoJSON | 261 Tempe buildings, keyed by `building_id` (the ASU code, such as `MU` or `COOR`). |
| Entrances | OpenStreetMap | JSON | Most entrances are estimated, so walking times may be a little short. |
| Walking network | OpenStreetMap walkways (Overpass) | GeoJSON, plus a 261 x 261 matrix in seconds | Walking speed 1.34 m/s. |
| Event to building match | Our script (name, then address, then nearest building) | CSV | 244 of 500 matched. The rest are online or not on the Tempe campus. 14 rows are flagged for a manual check. |

`building_id` is the join key for every dataset. The file formats are described in `docs/data_contract.md` in the team repository.

## 6. Architecture diagram

There is no backend. All heavy work (geocoding, matching, network analysis) runs offline in Python and the results are saved as static files. The browser loads the files and does the feasibility check and the route search itself.

```mermaid
flowchart LR
    subgraph SRC["External data sources"]
        EV["ASU Events feed"]
        NOM["Nominatim geocoder"]
        FAC["ASU Facilities ArcGIS layer"]
        OSM["OpenStreetMap (Overpass)"]
    end

    subgraph PIPE["Offline pipeline (Python, run by the team)"]
        P1["test_WebGIS.py<br/>fetch + geocode events"]
        P2["buildings.py<br/>entrances.py"]
        P3["network.py<br/>graph + Dijkstra"]
        P4["match_events.py<br/>event to building_id"]
    end

    subgraph HOST["GitHub Pages (static files)"]
        D["data/: events, buildings,<br/>walk_matrix, walk_network,<br/>event_buildings"]
        W["web/: gap.html, gap.js,<br/>route.js, gap.css"]
    end

    subgraph CLIENT["Browser client"]
        UI["Input panel + filters + list"]
        LF["Leaflet map"]
        LG["Feasibility check + route search"]
        LS["localStorage: last inputs"]
    end

    TILES["Esri basemap tiles"]
    CDN["Leaflet library (unpkg CDN)"]

    EV -->|"event JSON: title, time, location text"| P1
    P1 -->|"address text"| NOM
    NOM -->|"lat/lon"| P1
    FAC -->|"building polygons/points, codes, names"| P2
    OSM -->|"walkway lines, building outlines, doors"| P2
    OSM -->|"walkway lines"| P3
    P2 -->|"buildings + entrances"| P3
    P2 -->|"buildings"| P4
    P1 -->|"events with lat/lon"| P4

    P1 -->|"events_data.js"| D
    P3 -->|"walk_matrix.json (seconds)<br/>walk_network.geojson"| D
    P4 -->|"event_buildings.csv"| D

    D -->|"static JSON/GeoJSON/CSV over HTTPS"| LG
    W -->|"HTML, JS, CSS"| UI
    CDN -->|"Leaflet JS/CSS"| LF
    TILES -->|"map tiles"| LF
    UI -->|"origin, class building,<br/>class time, day, filters"| LG
    LG -->|"ranked events, route line"| LF
    LG -->|"list cards"| UI
    UI <-->|"last inputs: buildings, time, day"| LS

    classDef done fill:#d4edda,stroke:#2e7d32,color:#000;
    class EV,NOM,FAC,OSM,P1,P2,P3,P4,D,W,UI,LF,LG,LS,TILES,CDN done;
```

**What travels where**
- **Pipeline inputs:** the events feed returns JSON with titles, times and location text. Nominatim returns coordinates for address text. The ASU Facilities layer returns building points with their codes and names. OpenStreetMap returns walkway lines, building outlines and doors.
- **Pipeline outputs:** static files in `data/`. The most important is `walk_matrix.json`, a lookup of walking seconds for every pair of buildings.
- **Browser:** loads the static files once, then answers every query locally. The user's inputs never leave the browser.
- **Routing:** the matrix ranks events. A shortest-path search on `walk_network.geojson` runs only for the one event the user picks, and draws the route.


