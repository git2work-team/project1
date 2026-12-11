/* global describe, it, cy */
describe("Browse restaurants", () => {
  it("allows a visitor to search for and open a restaurant", () => {
    // Given the test database contains E2E Test Cafe
    cy.visit("/Browse");

    // When the visitor searches for the restaurant
    cy.get('input[placeholder="Search by name, address, description..."]')
      .type("E2E Test Cafe");

    // Then the matching restaurant appears
    cy.contains(".restaurant-card", "E2E Test Cafe")
      .should("be.visible")
      .click();

    // And the visitor can see its restaurant page
    cy.get(".restaurantPage h1")
      .should("be.visible")
      .and("contain", "E2E Test Cafe");
  });
});