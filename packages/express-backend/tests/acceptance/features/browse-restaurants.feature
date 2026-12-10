Feature: Browse restaurants
  As a visitor
  I want to see the list of restaurants
  So that I can pick a place to eat

  Scenario: A visitor asks for the restaurant list
    Given there are restaurants with reviews
    When I ask for the restaurant list
    Then I get every restaurant back
    And each restaurant shows its name, rating and number of reviews

  Scenario: A visitor searches restaurants by name
    Given there are restaurants with different names
    When I search for part of one restaurant's name
    Then I only get the restaurants that match
