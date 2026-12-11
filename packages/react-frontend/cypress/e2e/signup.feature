Feature: Sign up for an account

  Scenario: A visitor signs up with valid details
    Given I am a visitor on the sign-up page
    When I enter my name, email, and a valid password
    And I submit the sign-up form
    Then my account is created
    And I am taken to the homepage