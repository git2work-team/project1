Feature: Sign up for an account
  As a new visitor
  I want to create an account
  So that I can write reviews and save restaurants

  Scenario: A visitor signs up with valid details
    Given no account exists for my email
    When I sign up with my name, email and a valid password
    Then my account is created
    And I am logged in

  Scenario: A visitor signs up with an email that is already registered
    Given an account already exists for my email
    When I sign up with that same email
    Then I see an error that the email is already in use
    And no new account is created
