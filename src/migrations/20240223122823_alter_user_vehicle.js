/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable('c2c_user_vehicles', function (table) {
        table.boolean("is_deleted").after('is_active').nullable().defaultTo(0).comment("0: not deleted, 1 deleted");
      });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('c2c_user_vehicles', function (table) {
        // Rollback changes
        table.dropColumn("is_deleted");
    });
};
