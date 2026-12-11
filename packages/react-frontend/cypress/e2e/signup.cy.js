/* global describe, it, cy, expect */
describe("Sign up", () => {
  it("allows a visitor to create an account", () => {
    const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 100000)}@example.com`;
    const password = "test-password-123";

    // Block sign-up if the frontend is not using the local test backend.
    cy.intercept("POST", "**/users", (request) => {
      if (!request.url.startsWith("http://localhost:8001/")) {
        request.reply({
          statusCode: 403,
          body: { error: "The frontend is not using the E2E test backend." },
        });
        return;
      }

      request.continue();
    }).as("signup");

    // Given a visitor is on the sign-up page
    cy.visit("/Signup");

    // When they enter valid account details
    cy.get("#fullName").type("Test Mustang");
    cy.get("#email").type(email);
    cy.get("#password").type(password);
    cy.get("#passwordAgain").type(password);
    cy.get('button[type="submit"]').click();

    // Then the real test backend creates the account
    cy.wait("@signup").then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      expect(response.body.user.email).to.eq(email);
      expect(response.body.token).to.be.a("string");
    });

    // And the app takes the user to the homepage
    cy.location("pathname").should("eq", "/");
  });
});