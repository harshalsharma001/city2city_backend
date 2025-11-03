/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("c2c_otp_counter", function (table) {
    table.increments("id").primary(); // Auto-increment ID
    table.string("dial_code", 10);
    table.string("phone_number", 20);
    table.integer("count").defaultTo(0); // OTP attempt count
    table.dateTime("date").defaultTo(knex.fn.now()); // Datetime field
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("c2c_otp_counter");
};
