## Final Project
### Ziyi He
# Team Charter: ASU Gap Time Map
**Team repository:** https://github.com/<ORG-OR-USER>/<REPO-NAME> (to be created at the proposal stage)
**Charter date:** 2026/10/14 (updated 2026/10/19 to add Ziyi He)

## 1. Project Summary

ASU students find it hard to keep track of what is happening on campus. Events are spread across ASU Events, Sun Devil Central, Instagram, and other places. Our project is a "gap time" web map. A student enters where they are, where their next class is, and when it starts. The map then shows the events and places (coffee, food, study spots) they can walk to and still arrive on time, with walking routes. Users can filter by type and time and can plan ahead by picking a future day.

The scope is tentative and will be refined in the proposal (due Oct 28).

## 2. Team and Roles

| Name | Level | Role | Main responsibility |
|---|---|---|---|
| Yi-Wen Mo | GIS 598 | Team Lead, Data Pipeline Lead | Coordinates tasks, keeps the charter, task board, and final report, leads internal code reviews, checks meeting minutes, owns the events data pipeline (ASU events feed, geocoding to buildings, GeoJSON output), the core matching logic (combining walking time with event times to decide what is reachable and still lets the student make it to class), and the integration of data, routing results, and map display |
| Mahin Rahman | GIS 598 | Network Analysis Lead | Campus walking network, routing, and walking-time logic, the technical memo, deployment |
| Ziyi He | GIS 494 | Network Data and Reachability Developer (tentative, to be confirmed) | Works with Mahin on the walking network: checks network data quality, builds the "reachable within X minutes" query, and validates results with sample routes |
| Cade Garner | GIS 494 | Schedule Input and Front-End Lead | User input for location, class, and start time, and the filtering interface |

Places data (coffee, food, study spots) is not yet assigned. The team will assign it at a meeting before the proposal is due.

### First Responsibilities (due before Oct 21)

**Yi-Wen Mo**
- [ ] Create the team GitHub repository and add all members
- [ ] Create the starting version of the events data pipeline in the repository (ASU events feed, geocoding to buildings, CSV/GeoJSON output, Leaflet map)
- [ ] Set up the branch and pull request rules
- [ ] Post the project to the Capstone Pitches discussion

**Mahin**
- [ ] Identify and document a campus walking network data source
- [ ] Test a sample walking route between two campus buildings

**Ziyi**
- [ ] Review the walking network data source with Mahin and list gaps (missing paths, building entrances not connected)
- [ ] Define the walking speed assumption and document it
- [ ] Prepare 3 to 5 sample routes to check the routing results

**Cade**
- [ ] Draft wireframes for the input panel (location, class, start time)
- [ ] Draft wireframes for the filter controls (type, time, future day)
- [ ] Take the first turn recording meeting minutes

### Other Work Items (owners to be confirmed at the team meeting)

Proposal (due Oct 28)
- [ ] Problem statement and functional requirements (Yi-Wen)
- [ ] Wireframes (Cade)
- [ ] Architecture diagram (Mahin)
- [ ] Testable requirements and a plan to check the reachability results (Ziyi)

Application
- [ ] Places data: coffee, food, and study spots (source, cleaning, geocoding to buildings) (owner to be decided, Ziyi or Cade)
- [ ] Testing and quality checks (owner to be decided)
- [ ] Deployment to a public URL (Mahin and Yi-Wen)

Final deliverables
- [ ] Advanced technical extension: reachable area within a time limit (Mahin and Ziyi, integrated by Yi-Wen)
- [ ] Technical memo (Mahin)
- [ ] README and user documentation (owner to be decided, Cade or Ziyi)
- [ ] Project report and final presentation (Yi-Wen coordinates, every member contributes)

Notes on roles:
- Roles describe who leads an area, not who works alone. Every member contributes real code or content, commits under their own GitHub account, and must be able to explain any part of the application.
- Shared tasks that rotate: data quality checks on events and places, documentation, testing, and presentation slides.
- Meeting minutes rotate between Cade and Ziyi. Yi-Wen checks them.
- Roles may be adjusted by team agreement if the project scope changes.

## 3. Working Agreement

**Meetings**
- Weekly team meeting: After WebGIS classes
- Short check-in (15 minutes or less) when needed before a deadline.
- Cade and Ziyi take turns recording minutes (decisions, action items, owners, due dates).

**Communication**
- Main channel: Whatsapp, zoom.
- Members check the channel at least once a day and reply to direct questions within 24 hours.
- Urgent matters get a direct message to the Team Lead and a mention in the main channel.

**Code and commits**
- All capstone code lives in the team repository.
- Everyone commits under their own GitHub account.
- No direct pushes to `main`. Changes go through pull requests. Yi-Wen leads internal code review, and at least one other member reviews before merging.
- Commit messages are short and describe the change (for example, "Add geocoding fallback for unmatched buildings").

**Deadlines and time**
- Each member aims to finish assigned work at least 24 hours before an assignment deadline so the team can review it.
- Each assignment (charter, proposal, milestone, peer code review, final deliverable, presentation) has one owner who coordinates the final submission.

## 4. Decision Process

1. **Discuss first.** When members disagree, each person explains their position and the reason. We try to reach consensus in the main channel or at the next meeting.
2. **Test with evidence.** If the disagreement is technical (for example, which routing library to use), we compare options against the project requirements, data availability, and the time left. A small prototype or quick test is preferred over a long debate.
3. **Vote.** If consensus is not reached, we hold a simple majority vote. Each member has one vote.
4. **Tie or deadlock.** If the vote is tied or the team is stuck, the Team Lead makes the final decision and records the reason in the meeting notes.
5. **Escalation.** If a disagreement affects fairness, grading, or the team's ability to work together, the Team Lead contacts the instructor for guidance.


## 5. Disappearing-Member Clause

If a member stops responding or stops contributing, the team follows these steps:

1. **After 24 hours of silence** (no reply in the main channel, and no commit or update on assigned tasks), the Team Lead sends a direct message, and another member also tries to reach them.
2. **After 5 days of silence or one missed meeting without notice,** the Team Lead sends an email and sets a clear deadline (24 hours) to confirm they are still active.
3. **After 7 days without a response,** the Team Lead informs the instructor and lets them know which tasks are affected.
4. **Redistribution of work.** The remaining members divide the missing member's unfinished tasks, starting with those that block the next deadline. We reduce scope if needed, in line with the principle that a small application that works completely is better than a larger one that does not. Decisions are recorded in the meeting notes.
5. **Contribution record.** Commit history and issue assignees serve as the record of who did what. Work already merged stays in the repository under the original author's name.
6. **Returning members.** If the member returns, they meet with the Team Lead to agree on a realistic role for the remaining time.

Notice in advance is always better. A member who knows they will be unavailable (illness, travel, exams) tells the team as early as possible, and the team adjusts the plan together.

## 6. Key Dates

| Checkpoint | Due date |
|---|---|
| Team Formation and Charter | Oct 14 (updated charter with Ziyi He due Oct 24) |
| Proposal (problem, requirements, wireframes, architecture, team repository) | Oct 28 |
| Milestone Prototype (5-minute presentation) | Nov 18 |
| Peer Code Review | See Canvas |
| Final Deliverable and Presentation | Nov 30 |