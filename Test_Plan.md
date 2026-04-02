# Test/QA Plan

## 1. Introduction
The objective of this document is to establish a **testing quality assurance strategy** for our application, specifically evaluating the functional integration and reliability of the League Management backend API. By executing systematic tests against our backend endpoints, we ensure the system behaves consistently, meets all specified requirements, and successfully handles the league configuration, team creation, and player registration workflows outlined in our underlying user stories.

## 2. Scope
- **Features/Requirements to be checked**: 
  - Functional validation of the backend API for creating and configuring leagues (validating sport type, season dates, number of teams).
  - Functional validation of the backend API for adding teams.
  - Functional validation of the backend API for registering players to specific teams (handling both mandatory and optional fields).
  - Database persistence and retrieval correctness (verifying that retrieved configurations, team lists, and rosters perfectly match saved data).
- **Features/Requirements NOT to be checked**:
  - Frontend user interface styling, layout, or client-side rendering.
  - Large-scale network stress testing, performance under heavy load, or security penetration testing.
  - Database administrative manual tasks (e.g., manual schema migrations).

## 3. Test Methodology
- **Deliverables**: This Test Plan document, an executable test suite grouping all configured API requests, and any related bug reports stemming from failures.
- **Strategies/Approach**:
  - **Unit Testing**: Validating isolated logic, such as data format checkers for league season dates or individual constraints.
  - **System/Integration Testing**: Confirming that the routing layer, controller logic, and database layer perfectly interact to accurately store and retrieve user story data.
  - **Acceptance Testing**: Verifying that the backend fully satisfies the acceptance criteria workflows (e.g., Admin successfully creating a league, viewing settings, adding teams, and registering players).
  - **Regression Testing**: Re-running these core API tests periodically to ensure that newly added features or codebase updates do not break existing league and team management functionalities.
- **Bug Reporting**: Any unexpected backend responses (e.g., a `500 Internal Server Error` instead of a `400 Bad Request`, or incorrect JSON bodies) will be documented detailing the steps to reproduce, the API endpoint used, the payload sent, expected vs. actual outcomes, and issue severity.
- **Test Tools**: We will be using **Postman** to test the backend API methods for our user stories. This allows us to simulate frontend requests, send JSON payloads, and assert appropriate HTTP status codes and response bodies.

## 4. Test Cases

### User Story 1 (3 pts)
*As AlexLeagueAdmin, I want to create a league by defining the sport type, season dates, and number of teams so that the league is properly configured for the season.*

| Test ID | Scenario / Test Case | Pre-conditions | Test Steps (via Postman) | Expected Result |
|---|---|---|---|---|
| **TC1.01** | Successful league creation (AT1) | Valid authentication | Send POST request with valid `sport_type`, `season_start_date`, `season_end_date`, and `number_of_teams`. | System returns `201 Created` and successfully stores the league in the database. |
| **TC1.02** | View created league on dashboard (AT1) | League from TC1.01 exists | Send GET request to fetch leagues for the admin dashboard. | System returns `200 OK` and includes the newly created league in the returned list. |
| **TC1.03** | Verify saved configuration details (AT2) | League exists | Send GET request to the specific league's settings page endpoint. | System returns `200 OK`; response body accurately reflects the saved sport type, dates, and team count. |
| **TC1.04** | Missing sport type | Valid authentication | Send POST request omitting the `sport_type` field entirely. | System rejects the request returning a `400 Bad Request` or validation error. |
| **TC1.05** | Missing season dates | Valid authentication | Send POST request omitting the start date and/end date. | System gracefully rejects the request returning a `400 Bad Request`. |
| **TC1.06** | Missing number of teams | Valid authentication | Send POST request omitting the `number_of_teams`. | System gracefully rejects the request returning a `400 Bad Request`. |
| **TC1.07** | Invalid chronological date range | Valid authentication | Send POST request with an end date that is chronologically *before* the start date. | System validation rejects the request appropriately. |
| **TC1.08** | Invalid negative team count | Valid authentication | Send POST request with a negative number of teams or 0. | System logic rejects the request with a structured validation error. |
| **TC1.09** | Fetch non-existent league settings | Basic setup | Send GET request to settings page for a non-existent or fake league ID. | System handles the error gracefully returning `404 Not Found`. |
| **TC1.10** | Malformed JSON payload structure | Valid authentication | Send POST request with broken or improperly formatted JSON text. | System correctly throws a clear syntax/`400 Bad Request` formatting error. |

### User Story 2 (3 pts)
*As AlexLeagueAdmin, I want to add teams and register players so that all participants are properly organized within the league.*

| Test ID | Scenario / Test Case | Pre-conditions | Test Steps (via Postman) | Expected Result |
|---|---|---|---|---|
| **TC2.01** | Successful team creation (AT1) | Target league exists | Send POST request with a valid new team name to the league context. | System returns `201 Created` and successfully stores the team. |
| **TC2.02** | Display newly added team (AT1) | Team from TC2.01 exists | Send GET request to the specific league's team list API. | System returns `200 OK` and the response includes the newly added team name in the league's list. |
| **TC2.03** | Register player mandatory fields (AT2) | Target team exists | Send POST request with player `name` and `jersey_number` to the team. | System returns `201 Created` and successfully saves player data to the roster. |
| **TC2.04** | Register player all fields (AT2)| Target team exists | Send POST request with player `name`, `jersey_number`, and optional `contact_info`. | System returns `201 Created` and saves all player details including the optional contact info. |
| **TC2.05** | Verify accurate team roster (AT2) | Players from TC2.03/04 exist | Send GET request to the specific team's roster endpoint. | System returns `200 OK` and both registered players effectively appear with correct exact details under the team roster. |
| **TC2.06** | Empty team name submission | Target league exists | Send POST request attempting to save an empty string or whitespace team name. | System rejects with validation error (`400 Bad Request`). |
| **TC2.07** | Duplicate team name within league | Target team exists | Send POST request attaching an identical existing team name to the same league. | System smoothly handles the duplicate (returns `409 Conflict` or logical validation error). |
| **TC2.08** | Register player missing name | Target team exists | Send POST request for a player missing the mandatory required name key. | System rejects the request due to missing fields (`400 Bad Request`). |
| **TC2.09** | Register player missing jersey | Target team exists | Send POST request for a player missing the mandatory required jersey number key. | System rejects the request due to missing fields (`400 Bad Request`). |
| **TC2.10** | Assign player to fake/invalid team | None | Send POST request inserting player info targeting a non-existent team ID. | System rejects identifying the missing team with `404 Not Found`. |
