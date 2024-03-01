/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('c2c_user_vehicles', function (table) {
    table.smallint("year", 4).alter();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('c2c_user_vehicles', function (table) {
    // Rollback changes
    table.dropColumn("year");
});
};


