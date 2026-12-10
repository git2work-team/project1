Feature: Sign in to an account
  As a SLO Foods user
  I want to sign in with my email and password
  So that I can use my account

  Scenario: A user signs in with valid credentials
    Given I have an existing account
    When I enter my correct email and password
    Then I am logged in

  Scenario: A user signs in with an incorrect password
    Given I have an existing account
    When I enter my email and an incorrect password
    Then I see an error message
    And I am not logged in
