Feature: Browse restaurants

  Scenario: A visitor searches for and opens a restaurant
    Given the restaurant list includes E2E Test Cafe
    When I search for E2E Test Cafe
    And I open its restaurant card
    Then I see the E2E Test Cafe restaurant page